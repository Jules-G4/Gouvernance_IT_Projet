-- =============================================================================
-- Schéma initial : collaborateurs et import CSV (socle GTA)
-- Règles : docs/regles/import-csv.md (RG-GTA-01 à 43)
-- Droits : docs/rgpd/matrice-droits.md (P-01 à P-13, I-01 à I-12, INC-01 à INC-11)
--
-- Principes :
--  * RLS activée sur TOUTES les tables (P-05). Aucune politique d'écriture pour les
--    utilisateurs connectés : seul le serveur (clé de service, après contrôle du rôle) écrit.
--  * Le rôle et le statut actif sont relus dans la table collaborateurs (P-02), jamais
--    dans les métadonnées utilisateur.
--  * Historiques et journaux non modifiables et non supprimables (I-08, INC-08).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Collaborateurs
-- -----------------------------------------------------------------------------
create table public.collaborateurs (
  id_collaborateur      integer primary key check (id_collaborateur > 0),
  nom                   text not null check (char_length(nom) between 1 and 255),
  prenom                text not null check (char_length(prenom) between 1 and 255),
  email                 text not null unique check (email = lower(email)),
  date_naissance        date not null,
  date_embauche         date not null,
  type_contrat          text not null check (type_contrat in ('CDI','CDD','Alternance','Stage','Freelance')),
  code_service          text not null check (code_service in ('RH','IT','COMPTA','VENTES','LOG','MKT','JUR','DIR','ACHAT')),
  intitule_poste        text not null check (char_length(intitule_poste) <= 255),
  niveau_classification text not null check (char_length(niveau_classification) <= 255),
  categorie             text not null check (categorie in ('Employé','TAM','Cadre','Non déterminée')),
  salaire_brut_mensuel  numeric(10,2) not null check (salaire_brut_mensuel > 0),
  taux_temps_travail    numeric(6,5) not null check (taux_temps_travail > 0 and taux_temps_travail <= 1),
  -- null = non applicable (freelance, stagiaire : RG-GTA-27, RG-GTA-43). Négatif permis (D-017).
  solde_cp              numeric(6,2),
  solde_rtt             numeric(6,2),
  -- Pas de clé étrangère : un manager en incohérence ou rejeté peut être référencé (RG-GTA-35).
  id_manager            integer check (id_manager is null or id_manager <> id_collaborateur),
  profil_acces          text not null check (profil_acces in ('RH_ADMIN','MANAGER','COLLABORATEUR')),
  niveau_formation      text check (char_length(niveau_formation) <= 255),
  competences_cles      text check (char_length(competences_cles) <= 255),
  date_fin_contrat      date,
  -- Compte Supabase Auth rattaché (RG-GTA-29). Le rôle n'est JAMAIS lu ailleurs que dans profil_acces.
  auth_user_id          uuid unique references auth.users(id) on delete set null,
  cree_le               timestamptz not null default now(),
  modifie_le            timestamptz not null default now()
);
create index collaborateurs_id_manager_idx on public.collaborateurs (id_manager);

-- -----------------------------------------------------------------------------
-- Fonctions d'aide pour la RLS (date du jour à Paris : D-014)
-- -----------------------------------------------------------------------------
create or replace function public.date_du_jour_paris() returns date
language sql stable as $$ select (now() at time zone 'Europe/Paris')::date $$;

-- RG-GTA-26 : actif si embauche <= J et (pas de fin ou fin >= J)
create or replace function public.est_actif(p_embauche date, p_fin date) returns boolean
language sql stable as $$
  select p_embauche <= public.date_du_jour_paris()
     and (p_fin is null or p_fin >= public.date_du_jour_paris())
$$;

-- Collaborateur connecté (via la session Supabase) s'il est ACTIF ; null sinon.
create or replace function public.moi_actif() returns integer
language sql stable security definer set search_path = public as $$
  select c.id_collaborateur from public.collaborateurs c
   where c.auth_user_id = auth.uid() and public.est_actif(c.date_embauche, c.date_fin_contrat)
$$;

