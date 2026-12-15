-- =============================================================================
-- Module C : historique FICTIF des entretiens annuels 2025 et 2026 pour « chaque collaborateur » (RG-ENT-69, D-471 ; CDC §8.4 et §8.5 ; CLAUDE.md §11.5).
-- Les entretiens reprennent les modèles de formulaire de la FAMILLE de poste de la personne (E-01a : 3 compétences et 3 objectifs types par modèle,
-- copie figée des objectifs types, campagne_modeles) et les mesures d'objectifs (E-02a : chiffre, étapes, qualitatif) avec leur avancement validé.
-- Idempotente : ne crée rien pour une personne qui a déjà un entretien dans la campagne de l'année. Données fictives, déterministes, à purger après la soutenance.
-- Ne modifie que les données du module C : la population des deux campagnes de démonstration VENTES passe à « tous les collaborateurs ».
-- =============================================================================
create or replace function public.ent_demo_dossier_modele(
  p_camp uuid, p_evalue integer, p_evaluateur integer, p_modele uuid, p_famille text, p_annee integer, p_profil integer
) returns uuid language plpgsql security definer set search_path = public as $$
declare
  e uuid; r record; ob uuid; i integer := 0; mc record; nom_ev text;
  jour date := make_date(p_annee, 2, 9) + (p_evalue % 8);
  ts timestamptz;
  echeances date[] := case when p_annee = 2025 then array['2025-06-30','2025-09-30','2025-12-31']::date[] else array['2026-10-31','2026-12-31','2027-03-31']::date[] end;
  -- statut de suivi par profil (0 à 3) et par objectif : l'année 2025 est close, l'année 2026 est en cours (un objectif en retard pour certains profils)
  st26 constant text[] := array['atteint,atteint,atteint', 'atteint,en_cours,en_cours', 'en_cours,non_demarre,non_demarre', 'non_atteint,en_cours,non_demarre'];
  st25 constant text[] := array['atteint,atteint,atteint', 'atteint,atteint,non_atteint', 'atteint,non_atteint,non_atteint', 'non_atteint,atteint,non_atteint'];
  statuts text[]; evals constant integer[] := array[4, 3, 2, 3]; evalg integer; stat text; realise numeric; faites integer; niveau integer; pct integer; rang_o integer;
  etapes constant text[] := array['Cadrage', 'Réalisation', 'Validation', 'Bilan'];
