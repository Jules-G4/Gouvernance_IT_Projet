-- D-202 : retirer un refus (« commande spéciale », RH_ADMIN seulement, contrôlé côté serveur). La candidature revient à « Nouveau », le motif et la date de refus
-- sont effacés, l'opération est tracée dans l'historique et le journal. Impossible si l'offre n'est plus publiée (pourvue ou annulée : RG-REC-02 reste la règle).
alter table public.historique_candidature drop constraint if exists historique_candidature_evenement_check;
alter table public.historique_candidature add constraint historique_candidature_evenement_check
  check (evenement in ('creation','avance','retour','refus','integration','cloture_auto','creation_vivier','coordonnees_corrigees','cv_efface','motif_precise','refus_retire'));

alter table public.journal_recrutement drop constraint if exists journal_recrutement_evenement_check;
alter table public.journal_recrutement add constraint journal_recrutement_evenement_check
  check (evenement in (
    'offre_creee','offre_modifiee','offre_publiee','offre_annulee','offre_reaffectee','candidature_creee',
    'mouvement','refus','cloture_auto','note_ajoutee','entretien_planifie','entretien_realise','entretien_annule',
    'integre','tache_cochee','tache_decochee','arrivee_corrigee','collaborateur_cree','export_pdf','cv_modifie','acces_refuse',
    'depot_annule','purge_carriere','purge_carriere_echec','effacement_carriere','rectification_carriere','cv_efface_carriere',
    'offre_rouverte','offre_dupliquee','grille_enregistree','grille_terminee','motif_precise','cv_analyse','refus_retire'));

-- Carte finale : seule rec_annuler_refus lève la protection « Refusé » (drapeau local à sa transaction) ; « Intégré » reste définitif.
create or replace function public.rec_proteger_candidature() returns trigger language plpgsql as $$
begin
  if old.colonne in ('Intégré','Refusé') and new.colonne <> old.colonne
     and not (old.colonne = 'Refusé' and new.colonne = 'Nouveau' and coalesce(current_setting('jules.retrait_refus', true), '') = 'on') then
    raise exception 'Colonne finale.';
  end if;
  if old.colonne in ('Intégré','Refusé') and (new.nom, new.prenom, new.email, new.source, new.date_candidature)
       is distinct from (old.nom, old.prenom, old.email, old.source, old.date_candidature)
     and not (coalesce(current_setting('jules.rectification_carriere', true), '') = 'on' and old.source = 'Site carrière'
              and (new.source, new.date_candidature) is not distinct from (old.source, old.date_candidature)) then
    raise exception 'Carte en lecture seule.';
  end if;
  return new;
end $$;
revoke all on function public.rec_proteger_candidature() from public, anon, authenticated;

create or replace function public.rec_annuler_refus(p_carte uuid, p_motif text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.candidatures; o public.offres_emploi;
begin
  select * into c from public.candidatures where id = p_carte for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  select * into o from public.offres_emploi where id = c.offre_id for update;
  if c.colonne <> 'Refusé' then return jsonb_build_object('ok', false, 'code', 'REC_PAS_REFUSEE'); end if;
  if o.statut <> 'publiee' or c.motif_refus = 'Poste pourvu ou offre annulée' then return jsonb_build_object('ok', false, 'code', 'REC_OFFRE_FERMEE'); end if;
  if char_length(coalesce(trim(p_motif), '')) not between 1 and 255 then return jsonb_build_object('ok', false, 'code', 'REC_MOTIF_RETRAIT'); end if;
  perform set_config('jules.retrait_refus', 'on', true);
  update public.candidatures set colonne = 'Nouveau', motif_refus = null, commentaire_refus = null, refuse_le = null where id = p_carte;
  insert into public.historique_candidature (candidature_id, evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle, motif)
  values (p_carte, 'refus_retire', 'Refusé', 'Nouveau', p_auteur, p_libelle, trim(p_motif));
  perform public.rec_journaliser('refus_retire', p_auteur, p_libelle, c.offre_id, p_carte, 'Refusé', 'Nouveau', left(trim(p_motif), 120));
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_annuler_refus(uuid, text, integer, text) from public, anon, authenticated;
grant execute on function public.rec_annuler_refus(uuid, text, integer, text) to service_role;
