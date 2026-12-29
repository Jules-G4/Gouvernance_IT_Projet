-- =============================================================================
-- Module C : mi-année étendue à tous, campagne de parcours professionnel et potentiels manquants (Q-ENT-18a/18b, D-477 ; demande d'Éloïse SCHMIT, 15/12/2026 :
-- « on retrouve pas mi année et entretien pro », « il faut charger », « de vraies données pour une qualité de données fiable »).
-- Données FICTIVES et déterministes, cohérentes avec le poste et l'ancienneté de la personne ; aucune donnée sensible. Évaluateur = manager de la personne (sinon RH 1091).
-- Idempotente : ne crée rien pour une personne qui a déjà un entretien dans la campagne. Purge après la soutenance avec le reste du jeu de démonstration.
--  - mi-année 2026 : la campagne LOG passe à « tous » ; point d'étape signé pour la moitié des personnes, les autres « En cours » ;
--  - parcours professionnel 2026 : personnes « dues » (RG-ENT-27 : embauchées depuis 9 mois ou plus) ; 1/4 signés, 1/4 en cours, 1/2 à faire ;
--  - potentiel : valeur cohérente avec l'évaluation signée la plus récente pour toute personne évaluée qui n'en a pas encore.
-- =============================================================================
create or replace function public.ent_demo_texte_parcours(p_nature text, p_prenom text, p_poste text, p_famille text, p_annees integer, p_graine integer)
returns text language plpgsql immutable as $$
declare act text := public.ent_demo_activite(p_famille); v integer := abs(p_graine) % 3; anc text := case when p_annees < 1 then 'moins d''un an' when p_annees = 1 then '1 an' else p_annees || ' ans' end;
begin
  return case p_nature
    when 'bilan_evaluateur' then 'Parcours de ' || p_prenom || ' : ' || anc || ' dans l''entreprise, actuellement au poste de ' || p_poste || '. '
      || (array['Les missions confiées autour de ' || act || ' ont permis de monter en compétence de façon régulière.',
                'La personne a élargi son périmètre autour de ' || act || ' et gagne en autonomie.',
                'Un socle solide est acquis sur ' || act || ' ; l''étape suivante est de transmettre et de piloter des sujets transverses.'])[v + 1]
      || ' Les besoins de formation et les perspectives d''évolution sont discutés ci-dessous.'
    when 'bilan_evalue' then 'Depuis mon arrivée, j''ai appris sur ' || act || ' et je souhaite continuer à développer mon expertise de ' || p_poste || '.'
    when 'mobilite' then (array['Ouverte à une mobilité interne à moyen terme, de préférence dans un service voisin.',
                              'Pas de mobilité géographique envisagée ; intérêt pour un poste à responsabilités dans le même service.',
                              'Souhait de découvrir un autre service dans les deux ans, avec un tuilage.'])[v + 1]
    when 'formation' then public.ent_demo_formation(p_famille)
    when 'evolution' then (array['Évoluer vers un rôle de référent sur mon périmètre.',
                                 'Prendre progressivement en charge l''animation d''un petit groupe de travail.',
                                 'Préparer une évolution vers un poste de responsable à l''horizon de trois ans.'])[v + 1]
    when 'mi_evaluateur' then 'Point d''étape de mi-année : les objectifs fixés au début de l''année sont ' || (array['en bonne voie', 'globalement tenus avec un point de vigilance sur les délais', 'à surveiller, un plan d''action est convenu'])[v + 1]
      || '. Le travail de ' || p_prenom || ' sur ' || act || ' est ' || (array['régulier', 'de qualité', 'à consolider'])[v + 1] || '.'
    when 'mi_evalue' then 'Je confirme ce point d''étape : mon avancement sur ' || act || ' correspond à ce que nous avions prévu, et je signale ma charge de travail en fin d''année.'
    else null end;
end $$;

create or replace function public.ent_charger_demo_mi_annee_parcours() returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  rh constant integer := 1091; nom_rh constant text := 'Isabelle LEFEVRE'; sys constant text := 'Pré-chargement (système)';
  camp uuid; p record; ev integer; eid uuid; ts timestamptz; fam text; n_mi integer := 0; n_par integer := 0; n_pot integer := 0; profil integer; nom_ev text;
