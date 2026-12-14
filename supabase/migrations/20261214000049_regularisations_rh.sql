-- =============================================================================
-- RG-GTA-186 (retour de Marie-Lou du 14/12/2026, version légère choisie par Elsa) : enregistrement tracé des régularisations saisies par le RH
-- (compte épargne-temps, temps de travail, heures, indemnités). AUCUN calcul de solde ni de paie. Nouvelle table : aucune donnée existante touchée.
-- RLS activée sans politique : tout passe par le serveur (clé de service) après contrôle du rôle RH_ADMIN en vue RH.
-- Idempotente.
-- =============================================================================
create table if not exists public.regularisations_rh (
  id uuid primary key default gen_random_uuid(),
  id_collaborateur integer not null,
  code text not null,
  date_effet date not null,
  valeur numeric(8,2),
  unite text not null check (unite in ('jours','heures','aucune')),
  motif text not null check (length(btrim(motif)) between 1 and 255),
  auteur_id integer not null,
  auteur_libelle text not null,
  cree_le timestamptz not null default now()
);
create index if not exists regularisations_rh_collab_idx on public.regularisations_rh (id_collaborateur, cree_le desc);
alter table public.regularisations_rh enable row level security;
