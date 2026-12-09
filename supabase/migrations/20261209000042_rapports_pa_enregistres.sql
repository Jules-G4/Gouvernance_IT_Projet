-- D-359 : rapports People analytics enregistrés (choix seulement : jeu, regroupement, calcul), partagés entre les personnes du service RH.
-- Aucune donnée de personne : seulement des codes. RLS activée sans politique : accès par le serveur (service role) après contrôle RH_ADMIN en vue RH.
create table if not exists public.rapports_pa_enregistres (
  id         uuid primary key default gen_random_uuid(),
  nom        text not null check (char_length(nom) between 3 and 80),
  jeu        text not null check (jeu in ('effectifs','recrutement')),
  dimension  text not null check (char_length(dimension) between 1 and 40),
  mesure     text not null check (char_length(mesure) between 1 and 40),
  cree_par   integer,
  cree_le    timestamptz not null default now()
);
alter table public.rapports_pa_enregistres enable row level security;
