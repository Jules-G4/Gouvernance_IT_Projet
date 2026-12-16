-- D-540 (retour d'Elsa, 16/12/2026) : historique des notifications de la cloche. « Réafficher » est supprimé : masquer une notification la retire de la cloche,
-- mais elle reste consultable dans « Voir l'historique ». Une ligne par personne, par notification (tache) et par jour de réception (jour de Paris).
-- Texte = celui de la cloche (nombres seuls, jamais de nom de candidat ni d'absent). Lecture et écriture par le serveur seulement (clé de service) : RLS active, aucun droit anon / authenticated.
create table if not exists public.notifications_historique (
  collaborateur_id integer     not null,
  vue              text        not null check (vue in ('rh', 'manager', 'collaborateur')),
  tache            text        not null check (char_length(tache) between 1 and 80),
  jour             date        not null,
  texte            text        not null check (char_length(texte) between 1 and 300),
  lien             text        not null check (char_length(lien) between 1 and 300),
  information      boolean     not null default false,
  recue_le         timestamptz not null default now(),
  primary key (collaborateur_id, vue, tache, jour)
);
create index if not exists notifications_historique_recentes on public.notifications_historique (collaborateur_id, vue, jour desc);

alter table public.notifications_historique enable row level security;
revoke all on public.notifications_historique from anon, authenticated;
