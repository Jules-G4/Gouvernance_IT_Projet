-- D-682 (RG-OFF-09) : passation bloquante. Un repreneur doit être désigné avant de pouvoir cocher « Dossiers et missions transmis ». IDEMPOTENT.
alter table public.departs add column if not exists repreneur_id integer references public.collaborateurs(id_collaborateur);

create or replace function public.rec_depart_repreneur(p_collaborateur integer, p_repreneur integer, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare d public.departs;
begin
  select * into d from public.departs where id_collaborateur = p_collaborateur for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if d.statut <> 'en_cours' then return jsonb_build_object('ok', false, 'code', 'REC_DEPART_CLOS'); end if;
  if p_repreneur is null or p_repreneur = p_collaborateur or not exists (select 1 from public.collaborateurs where id_collaborateur = p_repreneur) then return jsonb_build_object('ok', false, 'code', 'REC_REPRENEUR_INVALIDE'); end if;
  update public.departs set repreneur_id = p_repreneur where id_collaborateur = p_collaborateur;
  perform public.rec_journaliser('depart_tache', p_auteur, p_libelle, null, null, null, 'repreneur', 'repreneur');
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.rec_depart_cocher(p_collaborateur integer, p_code text, p_fait boolean, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare d public.departs;
begin
  select * into d from public.departs where id_collaborateur = p_collaborateur for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if d.statut <> 'en_cours' then return jsonb_build_object('ok', false, 'code', 'REC_DEPART_CLOS'); end if;
  if p_fait and p_code = 'transmission' and d.repreneur_id is null then return jsonb_build_object('ok', false, 'code', 'REC_REPRENEUR'); end if;
  if p_fait then insert into public.departs_taches (id_collaborateur, code, fait_par) values (p_collaborateur, p_code, p_auteur) on conflict do nothing;
  else delete from public.departs_taches where id_collaborateur = p_collaborateur and code = p_code; end if;
  perform public.rec_journaliser('depart_tache', p_auteur, p_libelle, null, null, null, case when p_fait then 'fait' else 'a_faire' end, p_code);
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.rec_depart_repreneur(integer, integer, integer, text) from public, anon, authenticated;
grant execute on function public.rec_depart_repreneur(integer, integer, integer, text) to service_role;

-- D-683 (RG-ONB-PAR-11) : tâches proposées par le parcours de la famille de métier, AJOUTÉES par le RH (clic « Ajouter »). Aucune écriture directe.
create table if not exists public.onboarding_taches_ajoutees (
  onboarding_id uuid not null references public.onboardings(id) on delete cascade,
  code text not null check (char_length(code) <= 40),
  libelle text not null check (char_length(libelle) <= 160),
  responsable text not null check (responsable in ('Service RH','Manager')),
  echeance date not null,
  extrait text check (extrait is null or char_length(extrait) <= 200),
  cochee boolean not null default false,
  coche_le timestamptz,
  ajoute_par integer,
  ajoute_le timestamptz not null default now(),
  primary key (onboarding_id, code)
);
alter table public.onboarding_taches_ajoutees enable row level security;
revoke all on public.onboarding_taches_ajoutees from anon, authenticated;

create or replace function public.rec_onb_tache_ajouter(p_onboarding uuid, p_code text, p_libelle text, p_responsable text, p_echeance date, p_extrait text, p_auteur integer, p_libelle_auteur text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ctx record;
begin
  if not exists (select 1 from public.onboardings where id = p_onboarding) then return jsonb_build_object('ok', false, 'code', 'ONB_INTROUVABLE'); end if;
  insert into public.onboarding_taches_ajoutees (onboarding_id, code, libelle, responsable, echeance, extrait, ajoute_par) values (p_onboarding, p_code, p_libelle, p_responsable, p_echeance, left(p_extrait, 200), p_auteur) on conflict do nothing;
  select * into ctx from public.rec_arrivee_contexte(p_onboarding);
  perform public.rec_journaliser('tache_cochee', p_auteur, p_libelle_auteur, ctx.o_offre, ctx.o_carte, null, null, 'ajout:' || p_code);
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.rec_onb_tache_cocher(p_onboarding uuid, p_code text, p_cochee boolean, p_auteur integer, p_libelle_auteur text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ctx record; n integer;
begin
  update public.onboarding_taches_ajoutees set cochee = p_cochee, coche_le = case when p_cochee then now() else null end where onboarding_id = p_onboarding and code = p_code;
  get diagnostics n = row_count;
  if n = 0 then return jsonb_build_object('ok', false, 'code', 'ONB_INTROUVABLE'); end if;
  select * into ctx from public.rec_arrivee_contexte(p_onboarding);
  perform public.rec_journaliser(case when p_cochee then 'tache_cochee' else 'tache_decochee' end, p_auteur, p_libelle_auteur, ctx.o_offre, ctx.o_carte, null, null, 'ajout:' || p_code);
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.rec_onb_tache_ajouter(uuid, text, text, text, date, text, integer, text) from public, anon, authenticated;
revoke all on function public.rec_onb_tache_cocher(uuid, text, boolean, integer, text) from public, anon, authenticated;
grant execute on function public.rec_onb_tache_ajouter(uuid, text, text, text, date, text, integer, text) to service_role;
grant execute on function public.rec_onb_tache_cocher(uuid, text, boolean, integer, text) to service_role;
