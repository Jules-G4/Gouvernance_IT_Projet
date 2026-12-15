-- Postes de référence ajoutés par la RH (en plus des intitulés des collaborateurs actifs et des offres existantes).
-- Lecture et écriture par le service serveur seulement, après contrôle du rôle RH_ADMIN : aucun accès direct (RLS sans politique).
create table if not exists public.postes_reference (
  id uuid primary key default gen_random_uuid(),
  intitule text not null check (char_length(btrim(intitule)) between 2 and 120),
  cree_par integer references public.collaborateurs(id_collaborateur),
  cree_le timestamptz not null default now()
);
create unique index if not exists postes_reference_intitule_uniq on public.postes_reference (lower(btrim(intitule)));
alter table public.postes_reference enable row level security;
revoke all on public.postes_reference from anon, authenticated;