begin
  ts := (jour::text || ' 10:00:00+01')::timestamptz;
  statuts := string_to_array(case when p_annee = 2025 then st25[p_profil + 1] else st26[p_profil + 1] end, ',');
  evalg := least(5, evals[p_profil + 1] + ((p_evalue / 4) % 2) * case when p_profil in (0, 1) then 1 else 0 end);
  select prenom || ' ' || nom into nom_ev from public.collaborateurs where id_collaborateur = p_evaluateur;
  insert into public.entretiens (campagne_id, id_evalue, id_evaluateur, cree_le) values (p_camp, p_evalue, p_evaluateur, ts - interval '10 days') returning id into e;
  insert into public.campagne_modeles (campagne_id, famille, modele_id) values (p_camp, p_famille, p_modele) on conflict do nothing;
  insert into public.entretien_objectifs_types (entretien_id, rang, intitule, indicateur)
    select e, rang, intitule, indicateur from public.modele_objectifs where modele_id = p_modele;
  -- compétences : celles de la fiche (CSV), puis celles du modèle de la famille (comme au lancement d'une campagne, RG-ENT-35)
  insert into public.entretien_competences (entretien_id, rang, competence)
  select e, (row_number() over (order by o))::smallint, left(x, 100)
    from (select btrim(u.t) as x, min(u.o) as o from public.collaborateurs c, unnest(string_to_array(c.competences_cles, '|')) with ordinality as u(t, o)
           where c.id_collaborateur = p_evalue and btrim(u.t) <> '' group by btrim(u.t) order by min(u.o) limit 17) s;
  for mc in select libelle from public.modele_competences where modele_id = p_modele order by rang loop
    if not exists (select 1 from public.entretien_competences where entretien_id = e and lower(competence) = lower(mc.libelle)) then
      insert into public.entretien_competences (entretien_id, rang, competence)
      values (e, (select coalesce(max(rang), 0) + 1 from public.entretien_competences where entretien_id = e), left(mc.libelle, 100));
    end if;
  end loop;
  update public.entretiens set bilan_evaluateur = 'Bilan fictif de la période : voir les objectifs et les compétences ci-dessous.',
         bilan_evalue = 'Bilan fictif de la personne évaluée.', statut = 'en_cours', modifie_le = ts where id = e;
  for r in select rang from public.entretien_competences where entretien_id = e order by rang loop
    i := i + 1;
    update public.entretien_competences set note = least(5, greatest(1, evalg + (i % 2) - (case when i = 3 then 1 else 0 end))), commentaire = 'Commentaire fictif.'
     where entretien_id = e and rang = r.rang;
  end loop;
  -- objectifs du modèle : 1 = chiffre (taux en %), 2 = étapes (4 jalons), 3 = qualitatif ; poids 40 / 30 / 30
  insert into public.entretien_objectifs (entretien_id, rang, intitule, indicateur, echeance, poids, mode_mesure, cible, unite)
  select e, o.rang, o.intitule, o.indicateur, echeances[o.rang], (array[40, 30, 30])[o.rang],
         (array['chiffre', 'etapes', 'qualitatif'])[o.rang], case when o.rang = 1 then 90 end, case when o.rang = 1 then '%' end
    from public.modele_objectifs o where o.modele_id = p_modele and o.rang <= 3;
  for r in select id from public.entretien_objectifs where entretien_id = e and rang = 2 loop
    insert into public.objectif_etapes (objectif_id, rang, intitule) select r.id, g, etapes[g] from generate_series(1, 4) g;
  end loop;
  update public.entretiens set evaluation_globale = evalg where id = e;
  update public.entretiens set statut = 'soumis', soumis_le = ts + interval '7 days', modifie_le = ts where id = e;
  update public.entretiens set vu_le = ts + interval '8 days', commentaire_evalue = 'Commentaire fictif de la personne évaluée.', accord_evalue = 'accord' where id = e;
  update public.entretiens set statut = 'signe', finalise_le = ts + interval '9 days' where id = e;
  -- suivi des objectifs signés (CDC §8.4) : statut, avancement validé et historique des mises à jour
  for r in select id, rang, mode_mesure from public.entretien_objectifs where entretien_id = e order by rang loop
    stat := statuts[r.rang];
    faites := case when stat = 'atteint' then 4 when stat in ('en_cours', 'non_atteint') then 2 else 0 end;
    realise := case when stat = 'atteint' then 90 when stat = 'en_cours' then 63 when stat = 'non_atteint' then 54 else null end;
    niveau := case when stat = 'atteint' then 100 when stat = 'en_cours' then 50 when stat = 'non_atteint' then 25 else 0 end;
    pct := case r.mode_mesure when 'chiffre' then coalesce(public.ent_pct('chiffre', 90, realise, 0, 0, 0), 0)
                              when 'etapes' then public.ent_pct('etapes', null, null, faites, 4, 0) else niveau end;
    update public.objectif_etapes set faite = (rang <= faites) where objectif_id = r.id;
    update public.entretien_objectifs set statut_suivi = stat, pct_valide = pct, realise_valide = case when r.mode_mesure = 'chiffre' then realise end,
           commentaire_suivi = case stat when 'atteint' then 'Objectif atteint.' when 'non_atteint' then 'Objectif non atteint à l''échéance.'
                                         when 'en_cours' then 'En cours.' else null end,
           maj_le = case when stat = 'non_demarre' then null else make_timestamptz(p_annee, 9, 2, 10, 0, 0, 'Europe/Paris') end,
           maj_par = case when stat = 'non_demarre' then null else p_evaluateur end
     where id = r.id;
    if stat <> 'non_demarre' then
      insert into public.historique_objectifs (objectif_id, cree_le, auteur_id, auteur_libelle, ancien_statut, nouveau_statut, commentaire)
      values (r.id, make_timestamptz(p_annee, 9, 2, 10, 0, 0, 'Europe/Paris'), p_evaluateur, nom_ev, 'non_demarre', stat, 'Mise à jour fictive.');
      if pct > 0 then
        insert into public.historique_avancement (objectif_id, cree_le, auteur_id, auteur_libelle, action, ancien_pct, nouveau_pct, motif)
        values (r.id, make_timestamptz(p_annee, 9, 2, 10, 0, 0, 'Europe/Paris'), p_evaluateur, nom_ev, 'direct', 0, pct, null);
      end if;
    end if;
  end loop;
  return e;
end $$;

create or replace function public.ent_charger_demo_historique(p_evaluateurs jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  rh constant integer := 1091; nom_rh constant text := 'Isabelle LEFEVRE'; sys constant text := 'Pré-chargement (système)';
  annee integer; camp uuid; p record; ev integer; mid uuid; gen uuid; fam text; n integer := 0; nb25 integer := 0; nb26 integer := 0; pot integer := 0;
begin
  if (select count(*) from public.collaborateurs where id_collaborateur = 1091) <> 1 then return jsonb_build_object('ok', false, 'code', 'COLLABORATEURS_ABSENTS'); end if;
  select id into gen from public.modeles_formulaire where famille = 'GENERIQUE' and type_campagne = 'annuel' and actif order by cree_le limit 1;
  if gen is null then return jsonb_build_object('ok', false, 'code', 'MODELE_MANQUANT'); end if;
  foreach annee in array array[2025, 2026] loop
    select id into camp from public.campagnes_entretien where nom = 'Entretien annuel ' || annee and type_campagne = 'annuel';
    if camp is null then
      insert into public.campagnes_entretien (nom, type_campagne, date_debut, date_cloture, population_type, population_valeur, statut, lancee_le, lancee_par, cree_le, cree_par)
      values ('Entretien annuel ' || annee, 'annuel', make_date(annee, 1, 12 + (annee % 2)), make_date(annee, 3, 31), 'tous', null, 'lancee',
              make_timestamptz(annee, 1, 12 + (annee % 2), 9, 0, 0, 'Europe/Paris'), rh, make_timestamptz(annee, 1, 5, 9, 0, 0, 'Europe/Paris'), rh) returning id into camp;
      insert into public.journal_entretiens (cree_le, evenement, auteur_id, auteur_libelle, campagne_id, ancienne_valeur, nouvelle_valeur)
      values (make_timestamptz(annee, 1, 12, 9, 0, 0, 'Europe/Paris'), 'campagne_lancee', rh, sys, camp, null, '0');
    else
      update public.campagnes_entretien set population_type = 'tous', population_valeur = null where id = camp and population_type <> 'tous';
    end if;
    for p in select id_collaborateur as id, code_service from public.collaborateurs
              where public.est_actif(date_embauche, date_fin_contrat) and type_contrat not in ('Freelance', 'Stage') and date_embauche < make_date(annee, 1, 1)
                and (annee = 2026 or id_collaborateur % 2 = 0) and id_collaborateur <> rh
              order by id_collaborateur loop
      ev := nullif(p_evaluateurs->>(p.id::text), '')::integer;
      if ev is null or ev = p.id then continue; end if;
      if exists (select 1 from public.entretiens where campagne_id = camp and id_evalue = p.id) then continue; end if;
      fam := case when p.code_service in ('RH','IT','COMPTA','VENTES','LOG','MKT','JUR','DIR','ACHAT') then p.code_service else 'GENERIQUE' end;
      select id into mid from public.modeles_formulaire where famille = fam and type_campagne = 'annuel' and actif order by cree_le limit 1;
      if mid is null then fam := 'GENERIQUE'; mid := gen; end if;
      perform public.ent_demo_dossier_modele(camp, p.id, ev, mid, fam, annee, (p.id + case when annee = 2025 then 1 else 0 end) % 4);
      n := n + 1;
      if annee = 2025 then nb25 := nb25 + 1; else nb26 := nb26 + 1; end if;
    end loop;
  end loop;
  -- potentiels (RH_ADMIN) pour remplir les 9 cases de la 9-box : 12 personnes au plus par colonne de performance, hors personnes déjà positionnées
  if n > 0 then
  update public.entretien_objectifs set pct_valide = 100 where statut_suivi = 'atteint' and pct_valide = 0;   -- anciens dossiers de démonstration : « atteint » = 100 %
  with base as (
    select e.id_evalue as id, case when e.evaluation_globale <= 2 then 0 when e.evaluation_globale = 3 then 1 else 2 end as perf
      from public.entretiens e join public.campagnes_entretien c on c.id = e.campagne_id
     where c.nom = 'Entretien annuel 2026' and e.statut = 'signe' and not exists (select 1 from public.potentiels x where x.id_collaborateur = e.id_evalue)
  ), rang as (select id, row_number() over (partition by perf order by id) as rn from base),
  ins as (
    insert into public.potentiels (id_collaborateur, valeur, saisi_par, saisi_par_libelle, saisi_le)
    select id, 1 + ((rn - 1) % 3), rh, nom_rh, '2026-04-15 10:00+02' from rang where rn <= 12 on conflict (id_collaborateur) do nothing returning id_collaborateur, valeur
  )
  insert into public.journal_entretiens (cree_le, evenement, auteur_id, auteur_libelle, ancienne_valeur, nouvelle_valeur, detail)
  select '2026-04-15 10:00+02', 'potentiel_saisi', rh, nom_rh, null, valeur::text, 'collaborateur ' || id_collaborateur from ins;
  get diagnostics pot = row_count;
  end if;
  return jsonb_build_object('ok', true, 'entretiens', n, 'annuel_2025', nb25, 'annuel_2026', nb26, 'potentiels', pot);
end $$;

revoke all on function public.ent_demo_dossier_modele(uuid, integer, integer, uuid, text, integer, integer) from public, anon, authenticated;
revoke all on function public.ent_charger_demo_historique(jsonb) from public, anon, authenticated;
grant execute on function public.ent_charger_demo_historique(jsonb) to service_role;
