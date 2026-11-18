-- =============================================================================
-- Recherche, liste et fiche collaborateur : vue active, journal d'accès, limite de débit
-- Règles : docs/regles/rectifications-d053.md (RG-GTA-95 à 103, 44 à 49)
-- Droits : docs/rgpd/rectifications-d053.md (PV-01, PV-04, REC-01, REC-02, VUE-01 à 03) ; D-049, D-060
--
-- Principes (identiques à la migration précédente) :
--  * RLS activée dès la création de chaque table (P-05). Aucune écriture directe pour un utilisateur
--    connecté : seul le serveur écrit, avec la clé de service, APRÈS avoir contrôlé rôle, statut et vue (D-049).
--  * Aucune donnée personnelle dans ces tables : des identifiants, des noms d'événements, jamais un texte
--    recherché, un nom ou une valeur (P-10).
--  * Pas de politique de lecture des fiches par un MANAGER sur la table collaborateurs : la RLS ne sait pas
--    masquer le salaire colonne par colonne. Un manager passe donc par le serveur (périmètre calculé,
--    colonnes limitées), jamais par un accès direct à la base qui exposerait aussi le salaire de son équipe.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Vue active (PV-01) : conservée côté serveur, rattachée à la SESSION de connexion
-- (identifiant de session du jeton). Une nouvelle connexion = nouvelle session = aucune ligne =
-- vue par défaut du profil (RG-GTA-97). La vue n'est qu'une préférence : revalidée à chaque demande
-- contre le profil relu dans la table collaborateurs.
-- -----------------------------------------------------------------------------
create table public.vues_actives (
  session_id    uuid primary key,
  auth_user_id  uuid not null references auth.users(id) on delete cascade,
  vue           text not null check (vue in ('rh','manager','collaborateur')),
  modifie_le    timestamptz not null default now()
);
create index vues_actives_utilisateur_idx on public.vues_actives (auth_user_id);

-- -----------------------------------------------------------------------------
-- Journal d'accès minimal (rgpd §3.4 et §4.4) : changement vers la vue RH, vue refusée, retour automatique,
-- limite de débit, recherche ou fiche refusées, « Afficher » d'un RH_ADMIN sur la fiche d'un autre (Q-17).
-- Le texte recherché n'y figure jamais. Détail : nom de vue connu, ou « salaire:1001 » (sans la valeur).
-- Conservation : 1 an en production (D-033), aucune purge pendant le projet.
-- -----------------------------------------------------------------------------
create table public.journal_acces (
  id          bigint generated always as identity primary key,
  cree_le     timestamptz not null default now(),
  auteur_id   integer not null,
  evenement   text not null check (evenement in (
                'limite_recherche','recherche_refusee','fiche_refusee',
                'vue_rh','vue_refusee','vue_changee','revelation','revelation_refusee')),
  detail      text check (detail is null or char_length(detail) <= 30)
);
create index journal_acces_cree_le_idx on public.journal_acces (cree_le);

create trigger journal_acces_immuable before update or delete on public.journal_acces
  for each row execute function public.interdire_modification();

-- -----------------------------------------------------------------------------
-- Limite de débit : 60 recherches par minute et par compte (rgpd §4.3). Compteur par fenêtre d'une minute,
-- incrémenté de façon atomique (deux demandes simultanées ne passent pas toutes les deux).
-- -----------------------------------------------------------------------------
create table public.limites_debit (
  cle       text not null check (char_length(cle) <= 60),
  fenetre   timestamptz not null,
  compteur  integer not null default 0,
  primary key (cle, fenetre)
);

create or replace function public.consommer_debit(p_cle text, p_max integer)
returns boolean
language plpgsql security definer set search_path = public as $$
declare
  v_compteur integer;
begin
  -- ménage des fenêtres anciennes (la table reste minuscule)
  delete from public.limites_debit where fenetre < now() - interval '10 minutes';
  insert into public.limites_debit (cle, fenetre, compteur)
  values (p_cle, date_trunc('minute', now()), 1)
  on conflict (cle, fenetre) do update set compteur = public.limites_debit.compteur + 1
  returning compteur into v_compteur;
  return v_compteur <= p_max;
end $$;

-- -----------------------------------------------------------------------------
-- RLS (P-05) et droits
-- -----------------------------------------------------------------------------
alter table public.vues_actives  enable row level security;
alter table public.journal_acces enable row level security;
alter table public.limites_debit enable row level security;

-- Vue active : une personne connectée ne lit que SES lignes ; aucune écriture directe.
create policy vues_actives_lecture_soi on public.vues_actives
  for select to authenticated using (auth_user_id = auth.uid());
-- Journal d'accès : lecture réservée aux RH_ADMIN actifs (EXP-04, COR-02) ; jamais modifiable.
create policy journal_acces_lecture_rh on public.journal_acces
  for select to authenticated using (public.est_rh_admin_actif());
-- limites_debit : aucune politique → aucun accès direct.

revoke all on public.vues_actives, public.journal_acces, public.limites_debit from anon;
revoke insert, update, delete on public.vues_actives, public.journal_acces, public.limites_debit from authenticated;
-- Le compteur de débit n'est appelable que par le serveur (clé de service).
revoke all on function public.consommer_debit(text, integer) from public, anon, authenticated;
grant execute on function public.consommer_debit(text, integer) to service_role;
