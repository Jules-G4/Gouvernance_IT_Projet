-- =============================================================================
-- Module C : jeu de démonstration FICTIF (CLAUDE.md §11.5). Fonction appelée par le pré-chargement
-- (scripts/precharger-entretiens.ts) avec la clé de service, APRÈS l'import des collaborateurs. Idempotente.
-- Les évaluateurs sont calculés par le script avec la même règle que l'application (valideur d'absence, freelance remplacé) et passés ici.
--  * « Entretien annuel 2025 » et « Entretien annuel 2026 » (service VENTES, clôturés) : entretiens SIGNÉS de 1048, 1052 et 1055 seulement
--    (campagnes historiques réduites à ces trois personnes pour la démonstration) ; objectifs de 2026 dont certains EN RETARD ; historique de mises à jour.
--  * « Entretiens de mi-année 2026 » (service LOG, en cours, clôture 18/12/2026) : un entretien par personne, à des statuts différents
--    (brouillon, en cours, soumis, soumis et lu, signé) pour montrer les relances, les notifications et le suivi.
--  * Potentiels de 1048 (2), 1052 (3) et 1055 (1) pour la grille 9-box.
--  La campagne « Entretien annuel 2027 » du scénario du CDC n'est PAS créée : elle se lance en direct (RG-ENT-01 à 04).
-- =============================================================================
create or replace function public.ent_demo_dossier(
  p_camp uuid, p_evalue integer, p_evaluateur integer, p_statut text, p_eval integer, p_jour date, p_echeances date[]
) returns uuid language plpgsql security definer set search_path = public as $$
declare e uuid; i integer; r record; ts timestamptz := (p_jour::text || ' 10:00:00+01')::timestamptz;
begin
  insert into public.entretiens (campagne_id, id_evalue, id_evaluateur, cree_le) values (p_camp, p_evalue, p_evaluateur, ts - interval '10 days') returning id into e;
  insert into public.entretien_competences (entretien_id, rang, competence)
  select e, (row_number() over (order by o))::smallint, left(x, 100)
    from (select btrim(u.t) as x, min(u.o) as o from public.collaborateurs c, unnest(string_to_array(c.competences_cles, '|')) with ordinality as u(t, o)
           where c.id_collaborateur = p_evalue and btrim(u.t) <> '' group by btrim(u.t) order by min(u.o) limit 20) s;
  if p_statut = 'brouillon' then return e; end if;
  update public.entretiens set bilan_evaluateur = 'Bilan fictif : les objectifs de la période sont en bonne voie.', bilan_evalue = 'Bilan fictif de la personne évaluée : année riche en projets.',
         statut = 'en_cours', modifie_le = ts where id = e;
  if p_statut = 'en_cours' then return e; end if;
  i := 0;
  for r in select rang from public.entretien_competences where entretien_id = e order by rang loop
    i := i + 1;
    update public.entretien_competences set note = least(5, greatest(1, p_eval + (i % 2) - (case when i = 3 then 1 else 0 end))), commentaire = 'Commentaire fictif.' where entretien_id = e and rang = r.rang;
  end loop;
  insert into public.entretien_objectifs (entretien_id, rang, intitule, indicateur, echeance, poids) values
    (e, 1, 'Développer le portefeuille de la période', 'Chiffre d''affaires du portefeuille', p_echeances[1], 40),
    (e, 2, 'Améliorer la qualité de service', 'Taux de satisfaction', p_echeances[2], 30),
    (e, 3, 'Se former à un nouvel outil', 'Formation suivie', p_echeances[3], 30);
  update public.entretiens set evaluation_globale = p_eval, souhait_mobilite = 'Ouvert(e) à une mobilité interne.', souhait_formation = 'Formation à la gestion de projet.',
         souhait_evolution = 'Évolution vers plus de responsabilités.' where id = e;
  update public.entretiens set statut = 'soumis', soumis_le = ts + interval '7 days', modifie_le = ts where id = e;
  if p_statut = 'soumis' then return e; end if;
  update public.entretiens set vu_le = ts + interval '8 days', commentaire_evalue = 'Commentaire fictif de la personne évaluée.', accord_evalue = 'accord' where id = e;
  if p_statut = 'vu' then return e; end if;
  update public.entretiens set statut = 'signe', finalise_le = ts + interval '9 days' where id = e;
  return e;
end $$;

