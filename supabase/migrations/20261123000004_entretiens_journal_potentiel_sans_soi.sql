-- Correction de recette module C (ANO-C2) : un RH_ADMIN ne lit pas son propre potentiel dans le journal (C2).

drop policy if exists journal_entretiens_lecture_rh on public.journal_entretiens;
create policy journal_entretiens_lecture_rh on public.journal_entretiens for select to authenticated
  using (public.est_rh_admin_actif()
         and not (evenement = 'potentiel_saisi' and detail = 'collaborateur ' || public.moi_actif()::text));
