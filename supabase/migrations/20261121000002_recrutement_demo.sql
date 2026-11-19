-- =============================================================================
-- Module B : jeu de démonstration FICTIF (RG-REC-41, CLAUDE.md §11.5). Fonction appelée par le pré-chargement
-- (scripts/precharger-recrutement.ts) avec la clé de service, APRÈS l'import des collaborateurs. Idempotente.
-- Elle écrit des états datés du scénario du CDC (décembre 2026) sans passer par les règles « date du jour » des fonctions rec_*.
--  * Offre « Chargé(e) de paie » (service RH, manager 1002, publiée le 14/12/2026, clôture le 29/01/2027) :
--      Léa MARCHAND  jusqu'à « Entretien planifié » (visio le 07/01/2027 à 14:00, interlocuteurs 1002 et 1004) ;
--      Karim BENALI  « Refusé » le 17/12/2026 (Compétences insuffisantes) ;
--      Julie ROUSSEAU en « Offre envoyée » : le RH la passe en « Intégré » en direct (offre pourvue, onboarding, PDF, création du collaborateur).
--    (Si Julie était déjà « Intégrée », l'offre serait « Pourvue » et Léa serait « Refusée » : RG-REC-15.)
--  * Offre « Chargé(e) de recrutement » pourvue : Hugo LEROY « Intégré » le 30/11/2026, arrivée le 01/02/2027, collaborateur NON créé
--    (permet de rejouer la création du collaborateur, RG-REC-41).
--  * Offre « Responsable paie » en brouillon, complète : prête à publier en direct.
-- =============================================================================
create or replace function public.rec_charger_demo() returns jsonb
language plpgsql security definer set search_path = public as $$
declare o1 uuid; o2 uuid; o3 uuid; lea uuid; karim uuid; julie uuid; hugo uuid; ob uuid; ent uuid;
        nom_rh text := 'Isabelle LEFEVRE'; nom_mgr text := 'Adrien FRANCOIS';
begin
  if exists (select 1 from public.offres_emploi where intitule = 'Chargé(e) de paie') then
    return jsonb_build_object('ok', true, 'deja', true);
  end if;
  if (select count(*) from public.collaborateurs where id_collaborateur in (1002, 1004, 1091)) <> 3 then
    return jsonb_build_object('ok', false, 'code', 'COLLABORATEURS_ABSENTS');
  end if;

  insert into public.offres_emploi (intitule, code_service, type_contrat, niveau_classification, description, profil_recherche, competences,
      poste_reference, id_manager, statut, date_publication, date_cloture, cree_le, cree_par)
  values ('Chargé(e) de paie', 'RH', 'CDI', 'Employé N3',
      'Prépare et contrôle la paie mensuelle, gère les déclarations sociales et répond aux questions des salariés.',
      'Première expérience en paie, rigueur, maîtrise d''un outil SIRH.', array['Paie','SIRH','DSN','Excel'],
      'Gestionnaire paie', 1002, 'publiee', '2026-12-14', '2027-01-29', '2026-12-14 09:00+01', 1091)
  returning id into o1;

  insert into public.candidatures (offre_id, nom, prenom, email, telephone, source, date_candidature, competences, colonne, cree_le, cree_par)
  values (o1, 'MARCHAND', 'Léa', 'lea.marchand@example.org', '06 39 98 00 01', 'LinkedIn', '2026-12-15', array['SIRH','Paie','Recrutement','Excel'], 'Entretien planifié', '2026-12-15 09:00+01', 1002)
  returning id into lea;
  insert into public.historique_candidature (candidature_id, cree_le, evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle) values
    (lea, '2026-12-15 09:00+01', 'creation', null, 'Nouveau', 1002, nom_mgr),
    (lea, '2026-12-16 09:30+01', 'avance', 'Nouveau', 'Présélectionné', 1002, nom_mgr),
    (lea, '2026-12-17 11:00+01', 'avance', 'Présélectionné', 'Entretien planifié', 1091, nom_rh);
  insert into public.entretiens_recrutement (candidature_id, type_entretien, debut, duree_minutes, interlocuteurs, statut, cree_le, cree_par)
  values (lea, 'Visio', '2027-01-07 14:00+01', 45, array[1002, 1004], 'planifie', '2026-12-17 10:45+01', 1091);

  insert into public.candidatures (offre_id, nom, prenom, email, telephone, source, date_candidature, competences, colonne, motif_refus, refuse_le, cree_le, cree_par)
  values (o1, 'BENALI', 'Karim', 'karim.benali@example.org', '06 39 98 00 02', 'Indeed', '2026-12-16', array['Paie','Excel'], 'Refusé',
      'Compétences insuffisantes', '2026-12-17 15:00+01', '2026-12-16 10:00+01', 1002)
  returning id into karim;
  insert into public.historique_candidature (candidature_id, cree_le, evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle, motif) values
    (karim, '2026-12-16 10:00+01', 'creation', null, 'Nouveau', 1002, nom_mgr, null),
    (karim, '2026-12-16 14:00+01', 'avance', 'Nouveau', 'Présélectionné', 1002, nom_mgr, null),
    (karim, '2026-12-17 15:00+01', 'refus', 'Présélectionné', 'Refusé', 1002, nom_mgr, 'Compétences insuffisantes');

  insert into public.candidatures (offre_id, nom, prenom, email, telephone, source, date_candidature, competences, colonne, cree_le, cree_par)
  values (o1, 'ROUSSEAU', 'Julie', 'julie.rousseau@example.org', '06 39 98 00 03', 'Cooptation', '2026-12-17', array['Paie','SIRH','DSN'], 'Offre envoyée', '2026-12-17 14:00+01', 1002)
  returning id into julie;
  insert into public.historique_candidature (candidature_id, cree_le, evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle) values
    (julie, '2026-12-17 14:00+01', 'creation', null, 'Nouveau', 1002, nom_mgr),
    (julie, '2026-12-18 09:00+01', 'avance', 'Nouveau', 'Présélectionné', 1002, nom_mgr),
    (julie, '2026-12-18 16:00+01', 'avance', 'Présélectionné', 'Entretien planifié', 1002, nom_mgr),
    (julie, '2026-12-21 17:00+01', 'avance', 'Entretien planifié', 'Offre envoyée', 1091, nom_rh);
  insert into public.entretiens_recrutement (candidature_id, type_entretien, debut, duree_minutes, interlocuteurs, statut, cree_le, cree_par)
  values (julie, 'Présentiel', '2026-12-21 10:00+01', 60, array[1002], 'realise', '2026-12-18 15:30+01', 1002);

  -- Deuxième offre, pourvue : candidat « Intégré » sans collaborateur créé
  insert into public.offres_emploi (intitule, code_service, type_contrat, niveau_classification, description, profil_recherche, competences,
      poste_reference, id_manager, statut, date_publication, date_cloture, cree_le, cree_par)
  values ('Chargé(e) de recrutement', 'RH', 'CDI', 'TAM N1',
      'Pilote les recrutements du service : diffusion des offres, présélection et organisation des entretiens.',
      'Expérience en recrutement, sens de l''écoute.', array['Recrutement','Communication'],
      'Chargé de recrutement', 1002, 'pourvue', '2026-11-02', '2026-12-15', '2026-11-02 09:00+01', 1091)
  returning id into o2;
  insert into public.candidatures (offre_id, nom, prenom, email, telephone, source, date_candidature, competences, colonne, integre_le, date_arrivee, cree_le, cree_par)
  values (o2, 'LEROY', 'Hugo', 'hugo.leroy@example.org', '06 39 98 00 04', 'Candidature spontanée', '2026-11-04', array['Recrutement','Communication','GPEC'], 'Intégré',
      '2026-11-30 10:00+01', '2027-02-01', '2026-11-04 09:00+01', 1002)
  returning id into hugo;
  insert into public.historique_candidature (candidature_id, cree_le, evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle) values
    (hugo, '2026-11-04 09:00+01', 'creation', null, 'Nouveau', 1002, nom_mgr),
    (hugo, '2026-11-05 09:00+01', 'avance', 'Nouveau', 'Présélectionné', 1002, nom_mgr),
    (hugo, '2026-11-12 18:00+01', 'avance', 'Présélectionné', 'Entretien planifié', 1002, nom_mgr),
    (hugo, '2026-11-20 11:00+01', 'avance', 'Entretien planifié', 'Offre envoyée', 1091, nom_rh),
    (hugo, '2026-11-30 10:00+01', 'integration', 'Offre envoyée', 'Intégré', 1091, nom_rh);
  insert into public.entretiens_recrutement (candidature_id, type_entretien, debut, duree_minutes, interlocuteurs, statut, cree_le, cree_par)
  values (hugo, 'Visio', '2026-11-12 14:00+01', 45, array[1002, 1004], 'realise', '2026-11-05 10:00+01', 1002);
  insert into public.onboardings (candidature_id, date_arrivee, integre_le) values (hugo, '2027-02-01', '2026-11-30 10:00+01') returning id into ob;
  insert into public.taches_onboarding (onboarding_id, numero) select ob, g from generate_series(1, 6) g;

  -- Troisième offre : brouillon complet, prêt à publier en direct
  insert into public.offres_emploi (intitule, code_service, type_contrat, niveau_classification, description, profil_recherche, competences,
      poste_reference, id_manager, statut, date_cloture, cree_par)
  values ('Responsable paie', 'RH', 'CDI', 'Cadre',
      'Encadre l''équipe paie et garantit la fiabilité des bulletins et des déclarations.',
      'Expérience confirmée en paie et en management.', array['Paie','Management','SIRH'],
      'Gestionnaire paie', 1002, 'brouillon', '2027-03-31', 1091)
  returning id into o3;

  return jsonb_build_object('ok', true, 'offres', 3, 'candidats', 4);
end $$;

revoke all on function public.rec_charger_demo() from public, anon, authenticated;
grant execute on function public.rec_charger_demo() to service_role;