begin
  -- ===== mi-année 2026 : tous les éligibles =====
  select id into camp from public.campagnes_entretien where type_campagne = 'mi_annee' and nom = 'Entretiens de mi-année 2026';
  if camp is not null then
    update public.campagnes_entretien set population_type = 'tous', population_valeur = null where id = camp and population_type <> 'tous';
    for p in select c.id_collaborateur as id, c.prenom, c.intitule_poste, c.code_service, c.id_manager from public.collaborateurs c
              where public.est_actif(c.date_embauche, c.date_fin_contrat) and c.type_contrat not in ('Freelance', 'Stage') and c.date_embauche < date '2026-07-01'
              order by c.id_collaborateur loop
      if exists (select 1 from public.entretiens where campagne_id = camp and id_evalue = p.id) then continue; end if;
      ev := coalesce(p.id_manager, rh);
      if ev = p.id or not exists (select 1 from public.collaborateurs m where m.id_collaborateur = ev and m.profil_acces in ('MANAGER', 'RH_ADMIN')) then ev := rh; end if;
      if ev = p.id then continue; end if;
      fam := case when p.code_service in ('RH','IT','COMPTA','VENTES','LOG','MKT','JUR','DIR','ACHAT') then p.code_service else 'GENERIQUE' end;
      ts := ('2026-10-' || lpad((6 + (p.id % 12))::text, 2, '0') || ' 10:00:00+02')::timestamptz;
      select prenom || ' ' || nom into nom_ev from public.collaborateurs where id_collaborateur = ev;
      insert into public.entretiens (campagne_id, id_evalue, id_evaluateur, cree_le) values (camp, p.id, ev, '2026-10-05 09:00+02') returning id into eid;
      update public.entretiens set statut = 'en_cours', modifie_le = ts,
             bilan_evaluateur = case when p.id % 4 <> 1 then public.ent_demo_texte_parcours('mi_evaluateur', p.prenom, p.intitule_poste, fam, 0, p.id) end
       where id = eid;
      if p.id % 2 = 0 then
        update public.entretiens set statut = 'soumis', soumis_le = ts + interval '3 days', modifie_le = ts where id = eid;
        update public.entretiens set vu_le = ts + interval '4 days', bilan_evalue = public.ent_demo_texte_parcours('mi_evalue', p.prenom, p.intitule_poste, fam, 0, p.id),
               commentaire_evalue = 'Merci pour cet échange, je suis d''accord avec ce point d''étape.', accord_evalue = 'accord' where id = eid;
        update public.entretiens set statut = 'signe', finalise_le = ts + interval '5 days' where id = eid;
      end if;
      n_mi := n_mi + 1;
    end loop;
  end if;

  -- ===== parcours professionnel 2026 : personnes dues =====
  select id into camp from public.campagnes_entretien where type_campagne = 'parcours' and nom = 'Entretien de parcours professionnel 2026';
  if camp is null then
    insert into public.campagnes_entretien (nom, type_campagne, date_debut, date_cloture, population_type, population_valeur, statut, lancee_le, lancee_par, cree_le, cree_par)
    values ('Entretien de parcours professionnel 2026', 'parcours', date '2026-09-07', date '2026-12-18', 'tous', null, 'lancee', '2026-09-07 09:00+02', rh, '2026-09-01 09:00+02', rh)
    returning id into camp;
    insert into public.journal_entretiens (cree_le, evenement, auteur_id, auteur_libelle, campagne_id, ancienne_valeur, nouvelle_valeur)
    values ('2026-09-07 09:00+02', 'campagne_lancee', rh, sys, camp, null, '0');
  end if;
  insert into public.campagne_modeles (campagne_id, famille, modele_id)
  select camp, m.famille, m.id from public.modeles_formulaire m where m.type_campagne = 'parcours' and m.actif on conflict do nothing;
  for p in select c.id_collaborateur as id, c.prenom, c.intitule_poste, c.code_service, c.id_manager, c.date_embauche from public.collaborateurs c
            where public.est_actif(c.date_embauche, c.date_fin_contrat) and c.type_contrat not in ('Freelance', 'Stage') and c.date_embauche <= date '2026-03-14'
            order by c.id_collaborateur loop
    if exists (select 1 from public.entretiens where campagne_id = camp and id_evalue = p.id) then continue; end if;
    ev := coalesce(p.id_manager, rh);
    if ev = p.id or not exists (select 1 from public.collaborateurs m where m.id_collaborateur = ev and m.profil_acces in ('MANAGER', 'RH_ADMIN')) then ev := rh; end if;
    if ev = p.id then continue; end if;
    fam := case when p.code_service in ('RH','IT','COMPTA','VENTES','LOG','MKT','JUR','DIR','ACHAT') then p.code_service else 'GENERIQUE' end;
    profil := p.id % 4;                                           -- 0 : signé, 1 : en cours, 2 et 3 : à faire
    ts := ('2026-10-' || lpad((12 + (p.id % 14))::text, 2, '0') || ' 14:00:00+02')::timestamptz;
    insert into public.entretiens (campagne_id, id_evalue, id_evaluateur, cree_le) values (camp, p.id, ev, '2026-09-07 09:00+02') returning id into eid;
    if profil in (0, 1) then
      update public.entretiens set statut = 'en_cours', modifie_le = ts,
             bilan_evaluateur = public.ent_demo_texte_parcours('bilan_evaluateur', p.prenom, p.intitule_poste, fam, (date '2026-12-15' - p.date_embauche) / 365, p.id),
             actions_formation = public.ent_demo_formation(fam) where id = eid;
    end if;
    if profil = 0 then
      update public.entretiens set statut = 'soumis', soumis_le = ts + interval '2 days', modifie_le = ts where id = eid;
      update public.entretiens set vu_le = ts + interval '3 days', bilan_evalue = public.ent_demo_texte_parcours('bilan_evalue', p.prenom, p.intitule_poste, fam, 0, p.id),
             souhait_mobilite = public.ent_demo_texte_parcours('mobilite', p.prenom, p.intitule_poste, fam, 0, p.id),
             souhait_formation = public.ent_demo_texte_parcours('formation', p.prenom, p.intitule_poste, fam, 0, p.id),
             souhait_evolution = public.ent_demo_texte_parcours('evolution', p.prenom, p.intitule_poste, fam, 0, p.id),
             commentaire_evalue = 'Merci pour cet échange sur mon parcours.', accord_evalue = 'accord' where id = eid;
      update public.entretiens set statut = 'signe', finalise_le = ts + interval '4 days' where id = eid;
    end if;
    n_par := n_par + 1;
  end loop;

  -- ===== potentiels manquants : cohérents avec la dernière évaluation signée =====
  with l as (
    select distinct on (e.id_evalue) e.id_evalue as id, e.evaluation_globale as ev, c.date_embauche
      from public.entretiens e join public.campagnes_entretien ca on ca.id = e.campagne_id join public.collaborateurs c on c.id_collaborateur = e.id_evalue
     where e.statut = 'signe' and e.evaluation_globale is not null and ca.type_campagne = 'annuel'
     order by e.id_evalue, ca.date_debut desc
  ), ins as (
    insert into public.potentiels (id_collaborateur, valeur, saisi_par, saisi_par_libelle, saisi_le)
    select l.id, case when l.ev >= 5 then 3 when l.ev = 4 then (case when l.id % 2 = 0 then 3 else 2 end) when l.ev = 3 then (case when l.id % 3 = 0 then 1 else 2 end) else 1 end,
           rh, nom_rh, '2026-04-15 10:00+02'
      from l where not exists (select 1 from public.potentiels x where x.id_collaborateur = l.id) on conflict (id_collaborateur) do nothing returning id_collaborateur, valeur
  )
  insert into public.journal_entretiens (cree_le, evenement, auteur_id, auteur_libelle, ancienne_valeur, nouvelle_valeur, detail)
  select '2026-04-15 10:00+02', 'potentiel_saisi', rh, nom_rh, null, valeur::text, 'collaborateur ' || id_collaborateur from ins;
  get diagnostics n_pot = row_count;
  return jsonb_build_object('ok', true, 'mi_annee', n_mi, 'parcours', n_par, 'potentiels', n_pot);
end $$;
revoke all on function public.ent_demo_texte_parcours(text, text, text, text, integer, integer) from public, anon, authenticated;
revoke all on function public.ent_charger_demo_mi_annee_parcours() from public, anon, authenticated;
grant execute on function public.ent_charger_demo_mi_annee_parcours() to service_role;
