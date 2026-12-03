-- D-217 : reprise des offres d'un RH devenu inactif. Fichier IDEMPOTENT.
--  * Une offre (brouillon ou publiée) dont la personne RH qui la gère (cree_par) est INACTIVE peut être reprise par n'importe quelle personne RH active ;
--    une offre d'un RH actif ne se reprend jamais. Tout est relu ici, en base : le navigateur n'envoie que des identifiants d'offres.
--  * Rien d'autre ne change : candidatures, entretiens et documents restent attachés à l'offre. Une ligne de journal par offre reprise (ancien RH → nouveau RH, identifiants seulement).
alter table public.journal_recrutement drop constraint if exists journal_recrutement_evenement_check;
alter table public.journal_recrutement add constraint journal_recrutement_evenement_check
  check (evenement in (
    'offre_creee','offre_modifiee','offre_publiee','offre_annulee','offre_reaffectee','candidature_creee',
    'mouvement','refus','cloture_auto','note_ajoutee','entretien_planifie','entretien_realise','entretien_annule',
    'integre','tache_cochee','tache_decochee','arrivee_corrigee','collaborateur_cree','export_pdf','cv_modifie','acces_refuse',
    'depot_annule','purge_carriere','purge_carriere_echec','effacement_carriere','rectification_carriere','cv_efface_carriere',
    'offre_rouverte','offre_dupliquee','grille_enregistree','grille_terminee','motif_precise','cv_analyse','refus_retire','offre_reprise'));

create or replace function public.rec_reprendre_offres(p_ids uuid[], p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o record; n integer := 0;
begin
  if p_ids is null or cardinality(p_ids) not between 1 and 200 then return jsonb_build_object('ok', false, 'code', 'REC_REPRISE_VALEUR'); end if;
  if not exists (select 1 from public.collaborateurs a where a.id_collaborateur = p_auteur and a.profil_acces = 'RH_ADMIN' and public.est_actif(a.date_embauche, a.date_fin_contrat)) then
    return jsonb_build_object('ok', false, 'code', 'REC_REPRISE_DROIT');
  end if;
  for o in
    select e.id, e.cree_par from public.offres_emploi e
     where e.id = any(p_ids) and e.statut in ('brouillon','publiee') and e.cree_par is not null and e.cree_par <> p_auteur
       and exists (select 1 from public.collaborateurs c where c.id_collaborateur = e.cree_par and not public.est_actif(c.date_embauche, c.date_fin_contrat))
     for update of e
  loop
    update public.offres_emploi set cree_par = p_auteur, modifie_le = now() where id = o.id;
    perform public.rec_journaliser('offre_reprise', p_auteur, p_libelle, o.id, null, o.cree_par::text, p_auteur::text);
    n := n + 1;
  end loop;
  return jsonb_build_object('ok', true, 'reprises', n);
end $$;
revoke all on function public.rec_reprendre_offres(uuid[], integer, text) from public, anon, authenticated;
grant execute on function public.rec_reprendre_offres(uuid[], integer, text) to service_role;
