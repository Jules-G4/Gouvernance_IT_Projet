-- =============================================================================
-- ANO-FIL-02 (RG-FIL-17 point 2) : limite de débit sur 60 secondes GLISSANTES (et non à la minute civile).
-- Chaque appel écrit une ligne datée à la microseconde dans limites_debit (clé, instant) ; on compte les lignes des 60 dernières secondes.
-- Les autres limiteurs (consommer_debit, consommer_debit_tranche) ne changent pas. Idempotente (create or replace).
-- =============================================================================
create or replace function public.consommer_debit_glissant(p_cle text, p_max integer)
returns boolean
language plpgsql security definer set search_path = public as $$
declare
  v_instant timestamptz := clock_timestamp();
  v_compte integer;
begin
  delete from public.limites_debit where fenetre < v_instant - interval '10 minutes';
  insert into public.limites_debit (cle, fenetre, compteur) values (p_cle, v_instant, 1)
  on conflict (cle, fenetre) do update set compteur = public.limites_debit.compteur + 1;
  select coalesce(sum(compteur), 0) into v_compte from public.limites_debit
   where cle = p_cle and fenetre > v_instant - interval '60 seconds';
  return v_compte <= p_max;
end $$;
revoke all on function public.consommer_debit_glissant(text, integer) from public, anon, authenticated;
grant execute on function public.consommer_debit_glissant(text, integer) to service_role;
