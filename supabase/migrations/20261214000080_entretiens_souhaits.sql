-- =============================================================================
-- Module C, E-01b : souhaits d'évolution structurés (RG-ENT-39, D-430)
-- Table à part : les 3 champs libres existants de `entretiens` ne bougent pas (lisibles sur les anciens entretiens).
-- Écriture par la seule personne ÉVALUÉE, tant que « Vu et pris connaissance » n'est pas fait ; rien n'est journalisé de leur contenu (C4).
-- =============================================================================
create table if not exists public.entretien_souhaits (
  entretien_id uuid primary key references public.entretiens(id),
  type_souhait text check (type_souhait in ('monter_competences','evoluer_metier','changer_metier','mobilite_geographique','responsabilites_manageriales','me_former')),
  horizon      text check (horizon in ('moins_1_an','1_2_ans','3_ans_et_plus')),
  poste_vise   text check (char_length(poste_vise) <= 100),
  competences  text check (char_length(competences) <= 300),
  commentaire  text check (char_length(commentaire) <= 1000),
  maj_le       timestamptz not null default now()
);
alter table public.entretien_souhaits enable row level security;
drop policy if exists souhaits_lecture_rh on public.entretien_souhaits;
create policy souhaits_lecture_rh on public.entretien_souhaits for select to authenticated using (public.est_rh_admin_actif());
drop policy if exists souhaits_lecture_evaluateur on public.entretien_souhaits;
create policy souhaits_lecture_evaluateur on public.entretien_souhaits for select to authenticated
  using (exists (select 1 from public.entretiens e where e.id = entretien_id and e.id_evaluateur = public.moi_actif()));
revoke all on public.entretien_souhaits from anon;
revoke insert, update, delete on public.entretien_souhaits from authenticated;

-- Enregistre les souhaits de la personne évaluée. Le rôle est déduit de l'AUTEUR : seul l'évalué écrit, jamais un autre.
create or replace function public.ent_souhaits_enregistrer(p_id uuid, p_auteur integer, p_v jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens; t text; h text;
begin
  select * into e from public.entretiens where id = p_id for update;
  if not found or e.id_evalue <> p_auteur then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  if e.statut not in ('brouillon','en_cours','soumis') then return jsonb_build_object('ok', false, 'code', 'ENT_FIGE'); end if;
  if e.vu_le is not null then return jsonb_build_object('ok', false, 'code', 'ENT_FIGE'); end if;
  t := nullif(p_v->>'type_souhait', ''); h := nullif(p_v->>'horizon', '');
  if t is not null and t not in ('monter_competences','evoluer_metier','changer_metier','mobilite_geographique','responsabilites_manageriales','me_former') then
    return jsonb_build_object('ok', false, 'code', 'ENT_SOUHAIT_CHOIX'); end if;
  if h is not null and h not in ('moins_1_an','1_2_ans','3_ans_et_plus') then return jsonb_build_object('ok', false, 'code', 'ENT_SOUHAIT_CHOIX'); end if;
  if char_length(coalesce(p_v->>'poste_vise', '')) > 100 or char_length(coalesce(p_v->>'competences', '')) > 300 or char_length(coalesce(p_v->>'commentaire', '')) > 1000 then
    return jsonb_build_object('ok', false, 'code', 'ENT_SOUHAIT_LONG'); end if;
  insert into public.entretien_souhaits (entretien_id, type_souhait, horizon, poste_vise, competences, commentaire, maj_le)
  values (p_id, t, h, nullif(btrim(coalesce(p_v->>'poste_vise', '')), ''), nullif(btrim(coalesce(p_v->>'competences', '')), ''), nullif(btrim(coalesce(p_v->>'commentaire', '')), ''), now())
  on conflict (entretien_id) do update set type_souhait = excluded.type_souhait, horizon = excluded.horizon, poste_vise = excluded.poste_vise,
    competences = excluded.competences, commentaire = excluded.commentaire, maj_le = now();
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.ent_souhaits_enregistrer(uuid, integer, jsonb) from public, anon, authenticated;
grant execute on function public.ent_souhaits_enregistrer(uuid, integer, jsonb) to service_role;
