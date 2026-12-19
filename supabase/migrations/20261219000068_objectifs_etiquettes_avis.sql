-- D-672 (spec UX 19/12) : objectifs par indicateur de People analytics, étiquettes libres des candidatures, avis indépendants par critère (étoiles).
-- Accès service_role uniquement (RLS fermée, aucune politique) : les droits sont contrôlés côté serveur. Fichier IDEMPOTENT, additif, NON destructif.
create table if not exists public.objectifs_indicateurs (
  code        text primary key check (code in ('recrutements', 'candidatures', 'delai', 'conversion')),
  sens        text not null check (sens in ('min', 'max')),
  valeur      numeric(10, 2) not null check (valeur >= 0),
  modifie_par integer,
  modifie_le  timestamptz not null default now()
);
alter table public.objectifs_indicateurs enable row level security;
revoke all on public.objectifs_indicateurs from public, anon, authenticated;

create table if not exists public.candidature_etiquettes (
  candidature_id uuid not null references public.candidatures(id) on delete cascade,
  etiquette      text not null check (char_length(etiquette) between 1 and 30),
  cree_par       integer,
  cree_le        timestamptz not null default now(),
  primary key (candidature_id, etiquette)
);
alter table public.candidature_etiquettes enable row level security;
revoke all on public.candidature_etiquettes from public, anon, authenticated;

create table if not exists public.avis_criteres (
  candidature_id uuid not null references public.candidatures(id) on delete cascade,
  evaluateur_id  integer not null,
  evaluateur_nom text not null,
  critere        text not null check (char_length(critere) between 1 and 60),
  etoiles        smallint not null check (etoiles between 1 and 5),
  cree_le        timestamptz not null default now(),
  primary key (candidature_id, evaluateur_id, critere)
);
create index if not exists avis_criteres_candidature_idx on public.avis_criteres (candidature_id);
alter table public.avis_criteres enable row level security;
revoke all on public.avis_criteres from public, anon, authenticated;
