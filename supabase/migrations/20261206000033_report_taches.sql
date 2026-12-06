-- =============================================================================
-- D-311 (idée 24 du plan validé) : « Reporter à demain » une tâche de l'accueil.
-- RG-GTA-150 (suite) : en plus du masque « C'est fait » (jusqu'à du nouveau), un masque peut porter une date : la tâche reste
-- cachée jusqu'à cette date (jour de Paris) puis réapparaît, même si son nombre n'a pas bougé. Colonne facultative, non destructive.
-- Lecture tolérante côté application : sans cette migration, « C'est fait » continue de fonctionner et « Reporter » est refusé proprement.
-- =============================================================================
alter table public.taches_masquees add column if not exists jusqu_au date;
