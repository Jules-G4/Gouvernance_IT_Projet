-- D-662 (RG-REC-IA-01 à 14) : analyse de CV par LLM. Historique des analyses (modèle, version du prompt, hash du PDF, résultat, jetons, coût)
-- + réglage unique (activation, plafond mensuel). Accès service_role uniquement (RLS fermée, aucune politique). Fichier IDEMPOTENT, NON destructif.
create table if not exists public.cv_analyses (
  id             uuid primary key default gen_random_uuid(),
  candidature_id uuid        not null references public.candidatures(id) on delete cascade,
  statut         text        not null check (statut in ('en_attente', 'en_cours', 'terminee', 'echouee', 'pdf_non_textuel')),
  resultat       jsonb,
  message        text,
  modele         text,
  version_prompt text        not null,
  source_sha256  text,
  jetons_entree  integer     not null default 0,
  jetons_sortie  integer     not null default 0,
  cout_usd       numeric(10, 6) not null default 0,
  declenchee_par text,
  cree_le        timestamptz not null default now(),
  termine_le     timestamptz
);
create index if not exists cv_analyses_candidature_idx on public.cv_analyses (candidature_id, cree_le desc);
create index if not exists cv_analyses_mois_idx on public.cv_analyses (cree_le);
-- Une seule analyse « en cours » par candidature : un double clic ou un double déclenchement ne crée pas de doublon.
create unique index if not exists cv_analyses_une_en_cours on public.cv_analyses (candidature_id) where statut in ('en_attente', 'en_cours');
alter table public.cv_analyses enable row level security;
revoke all on public.cv_analyses from public, anon, authenticated;

create table if not exists public.reglages_ia (
  id               smallint primary key check (id = 1),
  analyse_cv_active boolean not null default true,
  plafond_mensuel_usd numeric(8, 2) not null default 20 check (plafond_mensuel_usd >= 0),
  modifie_par      integer,
  modifie_le       timestamptz not null default now()
);
insert into public.reglages_ia (id) values (1) on conflict (id) do nothing;
alter table public.reglages_ia enable row level security;
revoke all on public.reglages_ia from public, anon, authenticated;
