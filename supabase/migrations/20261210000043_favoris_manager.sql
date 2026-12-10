-- D-381 : favoris du manager sur les candidatures de ses offres (signal « très intéressé » pour le RH). À appliquer par Elsa AVANT la release de la fonctionnalité.
create table if not exists public.candidature_favoris (
  candidature_id uuid not null references public.candidatures(id) on delete cascade,
  manager_id     integer not null,
  cree_le        timestamptz not null default now(),
  primary key (candidature_id, manager_id)
);
alter table public.candidature_favoris enable row level security;
-- aucun accès direct : lecture et écriture par le serveur (service role) après contrôle des droits
revoke all on public.candidature_favoris from anon, authenticated;
create index if not exists candidature_favoris_candidature_idx on public.candidature_favoris (candidature_id);
