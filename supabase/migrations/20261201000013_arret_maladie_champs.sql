-- =============================================================================
-- D-150, D-151 (retours de recette GTA du 01/12/2026, RG-GTA-165) : trois champs de l'arrêt maladie.
-- Prolongation (oui / non), date d'effet, sortie autorisée (oui / non). Donnée de SANTÉ : lisible de la personne et du RH seulement.
--  * Le manager ne lit jamais cette table (aucune politique, PA-06) ; le code applicatif n'envoie jamais ces colonnes dans une vue d'équipe.
--  * Seule une demande de type Maladie peut les renseigner (contrainte) ; les demandes existantes restent à null (aucune reprise de données).
-- Idempotente : peut être rejouée sans effet de bord.
-- =============================================================================
alter table public.demandes_absence add column if not exists arret_prolongation boolean;
alter table public.demandes_absence add column if not exists arret_date_effet date;
alter table public.demandes_absence add column if not exists arret_sortie_autorisee boolean;

alter table public.demandes_absence drop constraint if exists demandes_absence_arret_maladie_check;
alter table public.demandes_absence add constraint demandes_absence_arret_maladie_check check (
  type_absence = 'Maladie'
  or (arret_prolongation is null and arret_date_effet is null and arret_sortie_autorisee is null));
