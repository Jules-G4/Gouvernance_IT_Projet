-- =============================================================================
-- Module C : mode de mesure des objectifs types du jeu fictif choisi PAR NATURE de l'indicateur (RG-ENT-70, Q-ENT-16a/16b, D-498).
-- Avant : mode tiré du rang (1 chiffre, 2 étapes, 3 qualitatif), incohérent avec l'indicateur (« Disponibilité des applications » en étapes).
-- Après : tableau de Q-ENT-16a (taux, nombre, délai, montant → chiffre avec unité, cible et sens ; projet à phases → étapes ; comportement → qualitatif).
-- Les anciens dossiers VENTES 1048, 1052 et 1055 reprennent les 3 objectifs du modèle Ventes ; leurs notes, poids et statuts de suivi restent inchangés.
-- Aucune règle de calcul modifiée (RG-ENT-40, RG-ENT-45). Données FICTIVES uniquement, déterministes, idempotentes (CLAUDE.md §11.5).
-- =============================================================================

-- 1) Tableau des mesures par objectif type (les 30 intitulés sont distincts d'une famille à l'autre).
create or replace function public.ent_demo_mesure_type(p_intitule text)
returns table (mode_mesure text, cible numeric, unite text, sens text, depart numeric, jalons text[])
language sql immutable as $$
  select v.mode_mesure, v.cible, v.unite, v.sens, v.depart, v.jalons
    from (values
      ('Économies réalisées', 'chiffre', 5::numeric, '%', 'augmenter', null::numeric, null::text[]),
      ('Respect des délais de commande', 'chiffre', 95, '%', 'augmenter', null, null),
      ('Fournisseurs évalués', 'etapes', null, null, 'augmenter', null, array['Liste des fournisseurs actifs','Grille d''évaluation validée','Évaluations réalisées','Plan d''action présenté']),
      ('Délai de clôture mensuelle', 'chiffre', 5, 'jours', 'reduire', 8, null),
      ('Taux d''erreurs de saisie', 'chiffre', 2, '%', 'reduire', 5, null),
      ('Délai de paiement fournisseurs', 'chiffre', 30, 'jours', 'reduire', 45, null),
      ('Atteinte du budget de la direction', 'chiffre', 100, '%', 'augmenter', null, null),
      ('Projets stratégiques livrés', 'etapes', null, null, 'augmenter', null, array['Cadrage','Lancement','Premier livrable','Bilan']),
      ('Rétention des talents clés', 'chiffre', 90, '%', 'augmenter', null, null),
      ('Qualité du travail livré', 'qualitatif', null, null, 'augmenter', null, null),
      ('Respect des délais', 'chiffre', 90, '%', 'augmenter', null, null),
      ('Contribution à la vie d''équipe', 'qualitatif', null, null, 'augmenter', null, null),
      ('Tickets résolus dans les délais', 'chiffre', 90, '%', 'augmenter', null, null),
      ('Disponibilité des applications', 'chiffre', 99, '%', 'augmenter', null, null),
      ('Projets livrés à la date prévue', 'etapes', null, null, 'augmenter', null, array['Cadrage','Développement','Recette','Mise en production']),
      ('Délai de réponse aux demandes', 'chiffre', 3, 'jours', 'reduire', 6, null),
      ('Contrats revus dans les délais', 'chiffre', 95, '%', 'augmenter', null, null),
      ('Dossiers de litige clôturés', 'chiffre', 80, '%', 'augmenter', null, null),
      ('Livraisons à l''heure', 'chiffre', 97, '%', 'augmenter', null, null),
      ('Erreurs de préparation', 'chiffre', 1, '%', 'reduire', 3, null),
      ('Situations dangereuses remontées et traitées', 'chiffre', 95, '%', 'augmenter', null, null),
      ('Leads qualifiés générés', 'chiffre', 120, 'nombre', 'augmenter', null, null),
      ('Taux de conversion des campagnes', 'chiffre', 4, '%', 'augmenter', null, null),
      ('Respect du budget marketing', 'chiffre', 100, '%', 'reduire', 120, null),
      ('Taux de postes pourvus', 'chiffre', 90, '%', 'augmenter', null, null),
      ('Délai moyen de recrutement', 'chiffre', 45, 'jours', 'reduire', 70, null),
      ('Taux de période d''essai validée', 'chiffre', 85, '%', 'augmenter', null, null),
      ('Chiffre d''affaires réalisé', 'chiffre', 120000, '€', 'augmenter', null, null),
      ('Nouveaux clients', 'chiffre', 12, 'nombre', 'augmenter', null, null),
      ('Taux de transformation', 'chiffre', 30, '%', 'augmenter', null, null)
    ) as v(intitule, mode_mesure, cible, unite, sens, depart, jalons)
   where v.intitule = p_intitule;
