-- D-303 (RG-REC-130) : coût de diffusion d'une offre (facultatif, saisi par le RH) pour le coût par recrutement de People analytics.
-- Fichier IDEMPOTENT, NON destructif. Le journal garde l'ancien et le nouveau montant (pas de donnée de candidat).

alter table public.offres_emploi add column if not exists cout_diffusion numeric(10,2) check (cout_diffusion is null or (cout_diffusion >= 0 and cout_diffusion <= 1000000));

alter table public.journal_recrutement drop constraint if exists journal_recrutement_evenement_check;
alter table public.journal_recrutement add constraint journal_recrutement_evenement_check
  check (evenement in (
    'offre_creee','offre_modifiee','offre_publiee','offre_annulee','offre_reaffectee','candidature_creee',
    'mouvement','refus','cloture_auto','note_ajoutee','entretien_planifie','entretien_realise','entretien_annule',
    'integre','tache_cochee','tache_decochee','arrivee_corrigee','collaborateur_cree','export_pdf','cv_modifie','acces_refuse',
    'depot_annule','purge_carriere','purge_carriere_echec','effacement_carriere','rectification_carriere','cv_efface_carriere',
    'offre_rouverte','offre_dupliquee','grille_enregistree','grille_terminee','motif_precise','cv_analyse','refus_retire','offre_reprise',
    'demande_creee','demande_acceptee','demande_refusee','demande_annulee','echange_ajoute','offre_suivie',
    'acces_arrivee_envoye','acces_arrivee_active','infos_arrivee_modifiees','dossier_arrivee_transmis','dossier_arrivee_rouvert','justificatif_depose','justificatif_supprime','justificatif_lu','dpae_effectuee',
    'questionnaire_integration','point_integration_fait','point_integration_retire','cout_offre_saisi'));

create or replace function public.rec_enregistrer_cout_offre(p_offre uuid, p_cout numeric, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.offres_emploi;
begin
  select * into o from public.offres_emploi where id = p_offre for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if p_cout is not null and (p_cout < 0 or p_cout > 1000000) then return jsonb_build_object('ok', false, 'code', 'REC_COUT_VALEUR'); end if;
  update public.offres_emploi set cout_diffusion = round(p_cout, 2) where id = p_offre;
  perform public.rec_journaliser('cout_offre_saisi', p_auteur, p_libelle, p_offre, null, o.cout_diffusion::text, round(p_cout, 2)::text);
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_enregistrer_cout_offre(uuid, numeric, integer, text) from public, anon, authenticated;
grant execute on function public.rec_enregistrer_cout_offre(uuid, numeric, integer, text) to service_role;
