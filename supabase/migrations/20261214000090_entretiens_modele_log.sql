-- =============================================================================
-- Module C : modèle Logistique, correction de l'objectif type « Accidents du travail » (relecture rh-metier du 14/12/2026, D-432)
-- Un objectif individuel sur le nombre d'accidents déclarés décourage la déclaration (C. trav., art. L4121-1) : remplacé par un indicateur positif.
-- Idempotente ; ne touche que le modèle de départ tant qu'il porte encore l'ancien objectif ET n'a servi à aucune campagne lancée.
-- =============================================================================
update public.modele_objectifs o
   set intitule = 'Situations dangereuses remontées et traitées',
       indicateur = 'Remontées traitées dans le délai / remontées reçues'
  from public.modeles_formulaire m
 where o.modele_id = m.id and m.nom = 'Modèle Logistique' and m.famille = 'LOG' and m.type_campagne = 'annuel'
   and o.intitule = 'Accidents du travail'
   and not exists (select 1 from public.campagne_modeles c where c.modele_id = m.id);