create or replace function public.est_rh_admin_actif() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.collaborateurs c
     where c.auth_user_id = auth.uid()
       and c.profil_acces = 'RH_ADMIN'
       and public.est_actif(c.date_embauche, c.date_fin_contrat)
  )
$$;

revoke all on function public.moi_actif() from public, anon;
revoke all on function public.est_rh_admin_actif() from public, anon;
grant execute on function public.moi_actif() to authenticated;
grant execute on function public.est_rh_admin_actif() to authenticated;

-- -----------------------------------------------------------------------------
-- Imports (RG-GTA-30) : le fichier n'est jamais conservé (nom, taille, empreinte seulement)
-- -----------------------------------------------------------------------------
create table public.imports (
  id                uuid primary key default gen_random_uuid(),
  numero            bigint generated always as identity unique,
  debute_le         timestamptz not null default now(),
  termine_le        timestamptz,
  auteur_id         integer,                 -- null pour le pré-chargement
  auteur_libelle    text not null,           -- « Pré-chargement (système) » ou « Prénom NOM »
  nom_fichier       text not null check (char_length(nom_fichier) <= 100),
  taille_octets     integer not null check (taille_octets >= 0),
  empreinte_sha256  text not null,
  statut            text not null check (statut in ('en_cours','termine','refuse','interrompu')),
  motif_refus       text,
  conversions       jsonb,
  compteurs         jsonb,
  -- RG-GTA-40 : champs modifiés de la fiche de l'auteur (sans valeur)
  modifie_fiche_auteur text[]
);
-- Un seul import à la fois (rgpd §7.1, CT-IMP-23)
create unique index imports_un_seul_en_cours on public.imports ((true)) where statut = 'en_cours';

-- Anomalies du rapport : salaire et date de naissance déjà masqués à l'enregistrement (D-026 QR-02)
create table public.anomalies_import (
  id                bigint generated always as identity primary key,
  import_id         uuid not null references public.imports(id),
  ordre             integer not null,
  ligne             integer,
  id_collaborateur  integer,
  colonne           text,
  valeur            text,
  niveau            text not null check (niveau in ('rejet','incoherence','avertissement','conversion','information')),
  code              text not null,
  raison            text not null,
  action            text not null
);
create index anomalies_import_import_idx on public.anomalies_import (import_id, ordre);

-- -----------------------------------------------------------------------------
-- Lignes en incohérence en attente (RG-GTA-31 à 35) : ligne complète gardée
-- jusqu'à la décision, puis EFFACÉE (rgpd import-csv §12.3)
-- -----------------------------------------------------------------------------
create table public.lignes_incoherence (
  id                uuid primary key default gen_random_uuid(), -- identifiant non prévisible (INC-02)
  import_id         uuid not null references public.imports(id),
  ligne             integer not null,
  id_collaborateur  integer not null unique,  -- une seule entrée en attente par identifiant (RG-GTA-34)
  nom               text not null,
  prenom            text not null,
  existant          boolean not null,
  valeurs           jsonb not null,
  anomalies         jsonb not null,
  proposition_taux  numeric(8,5),
  conversion_acceptee boolean,                -- D-040 : annulable tant que la ligne n'est pas validée
  intitule_corrige  boolean not null default false,
  cree_le           timestamptz not null default now()
);

-- Historique des rejets et décisions (RG-GTA-33) : minimisé, sans nom ni prénom
create table public.historique_rejets (
  id                bigint generated always as identity primary key,
  import_id         uuid references public.imports(id),
  ligne             integer,
  id_collaborateur  integer,                  -- null = identifiant illisible
  type              text not null check (type in ('rejet_automatique','rejet_manuel','validee_apres_correction','remplacee')),
  details           jsonb not null,           -- [{colonne, valeur (masquée si sensible), raison}]
  corrections       jsonb,                    -- [{colonne, avant, apres}] (sensibles masquées)
  auteur_id         integer,
  auteur_libelle    text not null,
  decide_le         timestamptz not null default now(),
  motif             text check (motif is null or motif in ('Erreur de saisie dans le fichier','Personne inconnue','Doublon','Autre')),
  commentaire       text check (commentaire is null or char_length(commentaire) <= 255)
);

