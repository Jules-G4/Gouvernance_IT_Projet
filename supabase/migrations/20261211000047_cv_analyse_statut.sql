-- D-406 : état de l'analyse du CV, pour distinguer « aucune compétence reconnue » de « CV illisible » (scanné, protégé) au lieu d'une liste vide muette.
alter table public.candidatures add column if not exists cv_analyse_statut text;
alter table public.candidatures drop constraint if exists candidatures_cv_analyse_statut_check;
alter table public.candidatures add constraint candidatures_cv_analyse_statut_check check (cv_analyse_statut is null or cv_analyse_statut in ('lu', 'aucune', 'illisible'));

create or replace function public.rec_enregistrer_analyse_cv(p_carte uuid, p_statut text, p_competences text[], p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.candidatures;
begin
  select * into c from public.candidatures where id = p_carte for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if p_statut is null or p_statut not in ('lu', 'aucune', 'illisible') then return jsonb_build_object('ok', false, 'code', 'REC_COMPETENCES'); end if;
  if p_competences is null or cardinality(p_competences) > 40 or exists (select 1 from unnest(p_competences) x where char_length(x) not between 1 and 60) then
    return jsonb_build_object('ok', false, 'code', 'REC_COMPETENCES');
  end if;
  update public.candidatures set competences_cv = p_competences, cv_analyse_le = now(), cv_analyse_statut = p_statut where id = p_carte;
  perform public.rec_journaliser('cv_analyse', p_auteur, p_libelle, c.offre_id, p_carte, null, null, 'analyse du CV : ' || p_statut);
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.rec_enregistrer_analyse_cv(uuid, text, text[], integer, text) from public, anon, authenticated;
grant execute on function public.rec_enregistrer_analyse_cv(uuid, text, text[], integer, text) to service_role;
