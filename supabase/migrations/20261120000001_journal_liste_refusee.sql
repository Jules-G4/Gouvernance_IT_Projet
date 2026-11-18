-- =============================================================================
-- Journal d'accès : événement distinct pour la liste des collaborateurs refusée (ANO-007).
-- Jusqu'ici le refus de la liste était noté « recherche_refusee » ; on le distingue pour la recette et l'audit.
-- La liste fermée d'événements reste fermée (aucun texte libre n'entre dans ce journal, P-10).
-- Nouvelle migration : aucune migration déjà appliquée n'est modifiée.
-- =============================================================================
alter table public.journal_acces drop constraint journal_acces_evenement_check;
alter table public.journal_acces add constraint journal_acces_evenement_check check (evenement in (
  'limite_recherche','recherche_refusee','liste_refusee','fiche_refusee',
  'vue_rh','vue_refusee','vue_changee','revelation','revelation_refusee'));