-- Journal des modifications sensibles (CDC §11, rgpd §5.2) : ancienne et nouvelle valeur
create table public.journal_modifications (
  id                bigint generated always as identity primary key,
  cree_le           timestamptz not null default now(),
  auteur_id         integer,
  auteur_libelle    text not null,
  id_collaborateur  integer not null,
  champ             text not null check (champ in ('salaire_brut_mensuel','profil_acces','email','id_manager','date_naissance','compte')),
  ancienne_valeur   text,
  nouvelle_valeur   text,
  origine           text not null,            -- « import n° X » / « correction manuelle de l'incohérence »
  import_id         uuid references public.imports(id)
);

-- Tentatives d'accès refusées (rgpd §5.3, recommandé)
create table public.tentatives_refusees (
  id                bigint generated always as identity primary key,
  cree_le           timestamptz not null default now(),
  id_collaborateur  integer,
  action            text not null
);

-- -----------------------------------------------------------------------------
-- Non-modification des historiques (I-08, INC-08), y compris par la clé de service
-- -----------------------------------------------------------------------------
create or replace function public.interdire_modification() returns trigger
language plpgsql as $$
begin
  raise exception 'Historique non modifiable (%).', tg_table_name;
end $$;

create trigger anomalies_import_immuable before update or delete on public.anomalies_import
  for each row execute function public.interdire_modification();
create trigger historique_rejets_immuable before update or delete on public.historique_rejets
  for each row execute function public.interdire_modification();
create trigger journal_modifications_immuable before update or delete on public.journal_modifications
  for each row execute function public.interdire_modification();
create trigger tentatives_refusees_immuable before update or delete on public.tentatives_refusees
  for each row execute function public.interdire_modification();

-- Un import ne peut être modifié que tant qu'il est « en cours » ; jamais supprimé.
create or replace function public.proteger_import() returns trigger
language plpgsql as $$
begin
  if tg_op = 'DELETE' or old.statut <> 'en_cours' then
    raise exception 'Historique des imports non modifiable.';
  end if;
  return new;
end $$;
create trigger imports_immuable before update or delete on public.imports
  for each row execute function public.proteger_import();

-- -----------------------------------------------------------------------------
-- RLS : activée partout (P-05)
-- -----------------------------------------------------------------------------
alter table public.collaborateurs        enable row level security;
alter table public.imports               enable row level security;
alter table public.anomalies_import      enable row level security;
alter table public.lignes_incoherence    enable row level security;
alter table public.historique_rejets     enable row level security;
alter table public.journal_modifications enable row level security;
alter table public.tentatives_refusees   enable row level security;

-- Aucun accès anonyme
revoke all on all tables in schema public from anon;

-- Collaborateurs : lecture de sa propre fiche (actif) et lecture complète pour un RH_ADMIN actif.
-- La lecture par un MANAGER de sa ligne hiérarchique sera ajoutée avec la spécification
-- de la liste et de la fiche (visibilité du salaire encore ouverte, matrice §4).
create policy collaborateurs_lecture_soi on public.collaborateurs
  for select to authenticated using (id_collaborateur = public.moi_actif());
create policy collaborateurs_lecture_rh on public.collaborateurs
  for select to authenticated using (public.est_rh_admin_actif());

-- Tables de l'import : lecture RH_ADMIN actif uniquement (I-04, I-05, INC-01, INC-07, I-10).
create policy imports_lecture_rh on public.imports
  for select to authenticated using (public.est_rh_admin_actif());
create policy anomalies_lecture_rh on public.anomalies_import
  for select to authenticated using (public.est_rh_admin_actif());
create policy incoherences_lecture_rh on public.lignes_incoherence
  for select to authenticated using (public.est_rh_admin_actif());
create policy rejets_lecture_rh on public.historique_rejets
  for select to authenticated using (public.est_rh_admin_actif());
create policy journal_lecture_rh on public.journal_modifications
  for select to authenticated using (public.est_rh_admin_actif());
-- tentatives_refusees : aucune politique → aucun accès direct.

-- Aucune politique insert / update / delete : toute écriture directe est refusée (CT-IMP-06, CT-INC-06).
revoke insert, update, delete on all tables in schema public from authenticated;