$$;

-- 2) Pose la mesure d'un objectif (mode, cible, unité, sens, départ, jalons). À appeler tant que l'entretien n'est pas signé.
create or replace function public.ent_demo_mesure_poser(p_obj uuid) returns void
language plpgsql security definer set search_path = public as $$
declare t record; g integer;
begin
  select * into t from public.ent_demo_mesure_type((select intitule from public.entretien_objectifs where id = p_obj));
  if t.mode_mesure is null then return; end if;
  update public.entretien_objectifs set mode_mesure = t.mode_mesure, cible = t.cible, unite = t.unite, sens = t.sens, depart = t.depart where id = p_obj;
  delete from public.objectif_etapes where objectif_id = p_obj;
  if t.mode_mesure = 'etapes' then
    for g in 1 .. coalesce(array_length(t.jalons, 1), 0) loop
      insert into public.objectif_etapes (objectif_id, rang, intitule) values (p_obj, g, t.jalons[g]);
    end loop;
  end if;
end $$;

-- 3) Valeur réalisée et avancement validé, déduits de la cible et du statut de suivi : atteint = cible (100 %), en cours ≈ 70 %, non atteint ≈ 60 %, non démarré = vide.
create or replace function public.ent_demo_mesure_pct(p_obj uuid, p_stat text) returns integer
language plpgsql security definer set search_path = public as $$
declare o record; part numeric; realise numeric; faites integer; total integer; pct integer;
begin
  select mode_mesure, cible, sens, depart into o from public.entretien_objectifs where id = p_obj;
  part := case p_stat when 'atteint' then 1 when 'en_cours' then 0.7 when 'non_atteint' then 0.6 else 0 end;
  if o.mode_mesure = 'chiffre' then
    realise := case when p_stat = 'non_demarre' then null
                    when o.sens = 'reduire' then round(o.depart - part * (o.depart - o.cible), 1)
                    else round(o.cible * part, 1) end;
    pct := coalesce(public.ent_pct('chiffre', o.cible, realise, 0, 0, 0, o.sens, o.depart), 0);
  elsif o.mode_mesure = 'etapes' then
    select count(*)::integer into total from public.objectif_etapes where objectif_id = p_obj;
    faites := case p_stat when 'atteint' then total when 'non_demarre' then 0 else total / 2 end;
    update public.objectif_etapes set faite = (rang <= faites) where objectif_id = p_obj;
    pct := coalesce(public.ent_pct('etapes', null, null, faites, total, 0), 0);
  else
    pct := case p_stat when 'atteint' then 100 when 'en_cours' then 50 when 'non_atteint' then 25 else 0 end;
  end if;
  update public.entretien_objectifs set pct_valide = pct, realise_valide = case when o.mode_mesure = 'chiffre' then realise end where id = p_obj;
  return pct;
end $$;

