-- =============================================================================
-- Absences et congés (socle GTA) : types, jours fériés, valideurs désignés, demandes, délégations, journal
-- Règles : docs/regles/gta.md (RG-GTA-50 à 87) ; droits : docs/rgpd/absences.md et matrice parties 5 et 6 ;
-- décisions D-029 à D-036, D-049, D-051.
--
-- Principes (identiques aux migrations précédentes) :
--  * RLS activée dès la création de CHAQUE table (P-05). AUCUNE écriture directe pour un utilisateur connecté
--    (PA-06) : le serveur écrit avec la clé de service, après avoir contrôlé session, rôle, statut actif et périmètre
--    (D-049), en appelant les fonctions ci-dessous qui font changer statut, solde et trace EN UNE SEULE OPÉRATION (PA-07).
--  * Un MANAGER ne lit JAMAIS ces tables directement : la RLS filtre des lignes, pas la colonne « type_absence »
--    (donnée de santé, PA-05). Il passe par le serveur, qui renvoie « Absent(e) » sans type.
--  * Les soldes restent dans la table collaborateurs (colonnes solde_cp et solde_rtt, déjà importées, D-015) :
--    il n'y a pas de seconde copie à tenir synchronisée. Chaque mouvement est tracé dans journal_absences.
--  * Historiques non modifiables ni supprimables, même avec la clé de service (ABS-20, CT-ABS-32).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Types d'absence (RG-GTA-59) : liste fixe
-- -----------------------------------------------------------------------------
create table public.types_absence (
  code          text primary key check (code in ('CP','RTT','Maladie','ANR','Autre')),
  libelle       text not null,
  solde_deduit  text check (solde_deduit in ('cp','rtt')),  -- null : aucun solde touché
  refusable     boolean not null                              -- faux pour Maladie (RG-GTA-61)
);
insert into public.types_absence (code, libelle, solde_deduit, refusable) values
  ('CP',      'Congés payés',          'cp',  true),
  ('RTT',     'RTT',                   'rtt', true),
  ('Maladie', 'Maladie',               null,  false),
  ('ANR',     'Absence non rémunérée', null,  true),
  ('Autre',   'Autre',                 null,  true);

-- -----------------------------------------------------------------------------
-- Jours fériés 2026-2027 (RG-GTA-52, 53) : les 11 fêtes légales, toutes chômées, écrites en dur
-- -----------------------------------------------------------------------------
create table public.jours_feries (
  jour     date primary key check (jour between date '2026-01-01' and date '2027-12-31'),
  libelle  text not null
);
insert into public.jours_feries (jour, libelle) values
  ('2026-01-01','Jour de l''an'), ('2026-04-06','Lundi de Pâques'), ('2026-05-01','Fête du travail'),
  ('2026-05-08','Victoire 1945'), ('2026-05-14','Ascension'), ('2026-05-25','Lundi de Pentecôte'),
  ('2026-07-14','Fête nationale'), ('2026-08-15','Assomption'), ('2026-11-01','Toussaint'),
  ('2026-11-11','Armistice 1918'), ('2026-12-25','Noël'),
  ('2027-01-01','Jour de l''an'), ('2027-03-29','Lundi de Pâques'), ('2027-05-01','Fête du travail'),
  ('2027-05-08','Victoire 1945'), ('2027-05-06','Ascension'), ('2027-05-17','Lundi de Pentecôte'),
  ('2027-07-14','Fête nationale'), ('2027-08-15','Assomption'), ('2027-11-01','Toussaint'),
  ('2027-11-11','Armistice 1918'), ('2027-12-25','Noël');

-- -----------------------------------------------------------------------------
-- RH_ADMIN désigné par code service (RG-GTA-73, D-029, D-051) : table FIXE, non modifiable dans l'application.
-- 1015 (freelance) n'y figure nulle part (D-033).
-- -----------------------------------------------------------------------------
create table public.rh_designes (
  code_service  text primary key check (code_service in ('RH','IT','COMPTA','VENTES','LOG','MKT','JUR','DIR','ACHAT')),
  id_rh_admin   integer not null check (id_rh_admin <> 1015)
);
insert into public.rh_designes (code_service, id_rh_admin) values
  ('DIR', 1014), ('IT', 1093), ('MKT', 1093),
  ('RH', 1091), ('COMPTA', 1091), ('JUR', 1091), ('LOG', 1091),
  ('VENTES', 1095), ('ACHAT', 1095);

