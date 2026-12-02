-- D-185 : (1) « Je donnerai un motif plus tard » : un refus peut être enregistré avec le motif provisoire « Motif à préciser », à arbitrer ensuite
-- (rec_preciser_motif) ; (2) compétences extraites du CV (competences_cv), enregistrées par fonction SQL ; (3) événements de journal.
-- rec_deplacer est remplacée (create or replace) : seule la liste des motifs acceptés change.
alter table public.candidatures add column if not exists competences_cv text[] check (competences_cv is null or cardinality(competences_cv) <= 40);
alter table public.candidatures add column if not exists cv_analyse_le timestamptz;

alter table public.candidatures drop constraint if exists candidatures_motif_refus_check;
alter table public.candidatures add constraint candidatures_motif_refus_check check (motif_refus is null or motif_refus in
  ('Profil ne correspondant pas au poste','Compétences insuffisantes','Autre candidat retenu','Désistement du candidat','Prétentions salariales incompatibles','Autre',
   'Poste pourvu ou offre annulée','Motif à préciser'));

alter table public.historique_candidature drop constraint if exists historique_candidature_evenement_check;
alter table public.historique_candidature add constraint historique_candidature_evenement_check
  check (evenement in ('creation','avance','retour','refus','integration','cloture_auto','creation_vivier','coordonnees_corrigees','cv_efface','motif_precise'));

alter table public.journal_recrutement drop constraint if exists journal_recrutement_evenement_check;
alter table public.journal_recrutement add constraint journal_recrutement_evenement_check
  check (evenement in (
    'offre_creee','offre_modifiee','offre_publiee','offre_annulee','offre_reaffectee','candidature_creee',
    'mouvement','refus','cloture_auto','note_ajoutee','entretien_planifie','entretien_realise','entretien_annule',
    'integre','tache_cochee','tache_decochee','arrivee_corrigee','collaborateur_cree','export_pdf','cv_modifie','acces_refuse',
    'depot_annule','purge_carriere','purge_carriere_echec','effacement_carriere','rectification_carriere','cv_efface_carriere',
    'offre_rouverte','offre_dupliquee','grille_enregistree','grille_terminee','motif_precise','cv_analyse'));

create or replace function public.rec_deplacer(
  p_carte uuid, p_depuis text, p_vers text, p_auteur integer, p_libelle text, p_est_rh boolean,
  p_motif text, p_commentaire text, p_date_arrivee date
) returns jsonb language plpgsql security definer set search_path = public as $$
declare
  c public.candidatures; o public.offres_emploi;
  actives constant text[] := array['Nouveau','Présélectionné','Entretien planifié','Offre envoyée'];
  i_dep integer; i_vers integer; ev text; onb uuid; n integer;
