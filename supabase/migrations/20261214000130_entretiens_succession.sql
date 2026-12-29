-- =============================================================================
-- Module C, E-04 : plan de succession (RG-ENT-50 à 54 ; D-443 lot 3)
-- RH_ADMIN seul (confidentialité du prompt initial E-04) : RLS active, AUCUN droit anon ni authenticated ; lecture et écriture par le serveur
-- (clé de service) après relecture de la session. Écritures par fonctions SQL ; historique immuable de chaque décision.
-- Idempotente.
-- =============================================================================
create table if not exists public.postes_cles (
  intitule  text primary key check (char_length(intitule) between 1 and 100),
  marque_par integer not null,
  marque_le  timestamptz not null default now()
);
create table if not exists public.succession_decisions (
  intitule        text not null references public.postes_cles(intitule) on delete cascade,
  collaborateur_id integer not null,
  decision        text not null check (decision in ('retenu', 'ecarte')),
  horizon         text check (horizon in ('maintenant', '1_2_ans', '3_ans_et_plus')),
  decide_par      integer not null,
  decide_le       timestamptz not null default now(),
  primary key (intitule, collaborateur_id),
  check ((decision = 'retenu') = (horizon is not null))
);
create table if not exists public.succession_historique (
  id        bigint generated always as identity primary key,
  cree_le   timestamptz not null default now(),
  auteur_id integer not null,
  action    text not null check (action in ('poste_marque', 'poste_retire', 'successeur_retenu', 'successeur_ecarte', 'decision_levee')),
  intitule  text not null,
  collaborateur_id integer,
  horizon   text
);
drop trigger if exists succession_historique_immuable on public.succession_historique;
create trigger succession_historique_immuable before update or delete on public.succession_historique
  for each row execute function public.interdire_modification();
alter table public.postes_cles enable row level security;
alter table public.succession_decisions enable row level security;
alter table public.succession_historique enable row level security;
revoke all on public.postes_cles, public.succession_decisions, public.succession_historique from anon, authenticated;

-- Marquer ou retirer un poste clé (RH_ADMIN actif seul ; l'intitulé doit exister chez un collaborateur)
create or replace function public.succ_poste_cle(p_auteur integer, p_intitule text, p_actif boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare t text := btrim(coalesce(p_intitule, ''));
begin
  if not public.ent_est_rh(p_auteur) then return jsonb_build_object('ok', false, 'code', 'ENT_DROIT'); end if;
  if not exists (select 1 from public.collaborateurs where intitule_poste = t) then return jsonb_build_object('ok', false, 'code', 'SUCC_POSTE'); end if;
  if p_actif then
    insert into public.postes_cles (intitule, marque_par) values (t, p_auteur) on conflict do nothing;
    if found then insert into public.succession_historique (auteur_id, action, intitule) values (p_auteur, 'poste_marque', t); end if;
  else
    delete from public.postes_cles where intitule = t;
    if found then insert into public.succession_historique (auteur_id, action, intitule) values (p_auteur, 'poste_retire', t); end if;
  end if;
  return jsonb_build_object('ok', true);
end $$;

-- Retenir (avec horizon) ou écarter un successeur, ou lever la décision (RH_ADMIN actif seul ; jamais soi-même)
create or replace function public.succ_decider(p_auteur integer, p_intitule text, p_collab integer, p_decision text, p_horizon text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not public.ent_est_rh(p_auteur) then return jsonb_build_object('ok', false, 'code', 'ENT_DROIT'); end if;
  if p_collab = p_auteur then return jsonb_build_object('ok', false, 'code', 'SUCC_SOI'); end if;
  if not exists (select 1 from public.postes_cles where intitule = p_intitule) then return jsonb_build_object('ok', false, 'code', 'SUCC_POSTE'); end if;
  if not exists (select 1 from public.collaborateurs where id_collaborateur = p_collab) then return jsonb_build_object('ok', false, 'code', 'SUCC_PERSONNE'); end if;
  if p_decision = 'lever' then
    delete from public.succession_decisions where intitule = p_intitule and collaborateur_id = p_collab;
    insert into public.succession_historique (auteur_id, action, intitule, collaborateur_id) values (p_auteur, 'decision_levee', p_intitule, p_collab);
  elsif p_decision = 'retenu' and p_horizon in ('maintenant', '1_2_ans', '3_ans_et_plus') then
    insert into public.succession_decisions (intitule, collaborateur_id, decision, horizon, decide_par) values (p_intitule, p_collab, 'retenu', p_horizon, p_auteur)
      on conflict (intitule, collaborateur_id) do update set decision = 'retenu', horizon = excluded.horizon, decide_par = p_auteur, decide_le = now();
    insert into public.succession_historique (auteur_id, action, intitule, collaborateur_id, horizon) values (p_auteur, 'successeur_retenu', p_intitule, p_collab, p_horizon);
  elsif p_decision = 'ecarte' then
    insert into public.succession_decisions (intitule, collaborateur_id, decision, horizon, decide_par) values (p_intitule, p_collab, 'ecarte', null, p_auteur)
      on conflict (intitule, collaborateur_id) do update set decision = 'ecarte', horizon = null, decide_par = p_auteur, decide_le = now();
    insert into public.succession_historique (auteur_id, action, intitule, collaborateur_id) values (p_auteur, 'successeur_ecarte', p_intitule, p_collab);
  else
    return jsonb_build_object('ok', false, 'code', 'SUCC_DECISION');
  end if;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.succ_poste_cle(integer, text, boolean) from public, anon, authenticated;
revoke all on function public.succ_decider(integer, text, integer, text, text) from public, anon, authenticated;
grant execute on function public.succ_poste_cle(integer, text, boolean) to service_role;
grant execute on function public.succ_decider(integer, text, integer, text, text) to service_role;