-- -----------------------------------------------------------------------------
-- Demandes d'absence (RG-GTA-55, 65 à 71)
-- Demi-journées : debut_apres_midi (commence l'après-midi) et fin_a_midi (finit à midi). Pour un seul jour :
-- « matin seulement » = fin_a_midi ; « après-midi seulement » = debut_apres_midi.
-- -----------------------------------------------------------------------------
create table public.demandes_absence (
  id                      uuid primary key default gen_random_uuid(),  -- identifiant non prévisible (RJ-10)
  id_collaborateur        integer not null,
  type_absence            text not null references public.types_absence(code),
  date_debut              date not null,
  date_fin                date not null,
  debut_apres_midi        boolean not null default false,
  fin_a_midi              boolean not null default false,
  statut                  text not null check (statut in ('brouillon','en_attente','validee','refusee','annulee')),
  duree                   numeric(4,1) check (duree is null or duree >= 0),
  duree_decomptee         numeric(4,1) check (duree_decomptee is null or duree_decomptee >= 0),
  commentaire             text check (commentaire is null or char_length(commentaire) <= 255),
  indisponibilite         boolean not null default false,     -- freelance, type « Autre » (RG-GTA-64)
  motif_refus             text check (motif_refus is null or motif_refus in
                            ('Nécessités de service','Solde insuffisant','Période déjà très demandée dans l''équipe','Autre motif')),
  commentaire_refus       text check (commentaire_refus is null or char_length(commentaire_refus) <= 255),
  motif_annulation        text check (motif_annulation is null or char_length(motif_annulation) <= 255),
  annulation_origine      text check (annulation_origine is null or annulation_origine in ('auteur','rh','systeme')),
  decide_par              integer,                            -- null = Système
  decide_pour_compte_de   integer,                            -- délégant (RG-GTA-80)
  decide_le               timestamptz,
  cree_le                 timestamptz not null default now(),
  envoyee_le              timestamptz,
  check (date_fin >= date_debut),
  check (not (date_debut = date_fin and debut_apres_midi and fin_a_midi)),
  check (type_absence <> 'Maladie' or commentaire is null)    -- aucun commentaire pour une Maladie (QR-26)
);
create index demandes_absence_collab_idx on public.demandes_absence (id_collaborateur, date_debut);
create index demandes_absence_statut_idx on public.demandes_absence (statut);

-- -----------------------------------------------------------------------------
-- Délégations du RH_ADMIN désigné (RG-GTA-80)
-- -----------------------------------------------------------------------------
create table public.delegations_absences (
  id              uuid primary key default gen_random_uuid(),
  id_delegant     integer not null,
  id_delegataire  integer not null,
  date_debut      date not null,
  date_fin        date not null,
  cree_le         timestamptz not null default now(),
  revoquee_le     timestamptz,
  check (id_delegant <> id_delegataire),
  check (date_fin >= date_debut and date_fin <= date '2027-12-31')
);
create index delegations_absences_delegant_idx on public.delegations_absences (id_delegant);

-- -----------------------------------------------------------------------------
-- Journal des absences (RG-GTA-83) : non modifiable. Le commentaire du collaborateur n'est JAMAIS copié ici.
-- -----------------------------------------------------------------------------
create table public.journal_absences (
  id                 bigint generated always as identity primary key,
  cree_le            timestamptz not null default now(),
  evenement          text not null check (evenement in (
                       'envoi','indisponibilite','validation','prise_en_compte','refus','annulation_auteur',
                       'annulation_rh','annulation_systeme','delegation_creee','delegation_revoquee','tentative_refusee')),
  auteur_id          integer,                       -- null = Système
  auteur_libelle     text not null,
  demande_id         uuid,
  id_collaborateur   integer,
  ancien_statut      text,
  nouveau_statut     text,
  type_absence       text,
  duree              numeric(4,1),
  duree_decomptee    numeric(4,1),
  solde_type         text check (solde_type is null or solde_type in ('cp','rtt')),
  solde_avant        numeric(6,2),
  solde_apres        numeric(6,2),
  motif              text check (motif is null or char_length(motif) <= 255),
  commentaire_present boolean,
  pour_compte_de     integer,
  delegation_id      uuid,
  detail             text check (detail is null or char_length(detail) <= 120)
);
create index journal_absences_demande_idx on public.journal_absences (demande_id);

-- -----------------------------------------------------------------------------
-- Garde-fous en base (même pour la clé de service)
-- -----------------------------------------------------------------------------
create trigger journal_absences_immuable before update or delete on public.journal_absences
  for each row execute function public.interdire_modification();

-- Statuts définitifs, pas de retour en arrière (RG-GTA-71), demandeur jamais modifié (PA-01).
create or replace function public.proteger_demande_absence() returns trigger
language plpgsql as $$
begin
  if tg_op = 'DELETE' then
    if old.statut <> 'brouillon' then
      raise exception 'Seul un brouillon peut être supprimé.';
    end if;
    return old;
  end if;
  if new.id_collaborateur <> old.id_collaborateur then
    raise exception 'Le demandeur ne se modifie pas.';
  end if;
  if old.statut in ('refusee','annulee') and new.statut <> old.statut then
    raise exception 'Une demande % est définitive.', old.statut;
  end if;
  if old.statut = 'validee' and new.statut not in ('validee','annulee') then
    raise exception 'Une absence validée ne revient pas en arrière.';
  end if;
  if old.statut = 'en_attente' and new.statut = 'brouillon' then
    raise exception 'Une demande envoyée ne redevient pas brouillon.';
  end if;
  if old.statut <> 'brouillon' and (new.date_debut, new.date_fin, new.debut_apres_midi, new.fin_a_midi, new.type_absence)
       is distinct from (old.date_debut, old.date_fin, old.debut_apres_midi, old.fin_a_midi, old.type_absence) then
    raise exception 'Une demande envoyée ne se modifie plus.';
  end if;
  return new;
end $$;
create trigger demandes_absence_protegees before update or delete on public.demandes_absence
  for each row execute function public.proteger_demande_absence();

create or replace function public.proteger_delegation() returns trigger
language plpgsql as $$
begin
  if tg_op = 'DELETE' then raise exception 'Historique des délégations non modifiable.'; end if;
  if (new.id_delegant, new.id_delegataire, new.date_debut, new.date_fin)
       is distinct from (old.id_delegant, old.id_delegataire, old.date_debut, old.date_fin)
     or old.revoquee_le is not null then
    raise exception 'Une délégation ne se modifie pas : on la révoque puis on en crée une autre.';
  end if;
  return new;
end $$;
create trigger delegations_protegees before update or delete on public.delegations_absences
  for each row execute function public.proteger_delegation();

-- -----------------------------------------------------------------------------
-- Chevauchement (RG-GTA-68) : positions en demi-journées. Une absence couvre [début, fin) où
-- début = 2 × jour (+1 si elle commence l'après-midi) et fin = 2 × jour + (1 si elle finit à midi, sinon 2).
-- Deux absences se chevauchent si la zone commune est non vide ET contient au moins un jour ouvré
-- (un chevauchement sur un samedi, un dimanche ou un férié n'en est pas un).
-- -----------------------------------------------------------------------------
create or replace function public.chevauchement_absence(
  p_collab integer, p_debut date, p_fin date, p_debut_pm boolean, p_fin_midi boolean, p_exclu uuid
) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  v_s integer := (p_debut - date '2000-01-01') * 2 + (case when p_debut_pm then 1 else 0 end);
  v_e integer := (p_fin - date '2000-01-01') * 2 + (case when p_fin_midi then 1 else 2 end);
  r record;
  v_os integer; v_oe integer; v_j integer;
begin
  for r in
    select d.id, d.date_debut, d.date_fin, d.statut,
           (d.date_debut - date '2000-01-01') * 2 + (case when d.debut_apres_midi then 1 else 0 end) as s,
           (d.date_fin - date '2000-01-01') * 2 + (case when d.fin_a_midi then 1 else 2 end) as e
      from public.demandes_absence d
     where d.id_collaborateur = p_collab and d.statut in ('en_attente','validee')
       and (p_exclu is null or d.id <> p_exclu)
  loop
    v_os := greatest(v_s, r.s);
    v_oe := least(v_e, r.e);
    if v_os < v_oe then
      for v_j in (v_os / 2) .. ((v_oe - 1) / 2) loop
        if extract(isodow from (date '2000-01-01' + v_j)) between 1 and 5
           and not exists (select 1 from public.jours_feries f where f.jour = date '2000-01-01' + v_j) then
          return jsonb_build_object('debut', r.date_debut, 'fin', r.date_fin, 'statut', r.statut);
        end if;
      end loop;
    end if;
  end loop;
  return null;
end $$;

-- -----------------------------------------------------------------------------
-- Envoi d'une demande (RG-GTA-65 : brouillon → en attente, ou création directe ; RG-GTA-64 : indisponibilité)
-- Tout est calculé et contrôlé par le serveur avant l'appel ; la base refait seulement le chevauchement,
-- sous verrou, pour que deux envois simultanés ne passent pas tous les deux.
-- -----------------------------------------------------------------------------
create or replace function public.envoyer_absence(
  p_collab integer, p_auteur_libelle text, p_type text, p_debut date, p_fin date,
  p_debut_pm boolean, p_fin_midi boolean, p_commentaire text, p_duree numeric,
  p_statut text, p_brouillon uuid default null
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_conflit jsonb;
  v_id uuid;
begin
  if p_statut not in ('en_attente','validee') then
    return jsonb_build_object('ok', false, 'code', 'statut_invalide');
  end if;
  perform pg_advisory_xact_lock(hashtext('absence:' || p_collab));
  v_conflit := public.chevauchement_absence(p_collab, p_debut, p_fin, p_debut_pm, p_fin_midi, p_brouillon);
  if v_conflit is not null then
    return jsonb_build_object('ok', false, 'code', 'chevauchement') || jsonb_build_object('conflit', v_conflit);
  end if;
  if p_brouillon is not null then
    update public.demandes_absence
       set type_absence = p_type, date_debut = p_debut, date_fin = p_fin, debut_apres_midi = p_debut_pm,
           fin_a_midi = p_fin_midi, commentaire = p_commentaire, duree = p_duree, statut = p_statut,
           indisponibilite = (p_statut = 'validee'), envoyee_le = now(),
           decide_le = case when p_statut = 'validee' then now() end
     where id = p_brouillon and id_collaborateur = p_collab and statut = 'brouillon'
     returning id into v_id;
    if v_id is null then
      return jsonb_build_object('ok', false, 'code', 'brouillon_introuvable');
    end if;
  else
    insert into public.demandes_absence (id_collaborateur, type_absence, date_debut, date_fin, debut_apres_midi,
        fin_a_midi, commentaire, duree, statut, indisponibilite, envoyee_le, decide_le)
    values (p_collab, p_type, p_debut, p_fin, p_debut_pm, p_fin_midi, p_commentaire, p_duree, p_statut,
        p_statut = 'validee', now(), case when p_statut = 'validee' then now() end)
    returning id into v_id;
  end if;
  insert into public.journal_absences (evenement, auteur_id, auteur_libelle, demande_id, id_collaborateur,
      ancien_statut, nouveau_statut, type_absence, duree, commentaire_present)
  values (case when p_statut = 'validee' then 'indisponibilite' else 'envoi' end,
      case when p_statut = 'validee' then null else p_collab end,
      case when p_statut = 'validee' then 'Système (indisponibilité déclarée)' else p_auteur_libelle end,
      v_id, p_collab, case when p_brouillon is not null then 'brouillon' end, p_statut, p_type, p_duree,
      p_commentaire is not null);
  return jsonb_build_object('ok', true, 'id', v_id);
end $$;

-- -----------------------------------------------------------------------------
-- Décision : valider, prendre en compte (Maladie) ou refuser (RG-GTA-61, 75, 76)
-- Une seule opération : la première action enregistrée l'emporte, le solde n'est déduit qu'une fois.
-- -----------------------------------------------------------------------------
create or replace function public.decider_absence(
  p_id uuid, p_auteur integer, p_auteur_libelle text, p_action text, p_duree numeric,
  p_motif text, p_commentaire text, p_pour_compte integer, p_delegation uuid
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  d public.demandes_absence%rowtype;
  t public.types_absence%rowtype;
  v_solde numeric;
  v_conflit jsonb;
  v_nouveau text;
begin
  if p_action not in ('valider','prendre_en_compte','refuser') then
    return jsonb_build_object('ok', false, 'code', 'action_inconnue');
  end if;
  select * into d from public.demandes_absence where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'introuvable'); end if;
  if d.id_collaborateur = p_auteur then
    return jsonb_build_object('ok', false, 'code', 'propre_demande');
  end if;
  if d.statut <> 'en_attente' then
    return jsonb_build_object('ok', false, 'code', 'pas_en_attente',
      'statut', d.statut, 'decide_par', d.decide_par, 'decide_le', d.decide_le);
  end if;
  select * into t from public.types_absence where code = d.type_absence;

  if p_action = 'refuser' then
    if not t.refusable then return jsonb_build_object('ok', false, 'code', 'maladie_non_refusable'); end if;
    if p_motif is null or p_motif not in ('Nécessités de service','Solde insuffisant','Période déjà très demandée dans l''équipe','Autre motif') then
      return jsonb_build_object('ok', false, 'code', 'motif_manquant');
    end if;
    if p_motif = 'Autre motif' and (p_commentaire is null or btrim(p_commentaire) = '') then
      return jsonb_build_object('ok', false, 'code', 'commentaire_manquant');
    end if;
    update public.demandes_absence
       set statut = 'refusee', motif_refus = p_motif, commentaire_refus = nullif(btrim(coalesce(p_commentaire, '')), ''),
           decide_par = p_auteur, decide_pour_compte_de = p_pour_compte, decide_le = now()
     where id = p_id;
    insert into public.journal_absences (evenement, auteur_id, auteur_libelle, demande_id, id_collaborateur,
        ancien_statut, nouveau_statut, type_absence, duree, motif, commentaire_present, pour_compte_de, delegation_id)
    values ('refus', p_auteur, p_auteur_libelle, p_id, d.id_collaborateur, 'en_attente', 'refusee', d.type_absence,
        d.duree, p_motif, nullif(btrim(coalesce(p_commentaire, '')), '') is not null, p_pour_compte, p_delegation);
    return jsonb_build_object('ok', true, 'statut', 'refusee');
  end if;

  -- valider / prendre en compte
  if (p_action = 'prendre_en_compte') <> (d.type_absence = 'Maladie') then
    return jsonb_build_object('ok', false, 'code', 'action_inadaptee');
  end if;
  perform pg_advisory_xact_lock(hashtext('absence:' || d.id_collaborateur));
  v_conflit := public.chevauchement_absence(d.id_collaborateur, d.date_debut, d.date_fin, d.debut_apres_midi, d.fin_a_midi, d.id);
  if v_conflit is not null then
    return jsonb_build_object('ok', false, 'code', 'chevauchement') || jsonb_build_object('conflit', v_conflit);
  end if;
  v_solde := null;
  if t.solde_deduit is not null then
    select case t.solde_deduit when 'cp' then solde_cp else solde_rtt end into v_solde
      from public.collaborateurs where id_collaborateur = d.id_collaborateur for update;
    if v_solde is null or p_duree > v_solde then
      return jsonb_build_object('ok', false, 'code', 'solde_insuffisant', 'solde', v_solde, 'duree', p_duree);
    end if;
    if t.solde_deduit = 'cp' then
      update public.collaborateurs set solde_cp = solde_cp - p_duree, modifie_le = now() where id_collaborateur = d.id_collaborateur;
    else
      update public.collaborateurs set solde_rtt = solde_rtt - p_duree, modifie_le = now() where id_collaborateur = d.id_collaborateur;
    end if;
  end if;
  v_nouveau := 'validee';
  update public.demandes_absence
     set statut = v_nouveau, duree = p_duree, duree_decomptee = case when t.solde_deduit is not null then p_duree end,
         decide_par = p_auteur, decide_pour_compte_de = p_pour_compte, decide_le = now()
   where id = p_id;
  insert into public.journal_absences (evenement, auteur_id, auteur_libelle, demande_id, id_collaborateur,
      ancien_statut, nouveau_statut, type_absence, duree, duree_decomptee, solde_type, solde_avant, solde_apres,
      pour_compte_de, delegation_id)
  values (case when p_action = 'prendre_en_compte' then 'prise_en_compte' else 'validation' end,
      p_auteur, p_auteur_libelle, p_id, d.id_collaborateur, 'en_attente', v_nouveau, d.type_absence, p_duree,
      case when t.solde_deduit is not null then p_duree end, t.solde_deduit, v_solde,
      case when v_solde is not null then v_solde - p_duree end, p_pour_compte, p_delegation);
  return jsonb_build_object('ok', true, 'statut', v_nouveau, 'solde_type', t.solde_deduit,
      'solde_avant', v_solde, 'solde_apres', case when v_solde is not null then v_solde - p_duree end);
end $$;

-- -----------------------------------------------------------------------------
-- Annulation (RG-GTA-77, 78, 79, 82) et recrédit exact de la durée décomptée
-- p_origine : 'auteur' (le demandeur), 'rh' (un RH_ADMIN, jamais pour lui-même), 'systeme' (personne devenue inactive)
-- -----------------------------------------------------------------------------
create or replace function public.annuler_absence(
  p_id uuid, p_auteur integer, p_auteur_libelle text, p_origine text, p_motif text
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  d public.demandes_absence%rowtype;
  t public.types_absence%rowtype;
  v_avant numeric;
  v_evt text;
begin
  if p_origine not in ('auteur','rh','systeme') then
    return jsonb_build_object('ok', false, 'code', 'origine_inconnue');
  end if;
  select * into d from public.demandes_absence where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'introuvable'); end if;
  if p_origine = 'auteur' and d.id_collaborateur <> p_auteur then
    return jsonb_build_object('ok', false, 'code', 'pas_auteur');
  end if;
  if p_origine = 'rh' and d.id_collaborateur = p_auteur then
    return jsonb_build_object('ok', false, 'code', 'propre_demande');
  end if;
  if p_origine = 'rh' and (p_motif is null or char_length(btrim(p_motif)) < 5) then
    return jsonb_build_object('ok', false, 'code', 'motif_manquant');
  end if;
  if d.statut not in ('en_attente','validee') then
    return jsonb_build_object('ok', false, 'code', 'statut_definitif', 'statut', d.statut);
  end if;
  if p_origine = 'rh' and d.statut <> 'validee' then
    return jsonb_build_object('ok', false, 'code', 'pas_validee');
  end if;
  if p_origine = 'auteur' and d.statut = 'validee' and d.date_debut <= public.date_du_jour_paris() then
    return jsonb_build_object('ok', false, 'code', 'deja_commencee');
  end if;
  select * into t from public.types_absence where code = d.type_absence;
  v_avant := null;
  if d.statut = 'validee' and t.solde_deduit is not null and d.duree_decomptee is not null then
    select case t.solde_deduit when 'cp' then solde_cp else solde_rtt end into v_avant
      from public.collaborateurs where id_collaborateur = d.id_collaborateur for update;
    if t.solde_deduit = 'cp' then
      update public.collaborateurs set solde_cp = coalesce(solde_cp, 0) + d.duree_decomptee, modifie_le = now() where id_collaborateur = d.id_collaborateur;
    else
      update public.collaborateurs set solde_rtt = coalesce(solde_rtt, 0) + d.duree_decomptee, modifie_le = now() where id_collaborateur = d.id_collaborateur;
    end if;
  end if;
  update public.demandes_absence
     set statut = 'annulee', annulation_origine = p_origine, motif_annulation = p_motif, decide_le = coalesce(decide_le, now())
   where id = p_id;
  v_evt := case p_origine when 'auteur' then 'annulation_auteur' when 'rh' then 'annulation_rh' else 'annulation_systeme' end;
  insert into public.journal_absences (evenement, auteur_id, auteur_libelle, demande_id, id_collaborateur,
      ancien_statut, nouveau_statut, type_absence, duree, duree_decomptee, solde_type, solde_avant, solde_apres, motif)
  values (v_evt, case when p_origine = 'systeme' then null else p_auteur end,
      case when p_origine = 'systeme' then 'Système' else p_auteur_libelle end,
      p_id, d.id_collaborateur, d.statut, 'annulee', d.type_absence, d.duree,
      case when v_avant is not null then d.duree_decomptee end, case when v_avant is not null then t.solde_deduit end,
      v_avant, case when v_avant is not null then v_avant + d.duree_decomptee end, p_motif);
  return jsonb_build_object('ok', true, 'ancien_statut', d.statut, 'solde_type', case when v_avant is not null then t.solde_deduit end,
      'solde_avant', v_avant, 'solde_apres', case when v_avant is not null then v_avant + d.duree_decomptee end);
end $$;

-- -----------------------------------------------------------------------------
-- Délégation (RG-GTA-80) : une seule active ou à venir par délégant, dates obligatoires
-- Les contrôles de rôle (désigné, délégataire RH_ADMIN actif, hors 1015) sont faits par le serveur avant l'appel.
-- -----------------------------------------------------------------------------
create or replace function public.creer_delegation(
  p_delegant integer, p_delegataire integer, p_debut date, p_fin date, p_auteur_libelle text
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_existante public.delegations_absences%rowtype;
  v_id uuid;
begin
  perform pg_advisory_xact_lock(hashtext('delegation:' || p_delegant));
  select * into v_existante from public.delegations_absences
   where id_delegant = p_delegant and revoquee_le is null and date_fin >= public.date_du_jour_paris() limit 1;
  if found then
    return jsonb_build_object('ok', false, 'code', 'deja_active', 'id_delegataire', v_existante.id_delegataire, 'fin', v_existante.date_fin);
  end if;
  insert into public.delegations_absences (id_delegant, id_delegataire, date_debut, date_fin)
  values (p_delegant, p_delegataire, p_debut, p_fin) returning id into v_id;
  insert into public.journal_absences (evenement, auteur_id, auteur_libelle, id_collaborateur, pour_compte_de, delegation_id, detail)
  values ('delegation_creee', p_delegant, p_auteur_libelle, p_delegataire, p_delegant, v_id,
          to_char(p_debut, 'DD/MM/YYYY') || ' au ' || to_char(p_fin, 'DD/MM/YYYY'));
  return jsonb_build_object('ok', true, 'id', v_id);
end $$;

create or replace function public.revoquer_delegation(p_id uuid, p_auteur integer, p_auteur_libelle text)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v public.delegations_absences%rowtype;
begin
  select * into v from public.delegations_absences where id = p_id for update;
  if not found or v.id_delegant <> p_auteur then return jsonb_build_object('ok', false, 'code', 'introuvable'); end if;
  if v.revoquee_le is not null then return jsonb_build_object('ok', false, 'code', 'deja_revoquee'); end if;
  update public.delegations_absences set revoquee_le = now() where id = p_id;
  insert into public.journal_absences (evenement, auteur_id, auteur_libelle, id_collaborateur, pour_compte_de, delegation_id)
  values ('delegation_revoquee', p_auteur, p_auteur_libelle, v.id_delegataire, p_auteur, p_id);
  return jsonb_build_object('ok', true);
end $$;

-- Trace d'une tentative refusée (recommandé, rgpd §6.1) : jamais de commentaire, jamais de valeur libre.
create or replace function public.tracer_tentative_absence(
  p_auteur integer, p_auteur_libelle text, p_demande uuid, p_raison text
) returns void
language sql security definer set search_path = public as $$
  insert into public.journal_absences (evenement, auteur_id, auteur_libelle, demande_id, detail)
  values ('tentative_refusee', p_auteur, p_auteur_libelle, p_demande, left(p_raison, 120));
$$;

-- -----------------------------------------------------------------------------
-- RLS (P-05) et droits
-- -----------------------------------------------------------------------------
alter table public.types_absence       enable row level security;
alter table public.jours_feries        enable row level security;
alter table public.rh_designes         enable row level security;
alter table public.demandes_absence    enable row level security;
alter table public.delegations_absences enable row level security;
alter table public.journal_absences    enable row level security;

-- Référentiels : lisibles par une personne connectée et active ; jamais modifiables.
create policy types_absence_lecture on public.types_absence for select to authenticated using (public.moi_actif() is not null);
create policy jours_feries_lecture on public.jours_feries for select to authenticated using (public.moi_actif() is not null);
create policy rh_designes_lecture on public.rh_designes for select to authenticated using (public.moi_actif() is not null);

-- Demandes : l'intéressé lit les siennes (brouillons compris) ; un RH_ADMIN actif lit toutes les demandes envoyées.
-- Un MANAGER n'a AUCUNE politique : il ne lit que ses propres lignes, comme tout collaborateur (PA-06, CT-ABS-18).
create policy demandes_lecture_soi on public.demandes_absence
  for select to authenticated using (id_collaborateur = public.moi_actif());
create policy demandes_lecture_rh on public.demandes_absence
  for select to authenticated using (public.est_rh_admin_actif() and statut <> 'brouillon');

create policy delegations_lecture_rh on public.delegations_absences
  for select to authenticated using (public.est_rh_admin_actif());
create policy journal_absences_lecture_rh on public.journal_absences
  for select to authenticated using (public.est_rh_admin_actif());

revoke all on public.types_absence, public.jours_feries, public.rh_designes, public.demandes_absence,
  public.delegations_absences, public.journal_absences from anon;
revoke insert, update, delete on public.types_absence, public.jours_feries, public.rh_designes, public.demandes_absence,
  public.delegations_absences, public.journal_absences from authenticated;

-- Fonctions : appelables par le serveur (clé de service) seulement, jamais depuis le navigateur.
revoke all on function public.chevauchement_absence(integer, date, date, boolean, boolean, uuid) from public, anon, authenticated;
revoke all on function public.envoyer_absence(integer, text, text, date, date, boolean, boolean, text, numeric, text, uuid) from public, anon, authenticated;
revoke all on function public.decider_absence(uuid, integer, text, text, numeric, text, text, integer, uuid) from public, anon, authenticated;
revoke all on function public.annuler_absence(uuid, integer, text, text, text) from public, anon, authenticated;
revoke all on function public.creer_delegation(integer, integer, date, date, text) from public, anon, authenticated;
revoke all on function public.revoquer_delegation(uuid, integer, text) from public, anon, authenticated;
revoke all on function public.tracer_tentative_absence(integer, text, uuid, text) from public, anon, authenticated;
grant execute on function public.chevauchement_absence(integer, date, date, boolean, boolean, uuid) to service_role;
grant execute on function public.envoyer_absence(integer, text, text, date, date, boolean, boolean, text, numeric, text, uuid) to service_role;
grant execute on function public.decider_absence(uuid, integer, text, text, numeric, text, text, integer, uuid) to service_role;
grant execute on function public.annuler_absence(uuid, integer, text, text, text) to service_role;
grant execute on function public.creer_delegation(integer, integer, date, date, text) to service_role;
grant execute on function public.revoquer_delegation(uuid, integer, text) to service_role;
grant execute on function public.tracer_tentative_absence(integer, text, uuid, text) to service_role;