create or replace function public.ent_charger_demo(p_evaluateurs jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c25 uuid; c26 uuid; cm uuid; p record; ev integer; e uuid; n integer := 0; k integer := 0; ob uuid;
        rh constant integer := 1091; nom_rh constant text := 'Isabelle LEFEVRE'; sys constant text := 'Pré-chargement (système)';
        statuts constant text[] := array['signe','soumis','en_cours','brouillon','vu'];
begin
  if exists (select 1 from public.campagnes_entretien where nom = 'Entretien annuel 2025') then
    return jsonb_build_object('ok', true, 'deja', true);
  end if;
  if (select count(*) from public.collaborateurs where id_collaborateur in (1048, 1052, 1055, 1091)) <> 4 then
    return jsonb_build_object('ok', false, 'code', 'COLLABORATEURS_ABSENTS');
  end if;

  -- Historiques : annuels 2025 et 2026 signés (1048 : Dépasse puis Atteint ; 1052 : Atteint puis Dépasse ; 1055 : À améliorer puis Atteint)
  insert into public.campagnes_entretien (nom, type_campagne, date_debut, date_cloture, population_type, population_valeur, statut, lancee_le, lancee_par, cree_le, cree_par)
  values ('Entretien annuel 2025', 'annuel', '2025-01-13', '2025-03-31', 'service', 'VENTES', 'lancee', '2025-01-13 09:00+01', rh, '2025-01-06 09:00+01', rh) returning id into c25;
  insert into public.campagnes_entretien (nom, type_campagne, date_debut, date_cloture, population_type, population_valeur, statut, lancee_le, lancee_par, cree_le, cree_par)
  values ('Entretien annuel 2026', 'annuel', '2026-01-12', '2026-03-31', 'service', 'VENTES', 'lancee', '2026-01-12 09:00+01', rh, '2026-01-05 09:00+01', rh) returning id into c26;
  for p in select * from (values (1048, 4, 3), (1052, 3, 4), (1055, 2, 3)) v(id, e25, e26) loop
    ev := (p_evaluateurs->>(p.id::text))::integer;
    perform public.ent_demo_dossier(c25, p.id, ev, 'signe', p.e25, '2025-02-10', array['2025-06-30','2025-09-30','2025-12-31']::date[]);
    e := public.ent_demo_dossier(c26, p.id, ev, 'signe', p.e26, '2026-02-09', array['2026-10-31','2026-12-31','2027-03-31']::date[]);
    -- suivi des objectifs de 2026 : le 1er est en cours et EN RETARD (échéance dépassée), le 2e est atteint, le 3e non démarré
    select id into ob from public.entretien_objectifs where entretien_id = e and rang = 1;
    update public.entretien_objectifs set statut_suivi = 'en_cours', commentaire_suivi = 'Démarré, retard sur le calendrier.', maj_le = '2026-06-15 10:00+02', maj_par = p.id where id = ob;
    insert into public.historique_objectifs (objectif_id, cree_le, auteur_id, auteur_libelle, ancien_statut, nouveau_statut, commentaire)
    values (ob, '2026-06-15 10:00+02', p.id, (select prenom || ' ' || nom from public.collaborateurs where id_collaborateur = p.id), 'non_demarre', 'en_cours', 'Démarré, retard sur le calendrier.');
    select id into ob from public.entretien_objectifs where entretien_id = e and rang = 2;
    update public.entretien_objectifs set statut_suivi = 'atteint', commentaire_suivi = 'Objectif atteint.', maj_le = '2026-09-02 10:00+02', maj_par = ev where id = ob;
    insert into public.historique_objectifs (objectif_id, cree_le, auteur_id, auteur_libelle, ancien_statut, nouveau_statut, commentaire)
    values (ob, '2026-09-02 10:00+02', ev, (select prenom || ' ' || nom from public.collaborateurs where id_collaborateur = ev), 'non_demarre', 'atteint', 'Objectif atteint.');
  end loop;
  insert into public.journal_entretiens (cree_le, evenement, auteur_id, auteur_libelle, campagne_id, ancienne_valeur, nouvelle_valeur) values
    ('2025-01-13 09:00+01', 'campagne_lancee', rh, sys, c25, null, '3'), ('2026-01-12 09:00+01', 'campagne_lancee', rh, sys, c26, null, '3');

  -- Potentiels (RH_ADMIN) pour la 9-box
  insert into public.potentiels (id_collaborateur, valeur, saisi_par, saisi_par_libelle, saisi_le) values
    (1048, 2, rh, nom_rh, '2026-04-15 10:00+02'), (1052, 3, rh, nom_rh, '2026-04-15 10:05+02'), (1055, 1, rh, nom_rh, '2026-04-15 10:10+02');
  insert into public.journal_entretiens (cree_le, evenement, auteur_id, auteur_libelle, ancienne_valeur, nouvelle_valeur, detail) values
    ('2026-04-15 10:00+02', 'potentiel_saisi', rh, nom_rh, null, '2', 'collaborateur 1048'),
    ('2026-04-15 10:05+02', 'potentiel_saisi', rh, nom_rh, null, '3', 'collaborateur 1052'),
    ('2026-04-15 10:10+02', 'potentiel_saisi', rh, nom_rh, null, '1', 'collaborateur 1055');

  -- Campagne en cours : mi-année 2026, service LOG, statuts variés
  insert into public.campagnes_entretien (nom, type_campagne, date_debut, date_cloture, population_type, population_valeur, statut, lancee_le, lancee_par, cree_le, cree_par)
  values ('Entretiens de mi-année 2026', 'mi_annee', '2026-10-05', '2026-12-18', 'service', 'LOG', 'lancee', '2026-10-05 09:00+02', rh, '2026-09-28 09:00+02', rh) returning id into cm;
  for p in select id_collaborateur as id from public.collaborateurs
            where code_service = 'LOG' and public.est_actif(date_embauche, date_fin_contrat) and type_contrat not in ('Freelance','Stage') order by id_collaborateur loop
    ev := nullif(p_evaluateurs->>(p.id::text), '')::integer;
    if ev is null or ev = p.id then continue; end if;
    perform public.ent_demo_dossier(cm, p.id, ev, statuts[1 + (k % 5)], 3 + (k % 2), '2026-10-12'::date + (k % 6), array['2026-12-31','2027-03-31','2027-06-30']::date[]);
    k := k + 1;
  end loop;
  insert into public.journal_entretiens (cree_le, evenement, auteur_id, auteur_libelle, campagne_id, ancienne_valeur, nouvelle_valeur) values
    ('2026-10-05 09:00+02', 'campagne_lancee', rh, sys, cm, null, k::text);
  return jsonb_build_object('ok', true, 'campagnes', 3, 'entretiens', 6 + k);
end $$;

revoke all on function public.ent_demo_dossier(uuid, integer, integer, text, integer, date, date[]) from public, anon, authenticated;
revoke all on function public.ent_charger_demo(jsonb) from public, anon, authenticated;
grant execute on function public.ent_charger_demo(jsonb) to service_role;
