-- =============================================================================
-- Module C : textes COHÉRENTS pour l'historique fictif des entretiens signés (demande d'Éloïse SCHMIT, 15/12/2026 : « des données clean, cohérentes avec la personne
-- et le poste »). Remplace les textes de démonstration « Bilan fictif… » et « Commentaire fictif. » par des phrases qui reprennent le poste, le service, la note
-- de la compétence, le niveau de l'évaluation globale et le statut de chaque objectif. Phrases neutres (aucun accord masculin ou féminin), aucune donnée sensible.
-- Idempotente (ne touche que les textes contenant encore « fictif », quel que soit le statut de l'entretien). Données fictives, à purger après la soutenance.
-- =============================================================================
create or replace function public.ent_demo_activite(p_famille text) returns text language sql immutable as $$
  select case p_famille
    when 'RH' then 'le suivi des recrutements et des dossiers du personnel'
    when 'IT' then 'le traitement des incidents et l''évolution des outils internes'
    when 'COMPTA' then 'les clôtures mensuelles et la fiabilité des écritures'
    when 'VENTES' then 'le suivi du portefeuille clients et des offres commerciales'
    when 'LOG' then 'l''organisation des flux et le respect des délais de livraison'
    when 'MKT' then 'les campagnes de communication et l''animation des canaux'
    when 'JUR' then 'les avis juridiques et le suivi des contrats'
    when 'DIR' then 'le pilotage des équipes et la coordination des projets'
    when 'ACHAT' then 'la relation avec les fournisseurs et la négociation des contrats'
    else 'les missions du service' end $$;

create or replace function public.ent_demo_formation(p_famille text) returns text language sql immutable as $$
  select case p_famille
    when 'RH' then 'Formation au droit social (2 jours) et à la conduite d''entretiens (1 jour).'
    when 'IT' then 'Certification sur les outils d''exploitation (3 jours) et sensibilisation à la sécurité (1 jour).'
    when 'COMPTA' then 'Mise à jour sur la réglementation comptable et fiscale (2 jours).'
    when 'VENTES' then 'Techniques de négociation commerciale (2 jours) et prise en main du CRM (1 jour).'
    when 'LOG' then 'Optimisation des flux et gestion des stocks (2 jours).'
    when 'MKT' then 'Pilotage de campagnes et analyse des indicateurs web (2 jours).'
    when 'JUR' then 'Actualités du droit des contrats (1 jour) et conformité RGPD (1 jour).'
    when 'DIR' then 'Management d''équipe et conduite du changement (3 jours).'
    when 'ACHAT' then 'Négociation fournisseurs (2 jours) et achats responsables (1 jour).'
    else 'Formation métier à définir avec le manager (2 jours).' end $$;

-- Texte d'un champ d'entretien ; p_nature : bilan_evaluateur, bilan_evalue, competence, commentaire_evalue, suivi, historique
create or replace function public.ent_demo_texte(p_nature text, p_graine integer, p_annee integer, p_famille text, p_poste text, p_prenom text, p_note integer, p_detail text)
returns text language plpgsql immutable as $$
declare act text := public.ent_demo_activite(p_famille); v integer := abs(p_graine) % 3; n integer := least(5, greatest(1, coalesce(p_note, 3)));
        suite text; adj text;
begin
  adj := case when n >= 5 then 'une référence pour l''équipe' when n = 4 then 'régulier et fiable' when n = 3 then 'correct, à fiabiliser sur les périodes chargées' else 'irrégulier' end;
  if p_nature = 'bilan_evaluateur' then
    suite := case when n >= 4 then 'Pour ' || (p_annee + 1) || ', je lui propose d''élargir ses responsabilités (projet transverse, appui ponctuel à un collègue).'
                  when n = 3 then 'Pour ' || (p_annee + 1) || ', l''enjeu est de consolider les acquis et de gagner en autonomie.'
                  else 'Pour ' || (p_annee + 1) || ', nous convenons d''un point d''étape chaque trimestre et d''un accompagnement ciblé.' end;
    return (case n when 5 then p_prenom || ' a réalisé une année remarquable au poste de ' || p_poste || ' : les résultats dépassent nettement ce qui était attendu.'
                   when 4 then p_prenom || ' a tenu son poste de ' || p_poste || ' de façon très solide, avec des résultats au-dessus des attentes.'
                   when 3 then p_prenom || ' a rempli son rôle de ' || p_poste || ' conformément aux attentes de l''année.'
                   when 2 then 'L''année de ' || p_prenom || ' au poste de ' || p_poste || ' est contrastée : certains résultats restent en deçà des attentes.'
                   else 'L''année de ' || p_prenom || ' au poste de ' || p_poste || ' a été difficile et les résultats attendus ne sont pas atteints.' end)
      || ' Son travail sur ' || act || ' est ' || adj || '. ' || suite;
  elsif p_nature = 'bilan_evalue' then
    return case when n >= 4 then 'J''ai consacré l''essentiel de mon temps à ' || act || '. Je retiens de bons résultats et des retours positifs de mes interlocuteurs ; j''aimerais prendre plus de responsabilités l''an prochain.'
                when n = 3 then 'J''ai consacré l''essentiel de mon temps à ' || act || '. Les objectifs sont globalement tenus ; des périodes de forte charge ont parfois ralenti certains sujets.'
                else 'J''ai consacré une grande partie de mon temps à ' || act || '. Plusieurs objectifs ont pris du retard (charge, priorités qui ont changé) ; je souhaite un accompagnement pour les rattraper.' end;
  elsif p_nature = 'competence' then
    return case n when 5 then 'Maîtrise très solide de « ' || p_detail || ' » : une référence pour les collègues.'
                  when 4 then 'Bonne maîtrise de « ' || p_detail || ' », appliquée de façon autonome au quotidien.'
                  when 3 then '« ' || p_detail || ' » est acquise ; à consolider sur les situations les plus complexes.'
                  when 2 then '« ' || p_detail || ' » reste fragile : un accompagnement est prévu cette année.'
                  else '« ' || p_detail || ' » est à construire : une formation est à planifier en priorité.' end;
  elsif p_nature = 'commentaire_evalue' then
    return case when n >= 4 then (array['Merci pour cet échange. Je suis d''accord avec l''évaluation et je retiens les pistes d''évolution pour ' || (p_annee + 1) || '.',
                                         'Échange constructif. Je partage le bilan et je note avec intérêt les responsabilités proposées pour ' || (p_annee + 1) || '.',
                                         'Je suis d''accord avec le bilan, merci pour la reconnaissance du travail de l''année.'])[v + 1]
                when n = 3 then 'Merci pour cet échange. Je suis d''accord avec l''évaluation et je retiens les axes de consolidation fixés pour ' || (p_annee + 1) || '.'
                else 'Merci pour cet échange franc. Je prends note des points à améliorer et j''attends l''accompagnement prévu.' end;
  elsif p_nature = 'suivi' then
    return case p_detail when 'atteint' then 'Objectif atteint à la date prévue.'
                         when 'en_cours' then 'En cours : avancement conforme au plan, point prévu avant l''échéance.'
                         when 'non_atteint' then 'Non atteint à l''échéance : retard lié à la charge de travail, repris dans l''objectif suivant.'
                         else null end;
  else  -- historique des mises à jour
    return case p_detail when 'atteint' then 'Point trimestriel : objectif atteint.'
                         when 'en_cours' then 'Point trimestriel : avancement conforme au plan.'
                         else 'Point trimestriel : objectif en retard, plan de rattrapage convenu.' end;
  end if;
end $$;

create or replace function public.ent_demo_reecrire_textes() returns jsonb language plpgsql security definer set search_path = public as $$
declare e record; r record; n integer := 0; fam text;
begin
  -- les protections « entretien signé » et « historique immuable » sont levées le temps de la réécriture, puis rétablies (jeu fictif seulement)
  alter table public.entretiens disable trigger entretiens_proteges;
  alter table public.entretien_competences disable trigger entretien_competences_protegees;
  alter table public.historique_objectifs disable trigger historique_objectifs_immuable;
  for e in select en.id, en.id_evalue, en.evaluation_globale, extract(year from ca.date_debut)::integer as annee, c.prenom, c.intitule_poste, c.code_service
             from public.entretiens en join public.campagnes_entretien ca on ca.id = en.campagne_id join public.collaborateurs c on c.id_collaborateur = en.id_evalue
            where en.bilan_evaluateur like '%fictif%' or en.bilan_evalue like '%fictif%' or en.commentaire_evalue like '%fictif%'
               or exists (select 1 from public.entretien_competences k where k.entretien_id = en.id and k.commentaire like '%fictif%') loop
    fam := case when e.code_service in ('RH','IT','COMPTA','VENTES','LOG','MKT','JUR','DIR','ACHAT') then e.code_service else 'GENERIQUE' end;
    update public.entretiens set
      bilan_evaluateur = case when bilan_evaluateur like '%fictif%' then public.ent_demo_texte('bilan_evaluateur', e.id_evalue + e.annee, e.annee, fam, e.intitule_poste, e.prenom, e.evaluation_globale, null) else bilan_evaluateur end,
      bilan_evalue = case when bilan_evalue like '%fictif%' then public.ent_demo_texte('bilan_evalue', e.id_evalue + e.annee, e.annee, fam, e.intitule_poste, e.prenom, e.evaluation_globale, null) else bilan_evalue end,
      commentaire_evalue = case when commentaire_evalue like '%fictif%' then public.ent_demo_texte('commentaire_evalue', e.id_evalue + e.annee, e.annee, fam, e.intitule_poste, e.prenom, e.evaluation_globale, null) else commentaire_evalue end,
      actions_formation = coalesce(actions_formation, public.ent_demo_formation(fam))
     where id = e.id;
    for r in select rang, competence, note from public.entretien_competences where entretien_id = e.id loop
      update public.entretien_competences set commentaire = public.ent_demo_texte('competence', e.id_evalue + r.rang, e.annee, fam, e.intitule_poste, e.prenom, r.note, lower(r.competence))
       where entretien_id = e.id and rang = r.rang and commentaire like '%fictif%';
    end loop;
    update public.entretien_objectifs set commentaire_suivi = public.ent_demo_texte('suivi', e.id_evalue, e.annee, fam, e.intitule_poste, e.prenom, e.evaluation_globale, statut_suivi)
     where entretien_id = e.id and commentaire_suivi in ('Objectif atteint.', 'Objectif non atteint à l''échéance.', 'En cours.');
    update public.historique_objectifs h set commentaire = public.ent_demo_texte('historique', e.id_evalue, e.annee, fam, e.intitule_poste, e.prenom, e.evaluation_globale, h.nouveau_statut)
     where h.commentaire = 'Mise à jour fictive.' and h.objectif_id in (select id from public.entretien_objectifs where entretien_id = e.id);
    n := n + 1;
  end loop;
  alter table public.entretiens enable trigger entretiens_proteges;
  alter table public.entretien_competences enable trigger entretien_competences_protegees;
  alter table public.historique_objectifs enable trigger historique_objectifs_immuable;
  return jsonb_build_object('ok', true, 'entretiens', n);
end $$;
revoke all on function public.ent_demo_reecrire_textes() from public, anon, authenticated;
grant execute on function public.ent_demo_reecrire_textes() to service_role;
revoke all on function public.ent_demo_texte(text, integer, integer, text, text, text, integer, text) from public, anon, authenticated;
grant execute on function public.ent_demo_texte(text, integer, integer, text, text, text, integer, text) to service_role;
