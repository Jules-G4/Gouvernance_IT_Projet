-- =============================================================================
-- Export Excel des tableaux (RG-GTA-104 à 109) : journal des exports et limite de débit par tranche de 10 minutes
-- Droits : docs/rgpd/rectifications-d053.md (§5, EXP-01 à 06, CT-EXP) ; D-049, D-054 (QD-21, QD-22), D-062
--
--  * Journal des exports : qui, quand, vue, tableau, colonnes, nombre de lignes, filtres PAR CODE (jamais un texte de
--    recherche), résultat et motif du refus. JAMAIS le contenu du fichier, un nom de personne, un salaire (RG-GTA-109).
--  * Non modifiable, lisible par les seuls RH_ADMIN actifs, aucune écriture directe (RLS dès la création).
--  * Limite : 5 exports par tranche de 10 minutes et par compte (QD-21), compteur atomique côté base.
-- =============================================================================
create table public.journal_exports (
  id          bigint generated always as identity primary key,
  cree_le     timestamptz not null default now(),
  auteur_id   integer not null,
  profil      text not null check (profil in ('RH_ADMIN','MANAGER','COLLABORATEUR')),
  vue         text not null check (vue in ('rh','manager','collaborateur','inconnue')),
  tableau     text not null check (char_length(tableau) <= 40),
  colonnes    text[] not null default '{}',
  nb_lignes   integer check (nb_lignes is null or nb_lignes >= 0),
  format      text not null default 'xlsx' check (format = 'xlsx'),
  filtres     jsonb,
  resultat    text not null check (resultat in ('reussi','refuse')),
  motif       text check (motif is null or char_length(motif) <= 60)
);
create index journal_exports_cree_le_idx on public.journal_exports (cree_le);
create trigger journal_exports_immuable before update or delete on public.journal_exports
  for each row execute function public.interdire_modification();
alter table public.journal_exports enable row level security;
create policy journal_exports_lecture_rh on public.journal_exports
  for select to authenticated using (public.est_rh_admin_actif());
revoke all on public.journal_exports from anon;
revoke insert, update, delete on public.journal_exports from authenticated;

-- Compteur par tranche de durée libre (600 s = 10 minutes) : même principe que consommer_debit
create or replace function public.consommer_debit_tranche(p_cle text, p_max integer, p_secondes integer)
returns boolean
language plpgsql security definer set search_path = public as $$
declare
  v_tranche timestamptz := to_timestamp(floor(extract(epoch from now()) / p_secondes) * p_secondes);
  v_compteur integer;
begin
  if p_secondes < 60 or p_secondes > 3600 then raise exception 'tranche invalide'; end if;
  insert into public.limites_debit (cle, fenetre, compteur) values (p_cle, v_tranche, 1)
  on conflict (cle, fenetre) do update set compteur = public.limites_debit.compteur + 1
  returning compteur into v_compteur;
  return v_compteur <= p_max;
end $$;
revoke all on function public.consommer_debit_tranche(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consommer_debit_tranche(text, integer, integer) to service_role;