begin
  select * into c from public.candidatures where id = p_carte for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  select * into o from public.offres_emploi where id = c.offre_id for update;
  if c.colonne in ('Intégré','Refusé') then return jsonb_build_object('ok', false, 'code', 'REC_COLONNE_FINALE'); end if;
  if c.colonne <> p_depuis then return jsonb_build_object('ok', false, 'code', 'REC_DEPLACEE'); end if;
  if o.statut <> 'publiee' then return jsonb_build_object('ok', false, 'code', 'REC_OFFRE_FERMEE'); end if;
  if p_vers = c.colonne then return jsonb_build_object('ok', true, 'sans_effet', true); end if;
  if p_vers not in ('Nouveau','Présélectionné','Entretien planifié','Offre envoyée','Intégré','Refusé') then
    return jsonb_build_object('ok', false, 'code', 'REC_COLONNE_INCONNUE');
  end if;

  if p_vers = 'Refusé' then
    if p_motif is null or p_motif not in ('Profil ne correspondant pas au poste','Compétences insuffisantes','Autre candidat retenu',
         'Désistement du candidat','Prétentions salariales incompatibles','Autre','Motif à préciser') then
      return jsonb_build_object('ok', false, 'code', 'REC_MOTIF_REQUIS');
    end if;
    if p_commentaire is not null and char_length(p_commentaire) > 255 then return jsonb_build_object('ok', false, 'code', 'REC_COMMENTAIRE_LONG'); end if;
    update public.candidatures set colonne = 'Refusé', motif_refus = p_motif, commentaire_refus = nullif(p_commentaire, ''), refuse_le = now() where id = p_carte;
    update public.entretiens_recrutement set statut = 'annule' where candidature_id = p_carte and statut = 'planifie';
    insert into public.historique_candidature (candidature_id, evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle, motif, commentaire)
    values (p_carte, 'refus', c.colonne, 'Refusé', p_auteur, p_libelle, p_motif, nullif(p_commentaire, ''));
    perform public.rec_journaliser('refus', p_auteur, p_libelle, c.offre_id, p_carte, c.colonne, 'Refusé', left(p_motif, 120));
    return jsonb_build_object('ok', true, 'refuse_le', (select refuse_le from public.candidatures where id = p_carte));
  end if;

  if p_vers = 'Intégré' then
    if not p_est_rh then return jsonb_build_object('ok', false, 'code', 'REC_RESERVE_RH'); end if;
    -- D-158 : l'intégration peut se faire depuis n'importe quelle étape active ; depuis avant « Entretien planifié », un entretien doit exister
    if c.colonne in ('Nouveau','Présélectionné') and not exists
       (select 1 from public.entretiens_recrutement where candidature_id = p_carte and statut in ('planifie','realise')) then
      return jsonb_build_object('ok', false, 'code', 'REC_ENTRETIEN_REQUIS');
    end if;
    if p_date_arrivee is null then return jsonb_build_object('ok', false, 'code', 'REC_ARRIVEE_MANQUANTE'); end if;
    if p_date_arrivee < public.date_du_jour_paris() then return jsonb_build_object('ok', false, 'code', 'REC_ARRIVEE_PASSEE'); end if;
    update public.candidatures set colonne = 'Intégré', integre_le = now(), date_arrivee = p_date_arrivee where id = p_carte;
    insert into public.onboardings (candidature_id, date_arrivee) values (p_carte, p_date_arrivee) returning id into onb;
    insert into public.taches_onboarding (onboarding_id, numero) select onb, g from generate_series(1, 6) g;
    update public.offres_emploi set statut = 'pourvue', modifie_le = now() where id = c.offre_id;
    insert into public.historique_candidature (candidature_id, evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle)
    values (p_carte, 'integration', c.colonne, 'Intégré', p_auteur, p_libelle);
    n := public.rec_cloturer_cartes(c.offre_id, p_auteur, p_libelle, p_carte);
    perform public.rec_journaliser('integre', p_auteur, p_libelle, c.offre_id, p_carte, c.colonne, 'Intégré', 'arrivee ' || p_date_arrivee::text);
    return jsonb_build_object('ok', true, 'onboarding', onb, 'cartes_closes', n);
  end if;

  i_dep := array_position(actives, c.colonne);
  i_vers := array_position(actives, p_vers);
  -- D-158 (RG-REC-55) : on peut avancer ou reculer de plusieurs étapes d'un coup ; les garde-fous ci-dessous restent
  if p_vers = 'Offre envoyée' or c.colonne = 'Offre envoyée' then
    if not p_est_rh then return jsonb_build_object('ok', false, 'code', 'REC_RESERVE_RH'); end if;
  end if;
  if i_vers > i_dep then
    ev := 'avance';
    if p_vers = 'Entretien planifié' and not exists (select 1 from public.entretiens_recrutement where candidature_id = p_carte and statut = 'planifie') then
      return jsonb_build_object('ok', false, 'code', 'REC_ENTRETIEN_REQUIS');
    end if;
    -- saut par-dessus « Entretien planifié » (vers « Offre envoyée ») : un entretien planifié ou réalisé doit exister
    if p_vers = 'Offre envoyée' and i_dep < array_position(actives, 'Entretien planifié') and not exists
       (select 1 from public.entretiens_recrutement where candidature_id = p_carte and statut in ('planifie','realise')) then
      return jsonb_build_object('ok', false, 'code', 'REC_ENTRETIEN_REQUIS');
    end if;
  else
    ev := 'retour';
    if c.colonne in ('Entretien planifié','Offre envoyée') and i_vers < array_position(actives, 'Entretien planifié') and exists
       (select 1 from public.entretiens_recrutement where candidature_id = p_carte and statut = 'planifie' and debut > now()) then
      return jsonb_build_object('ok', false, 'code', 'REC_ENTRETIEN_A_VENIR');
    end if;
  end if;
  update public.candidatures set colonne = p_vers where id = p_carte;
  insert into public.historique_candidature (candidature_id, evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle)
  values (p_carte, ev, c.colonne, p_vers, p_auteur, p_libelle);
  perform public.rec_journaliser('mouvement', p_auteur, p_libelle, c.offre_id, p_carte, c.colonne, p_vers);
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.rec_preciser_motif(p_carte uuid, p_motif text, p_commentaire text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.candidatures;
begin
  select * into c from public.candidatures where id = p_carte for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if c.colonne <> 'Refusé' or c.motif_refus is distinct from 'Motif à préciser' then return jsonb_build_object('ok', false, 'code', 'REC_MOTIF_DEJA'); end if;
  if p_motif is null or p_motif not in ('Profil ne correspondant pas au poste','Compétences insuffisantes','Autre candidat retenu',
       'Désistement du candidat','Prétentions salariales incompatibles','Autre') then
    return jsonb_build_object('ok', false, 'code', 'REC_MOTIF_REQUIS');
  end if;
  if p_commentaire is not null and char_length(p_commentaire) > 255 then return jsonb_build_object('ok', false, 'code', 'REC_COMMENTAIRE_LONG'); end if;
  update public.candidatures set motif_refus = p_motif, commentaire_refus = nullif(p_commentaire, '') where id = p_carte;
  insert into public.historique_candidature (candidature_id, evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle, motif, commentaire)
  values (p_carte, 'motif_precise', 'Refusé', 'Refusé', p_auteur, p_libelle, p_motif, nullif(p_commentaire, ''));
  perform public.rec_journaliser('motif_precise', p_auteur, p_libelle, c.offre_id, p_carte, 'Motif à préciser', null, left(p_motif, 120));
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.rec_enregistrer_competences_cv(p_carte uuid, p_competences text[], p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.candidatures;
begin
  select * into c from public.candidatures where id = p_carte for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if p_competences is null or cardinality(p_competences) > 40 or exists (select 1 from unnest(p_competences) x where char_length(x) not between 1 and 60) then
    return jsonb_build_object('ok', false, 'code', 'REC_COMPETENCES');
  end if;
  update public.candidatures set competences_cv = p_competences, cv_analyse_le = now() where id = p_carte;
  perform public.rec_journaliser('cv_analyse', p_auteur, p_libelle, c.offre_id, p_carte, null, null, 'competences du CV');
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.rec_preciser_motif(uuid, text, text, integer, text) from public, anon, authenticated;
revoke all on function public.rec_enregistrer_competences_cv(uuid, text[], integer, text) from public, anon, authenticated;
grant execute on function public.rec_preciser_motif(uuid, text, text, integer, text) to service_role;
grant execute on function public.rec_enregistrer_competences_cv(uuid, text[], integer, text) to service_role;
