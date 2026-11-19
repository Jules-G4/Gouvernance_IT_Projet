-- Corrections de recette module C (ANO-C1) : un RH_ADMIN ne lit jamais, en lecture directe,
-- l'évaluation qui le concerne avant « Soumis » (RG-ENT-06, C2).

drop policy if exists entretiens_lecture_rh on public.entretiens;
create policy entretiens_lecture_rh on public.entretiens for select to authenticated
  using (public.est_rh_admin_actif() and id_evalue <> public.moi_actif());

drop policy if exists competences_lecture_rh on public.entretien_competences;
create policy competences_lecture_rh on public.entretien_competences for select to authenticated
  using (public.est_rh_admin_actif()
         and exists (select 1 from public.entretiens e where e.id = entretien_id and e.id_evalue <> public.moi_actif()));

drop policy if exists objectifs_lecture_rh on public.entretien_objectifs;
create policy objectifs_lecture_rh on public.entretien_objectifs for select to authenticated
  using (public.est_rh_admin_actif()
         and exists (select 1 from public.entretiens e where e.id = entretien_id and e.id_evalue <> public.moi_actif()));
