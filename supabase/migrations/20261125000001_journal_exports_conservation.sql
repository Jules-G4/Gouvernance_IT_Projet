-- =============================================================================
-- Journal des exports : conservation de 12 mois, puis purge (avis RGPD N-03, D-106, RG-EXP-10)
-- Fichier IDEMPOTENT : peut être rejoué sans erreur et sans rien changer aux données.
--
--  * Le journal reste NON MODIFIABLE (aucune mise à jour) et ne peut être SUPPRIMÉ qu'une fois : ligne de plus de 12 mois,
--    et seulement par la fonction de purge ci-dessous (qui lève un drapeau valable le temps de sa transaction).
--  * La purge n'est appelable que par le serveur (service_role) ; ni anon ni un utilisateur connecté ne peuvent l'exécuter.
--  * Aucune donnée personnelle n'est ajoutée : le journal ne contient déjà ni nom ni valeur (RG-GTA-109).
-- =============================================================================
create or replace function public.journal_exports_proteger() returns trigger
language plpgsql as $$
begin
  if tg_op = 'DELETE'
     and coalesce(current_setting('app.purge_journal_exports', true), '') = 'on'
     and old.cree_le < now() - interval '12 months' then
    return old;
  end if;
  raise exception 'Historique non modifiable (%).', tg_table_name;
end $$;

drop trigger if exists journal_exports_immuable on public.journal_exports;
create trigger journal_exports_immuable before update or delete on public.journal_exports
  for each row execute function public.journal_exports_proteger();

create or replace function public.purger_journal_exports() returns integer
language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  perform set_config('app.purge_journal_exports', 'on', true);
  delete from public.journal_exports where cree_le < now() - interval '12 months';
  get diagnostics n = row_count;
  perform set_config('app.purge_journal_exports', 'off', true);
  return n;
end $$;
revoke all on function public.purger_journal_exports() from public, anon, authenticated;
grant execute on function public.purger_journal_exports() to service_role;
