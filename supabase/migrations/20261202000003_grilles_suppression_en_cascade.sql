-- D-190 : correction. La purge à 2 ans et l'effacement à la demande (car_supprimer) suppriment les entretiens d'une candidature ; la grille d'entretien
-- (migration 021) y était liée sans cascade : la suppression aurait échoué pour toute candidature ayant une grille. La grille disparaît désormais avec son entretien.
alter table public.grilles_entretien drop constraint if exists grilles_entretien_entretien_id_fkey;
alter table public.grilles_entretien add constraint grilles_entretien_entretien_id_fkey
  foreign key (entretien_id) references public.entretiens_recrutement(id) on delete cascade;
