-- Recrutement, lot M : filtres enregistrés par personne (liste des offres). Un seul filtre par défaut par personne et par module.
create table if not exists public.filtres_enregistres (
  id         uuid primary key default gen_random_uuid(),
  auteur_id  integer not null,
  module     text not null check (module in ('offres')),
  nom        text not null check (char_length(nom) between 1 and 60),
  criteres   jsonb not null check (jsonb_typeof(criteres) = 'object' and char_length(criteres::text) <= 500),
  par_defaut boolean not null default false,
  cree_le    timestamptz not null default now(),
  unique (auteur_id, module, nom)
);
create unique index if not exists filtres_enregistres_defaut_unique on public.filtres_enregistres (auteur_id, module) where par_defaut;
alter table public.filtres_enregistres enable row level security;
revoke all on public.filtres_enregistres from public, anon, authenticated;
grant select, insert, update, delete on public.filtres_enregistres to service_role;
