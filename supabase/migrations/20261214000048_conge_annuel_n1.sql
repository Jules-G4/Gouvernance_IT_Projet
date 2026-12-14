-- =============================================================================
-- RG-GTA-184 (retour de Marie-Lou du 14/12/2026) : type « Congé annuel N+1 (anticipé) ».
-- Demande spéciale quand le solde de CP est insuffisant : aucun solde touché, refusable (le valideur apprécie).
-- Idempotente. Ne supprime aucune donnée.
-- =============================================================================
alter table public.types_absence drop constraint if exists types_absence_code_check;
alter table public.types_absence add constraint types_absence_code_check check (code in (
  'CP','RTT','Maladie','ANR','Autre',
  'ACCIDENT_TRAVAIL','NAISSANCE_ADOPTION','PATERNITE','EVENEMENT_FAMILIAL','PROCHE_AIDANT',
  'DEUIL_ENFANT','JOURNEE_ECOLE','REVISION','RESERVE','HEURES_SYNDICALES','TELETRAVAIL',
  'CONGE_PATHOLOGIQUE','MECENAT','ASSOCIATION','CONGE_EXCEPTIONNEL','INSTANCES_REPRESENTATIVES','DELEGATION',
  'CONGE_N1'));
insert into public.types_absence (code, libelle, solde_deduit, refusable) values
  ('CONGE_N1', 'Congé annuel N+1 (anticipé)', null, true)
on conflict (code) do nothing;