-- 4) Chargeur d'un dossier modèle : mesure par nature (étape 2 avant la signature, étape 3 après).
create or replace function public.ent_demo_dossier_modele(
  p_camp uuid, p_evalue integer, p_evaluateur integer, p_modele uuid, p_famille text, p_annee integer, p_profil integer
) returns uuid language plpgsql security definer set search_path = public as $$
declare
  e uuid; r record; i integer := 0; mc record; nom_ev text;
  jour date := make_date(p_annee, 2, 9) + (p_evalue % 8);
  ts timestamptz;
  echeances date[] := case when p_annee = 2025 then array['2025-06-30','2025-09-30','2025-12-31']::date[] else array['2026-10-31','2026-12-31','2027-03-31']::date[] end;
  st26 constant text[] := array['atteint,atteint,atteint', 'atteint,en_cours,en_cours', 'en_cours,non_demarre,non_demarre', 'non_atteint,en_cours,non_demarre'];
  st25 constant text[] := array['atteint,atteint,atteint', 'atteint,atteint,non_atteint', 'atteint,non_atteint,non_atteint', 'non_atteint,atteint,non_atteint'];
  statuts text[]; evals constant integer[] := array[4, 3, 2, 3]; evalg integer; stat text; pct integer;
begin
  ts := (jour::text || ' 10:00:00+01')::timestamptz;
  statuts := string_to_array(case when p_annee = 2025 then st25[p_profil + 1] else st26[p_profil + 1] end, ',');
  evalg := least(5, evals[p_profil + 1] + ((p_evalue / 4) % 2) * case when p_profil in (0, 1) then 1 else 0 end);
  select prenom || ' ' || nom into nom_ev from public.collaborateurs where id_collaborateur = p_evaluateur;
  insert into public.entretiens (campagne_id, id_evalue, id_evaluateur, cree_le) values (p_camp, p_evalue, p_evaluateur, ts - interval '10 days') returning id into e;
  insert into public.campagne_modeles (campagne_id, famille, modele_id) values (p_camp, p_famille, p_modele) on conflict do nothing;
  insert into public.entretien_objectifs_types (entretien_id, rang, intitule, indicateur)
    select e, rang, intitule, indicateur from public.modele_objectifs where modele_id = p_modele;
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
  -- objectifs du modèle, poids 40 / 30 / 30 ; mesure choisie PAR NATURE de l'indicateur (RG-ENT-70)
  insert into public.entretien_objectifs (entretien_id, rang, intitule, indicateur, echeance, poids)
  select e, o.rang, o.intitule, o.indicateur, echeances[o.rang], (array[40, 30, 30])[o.rang]
    from public.modele_objectifs o where o.modele_id = p_modele and o.rang <= 3;
  for r in select id from public.entretien_objectifs where entretien_id = e order by rang loop
    perform public.ent_demo_mesure_poser(r.id);
  end loop;
  update public.entretiens set evaluation_globale = evalg where id = e;
  update public.entretiens set statut = 'soumis', soumis_le = ts + interval '7 days', modifie_le = ts where id = e;
  update public.entretiens set vu_le = ts + interval '8 days', commentaire_evalue = 'Commentaire fictif de la personne évaluée.', accord_evalue = 'accord' where id = e;
  update public.entretiens set statut = 'signe', finalise_le = ts + interval '9 days' where id = e;
  -- suivi des objectifs signés (CDC §8.4) : statut, avancement validé et historique des mises à jour
  for r in select id, rang from public.entretien_objectifs where entretien_id = e order by rang loop
    stat := statuts[r.rang];
    update public.entretien_objectifs set statut_suivi = stat,
           commentaire_suivi = case stat when 'atteint' then 'Objectif atteint.' when 'non_atteint' then 'Objectif non atteint à l''échéance.'
                                         when 'en_cours' then 'En cours.' else null end,
           maj_le = case when stat = 'non_demarre' then null else make_timestamptz(p_annee, 9, 2, 10, 0, 0, 'Europe/Paris') end,
           maj_par = case when stat = 'non_demarre' then null else p_evaluateur end
     where id = r.id;
    pct := public.ent_demo_mesure_pct(r.id, stat);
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

