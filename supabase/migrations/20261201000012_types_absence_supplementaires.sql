-- =============================================================================
-- D-150 (retours de recette GTA du 01/12/2026, RG-GTA-163) : dix types d'absence supplémentaires, sans déduction de solde.
-- Même circuit que les types existants (valideur unique, RG-GTA-72) ; aucune durée maximale contrôlée (simplification).
-- Idempotente : peut être rejouée sans effet de bord.
-- =============================================================================
alter table public.types_absence drop constraint if exists types_absence_code_check;
alter table public.types_absence add constraint types_absence_code_check check (code in (
  'CP','RTT','Maladie','ANR','Autre',
  'ACCIDENT_TRAVAIL','NAISSANCE_ADOPTION','PATERNITE','EVENEMENT_FAMILIAL','PROCHE_AIDANT',
  'DEUIL_ENFANT','JOURNEE_ECOLE','REVISION','RESERVE','HEURES_SYNDICALES'));

insert into public.types_absence (code, libelle, solde_deduit, refusable) values
  ('ACCIDENT_TRAVAIL',   'Accident du travail ou de trajet',              null, true),
  ('NAISSANCE_ADOPTION', 'Congé naissance ou adoption',                   null, true),
  ('PATERNITE',          'Congé paternité',                               null, true),
  ('EVENEMENT_FAMILIAL', 'Congé pour événement familial',                 null, true),
  ('PROCHE_AIDANT',      'Congé de proche aidant',                        null, true),
  ('DEUIL_ENFANT',       'Deuil d''un enfant',                            null, true),
  ('JOURNEE_ECOLE',      'Journée école (alternant)',                     null, true),
  ('REVISION',           'Congé révision (alternant)',                    null, true),
  ('RESERVE',            'Réserve militaire, police ou sapeur-pompier',   null, true),
  ('HEURES_SYNDICALES',  'Heures syndicales',                             null, true)
on conflict (code) do nothing;
