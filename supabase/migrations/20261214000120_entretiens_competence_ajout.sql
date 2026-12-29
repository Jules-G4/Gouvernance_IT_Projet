-- =============================================================================
-- Module C : l'évaluateur peut AJOUTER une compétence à un entretien (RG-ENT-47 ; D-441)
-- Fonction seule d'écriture : évaluateur désigné, entretien Brouillon ou En cours, 20 compétences au plus, pas de doublon (casse ignorée), 1 à 100 caractères.
-- Idempotente.
-- =============================================================================
create or replace function public.ent_competence_ajouter(p_id uuid, p_auteur integer, p_libelle text, p_competence text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens; c text; n integer;
begin
  select * into e from public.entretiens where id = p_id for update;
  if not found or e.id_evaluateur <> p_auteur then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  if e.statut not in ('brouillon','en_cours') then return jsonb_build_object('ok', false, 'code', 'ENT_FIGE'); end if;
  c := btrim(coalesce(p_competence, ''));
  if char_length(c) not between 1 and 100 then return jsonb_build_object('ok', false, 'code', 'ENT_COMPETENCE_LIBELLE'); end if;
  if exists (select 1 from public.entretien_competences where entretien_id = p_id and lower(btrim(competence)) = lower(c)) then
    return jsonb_build_object('ok', false, 'code', 'ENT_COMPETENCE_DOUBLON');
  end if;
  select count(*) into n from public.entretien_competences where entretien_id = p_id;
  if n >= 20 then return jsonb_build_object('ok', false, 'code', 'ENT_COMPETENCE_MAX'); end if;
  insert into public.entretien_competences (entretien_id, rang, competence)
  values (p_id, (select coalesce(max(rang), 0) + 1 from public.entretien_competences where entretien_id = p_id), c);
  perform public.ent_tracer('entretien_enregistre', p_auteur, p_libelle, p_id, 'competence ajoutee');
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.ent_competence_ajouter(uuid, integer, text, text) from public, anon, authenticated;
grant execute on function public.ent_competence_ajouter(uuid, integer, text, text) to service_role;
