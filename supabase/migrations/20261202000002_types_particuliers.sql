-- =============================================================================
-- D-184 (02/12/2026, RG-GTA-179 et 180) : SIX types « situations particulières », sans solde, sans règle de calcul.
--  * Congé pathologique avant maternité : circuit RH comme la Maladie (jamais refusé, refusable = false) ;
--  * Mécénat de compétences, association, don du sang ou autre congé exceptionnel, réunion des instances représentatives, délégation : refusables (motif obligatoire).
--  * Congé paternité supplémentaire → PATERNITE ; délai de route naissance → NAISSANCE_ADOPTION ; crédit d'heures, bon de délégation, fonction syndicale → DELEGATION.
-- Idempotente : peut être rejouée sans effet de bord.
-- =============================================================================
alter table public.types_absence drop constraint if exists types_absence_code_check;
alter table public.types_absence add constraint types_absence_code_check check (code in (
  'CP','RTT','Maladie','ANR','Autre',
  'ACCIDENT_TRAVAIL','NAISSANCE_ADOPTION','PATERNITE','EVENEMENT_FAMILIAL','PROCHE_AIDANT',
  'DEUIL_ENFANT','JOURNEE_ECOLE','REVISION','RESERVE','HEURES_SYNDICALES','TELETRAVAIL',
  'CONGE_PATHOLOGIQUE','MECENAT','ASSOCIATION','CONGE_EXCEPTIONNEL','INSTANCES_REPRESENTATIVES','DELEGATION'));
insert into public.types_absence (code, libelle, solde_deduit, refusable) values
  ('CONGE_PATHOLOGIQUE', 'Congé pathologique avant maternité', null, false),
  ('MECENAT', 'Mécénat de compétences', null, true),
  ('ASSOCIATION', 'Congé pour association', null, true),
  ('CONGE_EXCEPTIONNEL', 'Don du sang ou autre congé exceptionnel', null, true),
  ('INSTANCES_REPRESENTATIVES', 'Réunion des instances représentatives', null, true),
  ('DELEGATION', 'Délégation (crédit d''heures, bon de délégation, fonction syndicale)', null, true)
on conflict (code) do nothing;