-- 5) Mise en conformité des données déjà chargées (idempotente, aucune suppression d'entretien ni de note).
create or replace function public.ent_demo_aligner_mesures() returns jsonb
language plpgsql security definer set search_path = public as $$
declare r record; o record; mid uuid; nb integer := 0; nb_ventes integer := 0; pct integer; note integer; mc record;
begin
  alter table public.entretien_objectifs disable trigger user;
  alter table public.entretien_objectifs_types disable trigger user;
  alter table public.entretien_competences disable trigger user;
  alter table public.objectif_etapes disable trigger user;
  alter table public.historique_avancement disable trigger user;
  select id into mid from public.modeles_formulaire where famille = 'VENTES' and type_campagne = 'annuel' and actif order by cree_le limit 1;
  -- (Q-ENT-16b A) anciens dossiers 1048, 1052, 1055 : objectifs, types et compétences du modèle Ventes ; notes, poids et statuts de suivi inchangés
  if mid is not null then
    for r in select e.id, e.id_evalue, e.campagne_id, e.evaluation_globale from public.entretiens e join public.campagnes_entretien c on c.id = e.campagne_id
              where c.nom in ('Entretien annuel 2025', 'Entretien annuel 2026') and e.id_evalue in (1048, 1052, 1055) loop
      update public.entretien_objectifs ob set intitule = m.intitule, indicateur = m.indicateur
        from public.modele_objectifs m
       where ob.entretien_id = r.id and m.modele_id = mid and m.rang = ob.rang and ob.rang <= 3 and ob.intitule <> m.intitule;
      if not exists (select 1 from public.entretien_objectifs_types where entretien_id = r.id) then
        insert into public.entretien_objectifs_types (entretien_id, rang, intitule, indicateur)
          select r.id, rang, intitule, indicateur from public.modele_objectifs where modele_id = mid;
      end if;
      insert into public.campagne_modeles (campagne_id, famille, modele_id) values (r.campagne_id, 'VENTES', mid) on conflict do nothing;
      for mc in select libelle from public.modele_competences where modele_id = mid order by rang loop
        if not exists (select 1 from public.entretien_competences where entretien_id = r.id and lower(competence) = lower(mc.libelle)) then
          insert into public.entretien_competences (entretien_id, rang, competence, note, commentaire)
          values (r.id, (select coalesce(max(rang), 0) + 1 from public.entretien_competences where entretien_id = r.id), left(mc.libelle, 100),
                  least(5, greatest(1, coalesce(r.evaluation_globale, 3))), 'Commentaire fictif.');
        end if;
      end loop;
      nb_ventes := nb_ventes + 1;
    end loop;
  end if;
  -- mesure par nature pour tous les objectifs des annuels 2025 et 2026 dont l'intitulé figure au tableau
  for o in select ob.id, ob.statut_suivi, ob.pct_valide from public.entretien_objectifs ob
             join public.entretiens e on e.id = ob.entretien_id join public.campagnes_entretien c on c.id = e.campagne_id
            where c.nom in ('Entretien annuel 2025', 'Entretien annuel 2026')
              and exists (select 1 from public.ent_demo_mesure_type(ob.intitule)) loop
    perform public.ent_demo_mesure_poser(o.id);
    pct := public.ent_demo_mesure_pct(o.id, o.statut_suivi);
    update public.historique_avancement set nouveau_pct = pct where objectif_id = o.id and action = 'direct' and nouveau_pct = o.pct_valide and nouveau_pct <> pct;
    nb := nb + 1;
  end loop;
  alter table public.entretien_objectifs enable trigger user;
  alter table public.entretien_objectifs_types enable trigger user;
  alter table public.entretien_competences enable trigger user;
  alter table public.objectif_etapes enable trigger user;
  alter table public.historique_avancement enable trigger user;
  return jsonb_build_object('ok', true, 'objectifs', nb, 'dossiers_ventes', nb_ventes);
end $$;

revoke all on function public.ent_demo_mesure_type(text) from public, anon, authenticated;
revoke all on function public.ent_demo_mesure_poser(uuid) from public, anon, authenticated;
revoke all on function public.ent_demo_mesure_pct(uuid, text) from public, anon, authenticated;
revoke all on function public.ent_demo_dossier_modele(uuid, integer, integer, uuid, text, integer, integer) from public, anon, authenticated;
revoke all on function public.ent_demo_aligner_mesures() from public, anon, authenticated;
grant execute on function public.ent_demo_aligner_mesures() to service_role;

-- Applique l'alignement aux données déjà présentes (sans effet sur une base vide).
select public.ent_demo_aligner_mesures();
