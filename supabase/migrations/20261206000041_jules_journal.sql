-- =============================================================================
-- D-343 (Jules agentique, récaps « Beaucoup de demandes sur… », cadrage D-340 section 0 ter) : journal de Jules en base.
-- Une ligne par question : CODE de la question (liste fermée), rôle, vue, résultat, date. JAMAIS le texte tapé, un nom ni la réponse (D-084).
-- Récap pour la RH : comptes agrégés sur N jours, un code n'apparaît qu'à 5 occurrences ou plus (seuil d'anonymat). Conservation 12 mois.
-- Lecture et écriture par le serveur seulement (clé de service) : RLS active, aucun droit anon / authenticated.
-- =============================================================================
create table if not exists public.jules_journal (
  id       bigint      generated always as identity primary key,
  code     text        not null check (char_length(code) between 1 and 40),
  role     text        not null check (role in ('RH_ADMIN', 'MANAGER', 'COLLABORATEUR')),
  vue      text        not null check (vue in ('rh', 'manager', 'collaborateur')),
  resultat text        not null check (resultat in ('ok', 'refuse', 'inconnue', 'limite')),
  le       timestamptz not null default now()
);
create index if not exists jules_journal_le on public.jules_journal (le);
alter table public.jules_journal enable row level security;
revoke all on public.jules_journal from anon, authenticated;

create or replace function public.jules_noter(p_code text, p_role text, p_vue text, p_resultat text)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into public.jules_journal (code, role, vue, resultat) values (p_code, p_role, p_vue, p_resultat);
  if random() < 0.01 then delete from public.jules_journal where le < now() - interval '12 months'; end if;
end $$;
revoke all on function public.jules_noter(text, text, text, text) from public, anon, authenticated;
grant execute on function public.jules_noter(text, text, text, text) to service_role;

-- Récap : codes posés au moins 5 fois sur les p_jours derniers jours (1 à 90), les 10 plus fréquents.
create or replace function public.jules_recap(p_jours integer)
returns table (code text, nb bigint) language sql security definer set search_path = public as $$
  select j.code, count(*) as nb from public.jules_journal j
   where j.le >= now() - make_interval(days => least(greatest(coalesce(p_jours, 7), 1), 90))
   group by j.code having count(*) >= 5 order by nb desc, j.code limit 10
$$;
revoke all on function public.jules_recap(integer) from public, anon, authenticated;
grant execute on function public.jules_recap(integer) to service_role;
