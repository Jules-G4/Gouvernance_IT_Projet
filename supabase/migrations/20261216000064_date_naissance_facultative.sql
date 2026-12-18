-- D-569 : la date de naissance devient facultative à la création du collaborateur
-- (le salarié la renseigne dans son parcours d'arrivée). Idempotent, non destructif.
alter table public.collaborateurs alter column date_naissance drop not null;
