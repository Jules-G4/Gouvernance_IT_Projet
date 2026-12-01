-- =============================================================================
-- D-141 (retours de recette du 01/12/2026, accueil) : tâches de l'accueil masquées par la personne (case « C'est fait »).
-- RG-GTA-150 : une tâche cochée reste masquée « jusqu'à du nouveau » : elle revient si le nombre qu'elle annonce augmente,
-- ou si elle a disparu puis réapparaît. Une ligne par personne, par vue et par tâche ; aucune donnée sur d'autres personnes.
-- Écriture et lecture par le serveur seulement (clé de service, après relecture de la session) : RLS active, aucun droit anon / authenticated.
-- =============================================================================
create table if not exists public.taches_masquees (
  collaborateur_id integer     not null,
  vue              text        not null check (vue in ('rh', 'manager', 'collaborateur')),
  tache            text        not null check (char_length(tache) between 1 and 80),
  nombre           integer     check (nombre is null or nombre >= 0),
  masquee_le       timestamptz not null default now(),
  primary key (collaborateur_id, vue, tache)
);

alter table public.taches_masquees enable row level security;
revoke all on public.taches_masquees from anon, authenticated;
