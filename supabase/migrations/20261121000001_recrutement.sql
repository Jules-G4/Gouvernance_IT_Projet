-- =============================================================================
-- Module B : Recrutement (offres, candidatures, entretiens, onboarding, journal) et stockage privé des CV
-- Règles : docs/regles/module-b-recrutement.md (RG-REC-01 à 48) ; droits : docs/rgpd/module-b-recrutement.md et
-- matrice-droits.md partie 7 ; décisions D-071, D-080, D-081.
--
-- Principes (identiques aux absences) :
--  * RLS activée dès la création de CHAQUE table (P-05). AUCUNE écriture directe pour un utilisateur connecté :
--    le serveur écrit avec la clé de service, APRÈS avoir contrôlé session, rôle, statut actif, vue et rattachement à
--    l'offre (D-049, QRB-01). Les fonctions ci-dessous changent colonne, historique et journal EN UNE SEULE opération.
--  * Lecture directe (défense en profondeur) : RH_ADMIN actif, ou MANAGER actif rattaché à l'offre. Jamais la ligne
--    hiérarchique (RG-REC-08). Les notes sont dans leur PROPRE table (RG-REC-20).
--  * Historique, notes et journal : non modifiables ni supprimables, même avec la clé de service (RG-REC-14, 20).
--  * Aucune donnée de candidat (nom, e-mail, téléphone, texte de note ou de commentaire) dans le journal (RG-REC-40).
--  * Temps réel non activé sur ces tables (aucune publication supabase_realtime).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Offres d'emploi (RG-REC-01 à 08)
-- -----------------------------------------------------------------------------
create table public.offres_emploi (
  id                    uuid primary key default gen_random_uuid(),   -- identifiant opaque
  intitule              text not null check (char_length(intitule) between 1 and 100),
  code_service          text check (code_service in ('RH','IT','COMPTA','VENTES','LOG','MKT','JUR','DIR','ACHAT')),
  type_contrat          text check (type_contrat in ('CDI','CDD','Alternance','Stage','Freelance')),
  niveau_classification text check (niveau_classification in
                          ('Employé N1','Employé N2','Employé N3','TAM N1','TAM N2','TAM N3','Cadre','Cadre confirmé','Cadre dirigeant')),
  description           text check (description is null or char_length(description) <= 2000),
  profil_recherche      text check (profil_recherche is null or char_length(profil_recherche) <= 2000),
  competences           text[] not null default '{}' check (cardinality(competences) <= 20),
  poste_reference       text check (poste_reference is null or char_length(poste_reference) <= 255),
  id_manager            integer,
  statut                text not null default 'brouillon' check (statut in ('brouillon','publiee','pourvue','annulee')),
  date_publication      date,
  date_cloture          date,
  cree_le               timestamptz not null default now(),
  cree_par              integer,
  modifie_le            timestamptz not null default now(),
  check (date_publication is null or date_cloture is null or date_cloture >= date_publication)
);
create index offres_emploi_manager_idx on public.offres_emploi (id_manager);

-- -----------------------------------------------------------------------------
-- Candidatures (cartes du Kanban) : RG-REC-09 à 22. Données limitées à la liste de RG-REC-17.
-- -----------------------------------------------------------------------------
create table public.candidatures (
  id                uuid primary key default gen_random_uuid(),   -- identifiant opaque (PB-03)
  offre_id          uuid not null references public.offres_emploi(id),
  nom               text not null check (char_length(nom) between 1 and 100),
  prenom            text not null check (char_length(prenom) between 1 and 100),
  email             text not null check (char_length(email) <= 255),
  telephone         text check (telephone is null or char_length(telephone) <= 20),
  source            text not null check (source in ('LinkedIn','Indeed','Candidature spontanée','Cooptation','Autre')),
  date_candidature  date not null,
  competences       text[] not null default '{}' check (cardinality(competences) <= 20),
  colonne           text not null default 'Nouveau' check (colonne in
                      ('Nouveau','Présélectionné','Entretien planifié','Offre envoyée','Intégré','Refusé')),
  motif_refus       text check (motif_refus is null or motif_refus in
                      ('Profil ne correspondant pas au poste','Compétences insuffisantes','Autre candidat retenu',
                       'Désistement du candidat','Prétentions salariales incompatibles','Autre','Poste pourvu ou offre annulée')),
  commentaire_refus text check (commentaire_refus is null or char_length(commentaire_refus) <= 255),
  refuse_le         timestamptz,
  integre_le        timestamptz,
  date_arrivee      date,
  cv_type           text check (cv_type in ('pdf','lien')),
  cv_chemin         text,           -- nom généré par le serveur (jamais le nom d'origine)
  cv_nom            text check (cv_nom is null or char_length(cv_nom) <= 100),
  cv_lien           text check (cv_lien is null or char_length(cv_lien) <= 255),
  cree_le           timestamptz not null default now(),
  cree_par          integer
);
create unique index candidatures_email_offre on public.candidatures (offre_id, lower(email));   -- RG-REC-16
create index candidatures_offre_idx on public.candidatures (offre_id, colonne);

-- Historique des étapes : non modifiable (RG-REC-14)
create table public.historique_candidature (
  id               bigint generated always as identity primary key,
  candidature_id   uuid not null references public.candidatures(id),
  cree_le          timestamptz not null default now(),
  evenement        text not null check (evenement in ('creation','avance','retour','refus','integration','cloture_auto')),
  colonne_depart   text,
  colonne_arrivee  text not null,
  auteur_id        integer,
  auteur_libelle   text not null,
  motif            text,
  commentaire      text check (commentaire is null or char_length(commentaire) <= 255)
);
create index historique_candidature_idx on public.historique_candidature (candidature_id, id);

-- Notes d'entretien : table SÉPARÉE, règle plus stricte (RG-REC-20)
create table public.notes_candidature (
  id               uuid primary key default gen_random_uuid(),
  candidature_id   uuid not null references public.candidatures(id),
  entretien_id     uuid,
  texte            text not null check (char_length(texte) between 1 and 2000),
  cree_le          timestamptz not null default now(),
  auteur_id        integer,
  auteur_libelle   text not null
);
create index notes_candidature_idx on public.notes_candidature (candidature_id, cree_le);

-- Entretiens (RG-REC-23 à 26)
create table public.entretiens_recrutement (
  id               uuid primary key default gen_random_uuid(),
  candidature_id   uuid not null references public.candidatures(id),
  type_entretien   text not null check (type_entretien in ('Téléphonique','Visio','Présentiel')),
  debut            timestamptz not null,
  duree_minutes    integer not null check (duree_minutes between 15 and 240 and duree_minutes % 15 = 0),
  interlocuteurs   integer[] not null check (cardinality(interlocuteurs) between 1 and 5),
  statut           text not null default 'planifie' check (statut in ('planifie','realise','annule')),
  cree_le          timestamptz not null default now(),
  cree_par         integer
);
create index entretiens_recrutement_idx on public.entretiens_recrutement (candidature_id, debut);

-- Fiche d'onboarding (RG-REC-30 à 34) : une seule par candidature, un seul collaborateur au plus
create table public.onboardings (
  id                    uuid primary key default gen_random_uuid(),
  candidature_id        uuid not null unique references public.candidatures(id),
  date_arrivee          date not null,
  integre_le            timestamptz not null default now(),
  niveau_retenu         text,                       -- niveau du formulaire de création (RG-REC-32 point 7)
  id_collaborateur      integer unique,             -- lien durable par identifiant (RG-REC-34 point 4)
  collaborateur_cree_le timestamptz,
  collaborateur_cree_par integer,
  collaborateur_cree_par_libelle text
);

create table public.taches_onboarding (
  onboarding_id    uuid not null references public.onboardings(id),
  numero           integer not null check (numero between 1 and 6),
  cochee           boolean not null default false,
  coche_le         timestamptz,
  coche_par        integer,
  coche_par_libelle text,
  primary key (onboarding_id, numero)
);

-- Journal du module (RG-REC-40) : jamais de nom, d'e-mail, de téléphone ni de texte libre
create table public.journal_recrutement (
  id               bigint generated always as identity primary key,
  cree_le          timestamptz not null default now(),
  evenement        text not null check (evenement in (
                     'offre_creee','offre_modifiee','offre_publiee','offre_annulee','offre_reaffectee','candidature_creee',
                     'mouvement','refus','cloture_auto','note_ajoutee','entretien_planifie','entretien_realise','entretien_annule',
                     'integre','tache_cochee','tache_decochee','arrivee_corrigee','collaborateur_cree','export_pdf','cv_modifie','acces_refuse')),
  auteur_id        integer,
  auteur_libelle   text not null,
  offre_id         uuid,
  candidature_id   uuid,
  ancienne_valeur  text check (ancienne_valeur is null or char_length(ancienne_valeur) <= 120),
  nouvelle_valeur  text check (nouvelle_valeur is null or char_length(nouvelle_valeur) <= 120),
  detail           text check (detail is null or char_length(detail) <= 120)
);

-- Immuabilité (même avec la clé de service)
create trigger historique_candidature_immuable before update or delete on public.historique_candidature
  for each row execute function public.interdire_modification();
create trigger notes_candidature_immuables before update or delete on public.notes_candidature
  for each row execute function public.interdire_modification();
create trigger journal_recrutement_immuable before update or delete on public.journal_recrutement
  for each row execute function public.interdire_modification();

-- Une offre n'est jamais supprimée ; une candidature non plus (RG-REC-01, 48)
create or replace function public.rec_interdire_suppression() returns trigger language plpgsql as $$
begin raise exception 'Suppression interdite (%).', tg_table_name; end $$;
create trigger offres_emploi_sans_suppression before delete on public.offres_emploi
  for each row execute function public.rec_interdire_suppression();
create trigger candidatures_sans_suppression before delete on public.candidatures
  for each row execute function public.rec_interdire_suppression();

-- Une offre Pourvue ou Annulée est figée (RG-REC-02)
create or replace function public.rec_proteger_offre() returns trigger language plpgsql as $$
begin
  if old.statut in ('pourvue','annulee') then raise exception 'Offre figée.'; end if;
  if old.statut = 'publiee' and new.statut = 'brouillon' then raise exception 'Dépublication interdite.'; end if;
  if old.date_publication is not null and new.date_publication is distinct from old.date_publication then
    raise exception 'Date de publication non modifiable.';
  end if;
  return new;
end $$;
create trigger offres_emploi_protegees before update on public.offres_emploi
  for each row execute function public.rec_proteger_offre();

-- Une carte « Intégré » ou « Refusé » ne change plus de colonne (RG-REC-11)
create or replace function public.rec_proteger_candidature() returns trigger language plpgsql as $$
begin
  if old.colonne in ('Intégré','Refusé') and new.colonne <> old.colonne then raise exception 'Colonne finale.'; end if;
  if old.colonne in ('Intégré','Refusé') and (new.nom, new.prenom, new.email, new.source, new.date_candidature)
       is distinct from (old.nom, old.prenom, old.email, old.source, old.date_candidature) then
    raise exception 'Carte en lecture seule.';
  end if;
  return new;
end $$;
create trigger candidatures_protegees before update on public.candidatures
  for each row execute function public.rec_proteger_candidature();

-- -----------------------------------------------------------------------------
-- Fonctions (security definer, clé de service uniquement)
-- -----------------------------------------------------------------------------
create or replace function public.rec_journaliser(
  p_evenement text, p_auteur integer, p_libelle text, p_offre uuid, p_carte uuid,
  p_ancienne text default null, p_nouvelle text default null, p_detail text default null
) returns void language sql security definer set search_path = public as $$
  insert into public.journal_recrutement (evenement, auteur_id, auteur_libelle, offre_id, candidature_id, ancienne_valeur, nouvelle_valeur, detail)
  values (p_evenement, p_auteur, p_libelle, p_offre, p_carte, left(p_ancienne, 120), left(p_nouvelle, 120), left(p_detail, 120));
$$;

-- Trace d'une action refusée ou d'un export : jamais de donnée de candidat
create or replace function public.rec_tracer(
  p_evenement text, p_auteur integer, p_libelle text, p_offre uuid, p_carte uuid, p_detail text
) returns void language sql security definer set search_path = public as $$
  select public.rec_journaliser(p_evenement, p_auteur, p_libelle, p_offre, p_carte, null, null, p_detail);
$$;

-- Enregistrer une offre (création en brouillon ou modification) : RG-REC-01, 05, 06
create or replace function public.rec_enregistrer_offre(p_id uuid, p_v jsonb, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.offres_emploi; nouveau_id uuid;
        comp text[];
begin
  comp := coalesce((select array_agg(x) from jsonb_array_elements_text(coalesce(p_v->'competences', '[]'::jsonb)) x), '{}');
  if p_id is null then
    insert into public.offres_emploi (intitule, code_service, type_contrat, niveau_classification, description, profil_recherche,
                                      competences, poste_reference, id_manager, date_cloture, cree_par)
    values (p_v->>'intitule', p_v->>'code_service', p_v->>'type_contrat', p_v->>'niveau_classification', p_v->>'description',
            p_v->>'profil_recherche', comp, p_v->>'poste_reference', nullif(p_v->>'id_manager','')::integer,
            nullif(p_v->>'date_cloture','')::date, p_auteur)
    returning id into nouveau_id;
    perform public.rec_journaliser('offre_creee', p_auteur, p_libelle, nouveau_id, null);
    return jsonb_build_object('ok', true, 'id', nouveau_id);
  end if;
  select * into o from public.offres_emploi where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if o.statut in ('pourvue','annulee') then return jsonb_build_object('ok', false, 'code', 'REC_OFFRE_FIGEE'); end if;
  update public.offres_emploi set
    intitule = p_v->>'intitule', code_service = p_v->>'code_service', type_contrat = p_v->>'type_contrat',
    niveau_classification = p_v->>'niveau_classification', description = p_v->>'description',
    profil_recherche = p_v->>'profil_recherche', competences = comp, poste_reference = p_v->>'poste_reference',
    id_manager = nullif(p_v->>'id_manager','')::integer, date_cloture = nullif(p_v->>'date_cloture','')::date,
    modifie_le = now()
  where id = p_id;
  perform public.rec_journaliser('offre_modifiee', p_auteur, p_libelle, p_id, null, o.date_cloture::text, p_v->>'date_cloture',
                                 case when o.code_service is distinct from p_v->>'code_service' then 'service '||coalesce(o.code_service,'-')||' > '||coalesce(p_v->>'code_service','-') end);
  if o.id_manager is distinct from nullif(p_v->>'id_manager','')::integer then
    perform public.rec_journaliser('offre_reaffectee', p_auteur, p_libelle, p_id, null, o.id_manager::text, p_v->>'id_manager');
  end if;
  return jsonb_build_object('ok', true, 'id', p_id);
end $$;

-- Publier : le contrôle des champs obligatoires est refait ici (défense en profondeur)
create or replace function public.rec_publier_offre(p_id uuid, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.offres_emploi;
begin
  select * into o from public.offres_emploi where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if o.statut <> 'brouillon' then return jsonb_build_object('ok', false, 'code', 'REC_TRANSITION_OFFRE'); end if;
  if o.code_service is null or o.type_contrat is null or o.niveau_classification is null or o.description is null
     or o.profil_recherche is null or cardinality(o.competences) = 0 or o.id_manager is null or o.date_cloture is null then
    return jsonb_build_object('ok', false, 'code', 'REC_CHAMPS_MANQUANTS');
  end if;
  if o.date_cloture < public.date_du_jour_paris() then return jsonb_build_object('ok', false, 'code', 'REC_CLOTURE_AVANT_PUBLICATION'); end if;
  if not exists (select 1 from public.collaborateurs c where c.id_collaborateur = o.id_manager and c.profil_acces = 'MANAGER'
                 and public.est_actif(c.date_embauche, c.date_fin_contrat)) then
    return jsonb_build_object('ok', false, 'code', 'REC_MANAGER_INVALIDE');
  end if;
  update public.offres_emploi set statut = 'publiee', date_publication = public.date_du_jour_paris(), modifie_le = now() where id = p_id;
  perform public.rec_journaliser('offre_publiee', p_auteur, p_libelle, p_id, null, 'brouillon', 'publiee');
  return jsonb_build_object('ok', true);
end $$;

-- Clôturer les cartes encore actives d'une offre (RG-REC-15)
create or replace function public.rec_cloturer_cartes(p_offre uuid, p_auteur integer, p_libelle text, p_sauf uuid)
returns integer language plpgsql security definer set search_path = public as $$
declare c record; n integer := 0;
begin
  for c in select id, colonne from public.candidatures
            where offre_id = p_offre and colonne in ('Nouveau','Présélectionné','Entretien planifié','Offre envoyée')
              and (p_sauf is null or id <> p_sauf) for update loop
    update public.candidatures set colonne = 'Refusé', motif_refus = 'Poste pourvu ou offre annulée', refuse_le = now() where id = c.id;
    update public.entretiens_recrutement set statut = 'annule' where candidature_id = c.id and statut = 'planifie';
    insert into public.historique_candidature (candidature_id, evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle, motif)
    values (c.id, 'cloture_auto', c.colonne, 'Refusé', null, 'Système (déclenché par ' || p_libelle || ')', 'Poste pourvu ou offre annulée');
    perform public.rec_journaliser('cloture_auto', p_auteur, p_libelle, p_offre, c.id, c.colonne, 'Refusé', 'REC_POSTE_POURVU');
    n := n + 1;
  end loop;
  return n;
end $$;

create or replace function public.rec_annuler_offre(p_id uuid, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.offres_emploi; n integer;
begin
  select * into o from public.offres_emploi where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if o.statut not in ('brouillon','publiee') then return jsonb_build_object('ok', false, 'code', 'REC_TRANSITION_OFFRE'); end if;
  update public.offres_emploi set statut = 'annulee', modifie_le = now() where id = p_id;
  n := public.rec_cloturer_cartes(p_id, p_auteur, p_libelle, null);
  perform public.rec_journaliser('offre_annulee', p_auteur, p_libelle, p_id, null, o.statut, 'annulee');
  return jsonb_build_object('ok', true, 'cartes_closes', n);
end $$;

-- Saisir une candidature (RG-REC-10, 16)
create or replace function public.rec_creer_candidature(
  p_offre uuid, p_nom text, p_prenom text, p_email text, p_tel text, p_source text, p_date date, p_competences text[],
  p_auteur integer, p_libelle text
) returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.offres_emploi; nouveau uuid;
begin
  select * into o from public.offres_emploi where id = p_offre for update;
  if not found or o.statut <> 'publiee' then return jsonb_build_object('ok', false, 'code', 'REC_OFFRE_NON_PUBLIEE'); end if;
  if p_date > public.date_du_jour_paris() then return jsonb_build_object('ok', false, 'code', 'REC_DATE_FUTURE'); end if;
  if p_date < o.date_publication then return jsonb_build_object('ok', false, 'code', 'REC_AVANT_PUBLICATION'); end if;
  if exists (select 1 from public.candidatures where offre_id = p_offre and lower(email) = lower(p_email)) then
    return jsonb_build_object('ok', false, 'code', 'REC_DOUBLON');
  end if;
  insert into public.candidatures (offre_id, nom, prenom, email, telephone, source, date_candidature, competences, cree_par)
  values (p_offre, p_nom, p_prenom, p_email, p_tel, p_source, p_date, coalesce(p_competences, '{}'), p_auteur)
  returning id into nouveau;
  insert into public.historique_candidature (candidature_id, evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle)
  values (nouveau, 'creation', null, 'Nouveau', p_auteur, p_libelle);
  perform public.rec_journaliser('candidature_creee', p_auteur, p_libelle, p_offre, nouveau, null, null, p_source);
  return jsonb_build_object('ok', true, 'id', nouveau,
    'cloture_depassee', o.date_cloture is not null and public.date_du_jour_paris() > o.date_cloture);
end $$;

-- Déplacer une carte : toutes les transitions de RG-REC-11, 12, 13, 28, 29 (tout ou rien, une seule réussit)
create or replace function public.rec_deplacer(
  p_carte uuid, p_depuis text, p_vers text, p_auteur integer, p_libelle text, p_est_rh boolean,
  p_motif text, p_commentaire text, p_date_arrivee date
) returns jsonb language plpgsql security definer set search_path = public as $$
declare
  c public.candidatures; o public.offres_emploi;
  actives constant text[] := array['Nouveau','Présélectionné','Entretien planifié','Offre envoyée'];
  i_dep integer; i_vers integer; ev text; onb uuid; n integer;
begin
  select * into c from public.candidatures where id = p_carte for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  select * into o from public.offres_emploi where id = c.offre_id for update;
  if c.colonne in ('Intégré','Refusé') then return jsonb_build_object('ok', false, 'code', 'REC_COLONNE_FINALE'); end if;
  if c.colonne <> p_depuis then return jsonb_build_object('ok', false, 'code', 'REC_DEPLACEE'); end if;
  if o.statut <> 'publiee' then return jsonb_build_object('ok', false, 'code', 'REC_OFFRE_FERMEE'); end if;
  if p_vers = c.colonne then return jsonb_build_object('ok', true, 'sans_effet', true); end if;
  if p_vers not in ('Nouveau','Présélectionné','Entretien planifié','Offre envoyée','Intégré','Refusé') then
    return jsonb_build_object('ok', false, 'code', 'REC_COLONNE_INCONNUE');
  end if;

  if p_vers = 'Refusé' then
    if p_motif is null or p_motif not in ('Profil ne correspondant pas au poste','Compétences insuffisantes','Autre candidat retenu',
         'Désistement du candidat','Prétentions salariales incompatibles','Autre') then
      return jsonb_build_object('ok', false, 'code', 'REC_MOTIF_REQUIS');
    end if;
    if p_commentaire is not null and char_length(p_commentaire) > 255 then return jsonb_build_object('ok', false, 'code', 'REC_COMMENTAIRE_LONG'); end if;
    update public.candidatures set colonne = 'Refusé', motif_refus = p_motif, commentaire_refus = nullif(p_commentaire, ''), refuse_le = now() where id = p_carte;
    update public.entretiens_recrutement set statut = 'annule' where candidature_id = p_carte and statut = 'planifie';
    insert into public.historique_candidature (candidature_id, evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle, motif, commentaire)
    values (p_carte, 'refus', c.colonne, 'Refusé', p_auteur, p_libelle, p_motif, nullif(p_commentaire, ''));
    perform public.rec_journaliser('refus', p_auteur, p_libelle, c.offre_id, p_carte, c.colonne, 'Refusé', left(p_motif, 120));
    return jsonb_build_object('ok', true, 'refuse_le', (select refuse_le from public.candidatures where id = p_carte));
  end if;

  if p_vers = 'Intégré' then
    if not p_est_rh then return jsonb_build_object('ok', false, 'code', 'REC_RESERVE_RH'); end if;
    if c.colonne <> 'Offre envoyée' then return jsonb_build_object('ok', false, 'code', 'REC_SAUT_COLONNE'); end if;
    if p_date_arrivee is null then return jsonb_build_object('ok', false, 'code', 'REC_ARRIVEE_MANQUANTE'); end if;
    if p_date_arrivee < public.date_du_jour_paris() then return jsonb_build_object('ok', false, 'code', 'REC_ARRIVEE_PASSEE'); end if;
    update public.candidatures set colonne = 'Intégré', integre_le = now(), date_arrivee = p_date_arrivee where id = p_carte;
    insert into public.onboardings (candidature_id, date_arrivee) values (p_carte, p_date_arrivee) returning id into onb;
    insert into public.taches_onboarding (onboarding_id, numero) select onb, g from generate_series(1, 6) g;
    update public.offres_emploi set statut = 'pourvue', modifie_le = now() where id = c.offre_id;
    insert into public.historique_candidature (candidature_id, evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle)
    values (p_carte, 'integration', c.colonne, 'Intégré', p_auteur, p_libelle);
    n := public.rec_cloturer_cartes(c.offre_id, p_auteur, p_libelle, p_carte);
    perform public.rec_journaliser('integre', p_auteur, p_libelle, c.offre_id, p_carte, c.colonne, 'Intégré', 'arrivee ' || p_date_arrivee::text);
    return jsonb_build_object('ok', true, 'onboarding', onb, 'cartes_closes', n);
  end if;

  i_dep := array_position(actives, c.colonne);
  i_vers := array_position(actives, p_vers);
  if i_vers > i_dep + 1 then return jsonb_build_object('ok', false, 'code', 'REC_SAUT_COLONNE'); end if;
  if i_vers < i_dep - 1 then return jsonb_build_object('ok', false, 'code', 'REC_RECUL_MULTIPLE'); end if;
  if p_vers = 'Offre envoyée' or c.colonne = 'Offre envoyée' then
    if not p_est_rh then return jsonb_build_object('ok', false, 'code', 'REC_RESERVE_RH'); end if;
  end if;
  if i_vers > i_dep then
    ev := 'avance';
    if p_vers = 'Entretien planifié' and not exists (select 1 from public.entretiens_recrutement where candidature_id = p_carte and statut = 'planifie') then
      return jsonb_build_object('ok', false, 'code', 'REC_ENTRETIEN_REQUIS');
    end if;
  else
    ev := 'retour';
    if c.colonne = 'Entretien planifié' and exists
       (select 1 from public.entretiens_recrutement where candidature_id = p_carte and statut = 'planifie' and debut > now()) then
      return jsonb_build_object('ok', false, 'code', 'REC_ENTRETIEN_A_VENIR');
    end if;
  end if;
  update public.candidatures set colonne = p_vers where id = p_carte;
  insert into public.historique_candidature (candidature_id, evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle)
  values (p_carte, ev, c.colonne, p_vers, p_auteur, p_libelle);
  perform public.rec_journaliser('mouvement', p_auteur, p_libelle, c.offre_id, p_carte, c.colonne, p_vers);
  return jsonb_build_object('ok', true);
end $$;

-- Notes d'entretien (RG-REC-20) : ajoutées, jamais modifiées ; le texte n'est jamais copié dans le journal
create or replace function public.rec_ajouter_note(p_carte uuid, p_entretien uuid, p_texte text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.candidatures;
begin
  select * into c from public.candidatures where id = p_carte for share;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if c.colonne in ('Intégré','Refusé') then return jsonb_build_object('ok', false, 'code', 'REC_CARTE_FERMEE'); end if;
  if p_texte is null or char_length(btrim(p_texte)) = 0 then return jsonb_build_object('ok', false, 'code', 'REC_NOTE_VIDE'); end if;
  if char_length(p_texte) > 2000 then return jsonb_build_object('ok', false, 'code', 'REC_NOTE_LONGUE'); end if;
  if p_entretien is not null and not exists (select 1 from public.entretiens_recrutement where id = p_entretien and candidature_id = p_carte) then
    return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE');
  end if;
  insert into public.notes_candidature (candidature_id, entretien_id, texte, auteur_id, auteur_libelle)
  values (p_carte, p_entretien, p_texte, p_auteur, p_libelle);
  perform public.rec_journaliser('note_ajoutee', p_auteur, p_libelle, c.offre_id, p_carte, null, null, 'longueur ' || char_length(p_texte));
  return jsonb_build_object('ok', true);
end $$;

-- CV : enregistrer la référence (le fichier est déjà dans l'espace privé) ; renvoie l'ancien chemin à supprimer
create or replace function public.rec_definir_cv(p_carte uuid, p_type text, p_chemin text, p_nom text, p_lien text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.candidatures;
begin
  select * into c from public.candidatures where id = p_carte for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if c.colonne in ('Intégré','Refusé') then return jsonb_build_object('ok', false, 'code', 'REC_CARTE_FERMEE'); end if;
  update public.candidatures set cv_type = p_type, cv_chemin = p_chemin, cv_nom = p_nom, cv_lien = p_lien where id = p_carte;
  perform public.rec_journaliser('cv_modifie', p_auteur, p_libelle, c.offre_id, p_carte, null, null, p_type);
  return jsonb_build_object('ok', true, 'ancien_chemin', c.cv_chemin);
end $$;

-- Entretiens (RG-REC-23, 25)
create or replace function public.rec_planifier_entretien(
  p_carte uuid, p_type text, p_debut timestamptz, p_duree integer, p_interlocuteurs integer[], p_auteur integer, p_libelle text
) returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.candidatures; o public.offres_emploi; nouveau uuid;
begin
  select * into c from public.candidatures where id = p_carte for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  select * into o from public.offres_emploi where id = c.offre_id;
  if c.colonne in ('Intégré','Refusé') then return jsonb_build_object('ok', false, 'code', 'REC_CARTE_FERMEE'); end if;
  if o.statut <> 'publiee' then return jsonb_build_object('ok', false, 'code', 'REC_OFFRE_FERMEE'); end if;
  if p_debut <= now() then return jsonb_build_object('ok', false, 'code', 'REC_INSTANT_PASSE'); end if;
  if p_duree is null or p_duree < 15 or p_duree > 240 or p_duree % 15 <> 0 then return jsonb_build_object('ok', false, 'code', 'REC_DUREE'); end if;
  if p_interlocuteurs is null or cardinality(p_interlocuteurs) < 1 or cardinality(p_interlocuteurs) > 5
     or (select count(distinct x) from unnest(p_interlocuteurs) x) <> cardinality(p_interlocuteurs) then
    return jsonb_build_object('ok', false, 'code', 'REC_INTERLOCUTEURS');
  end if;
  if (select count(*) from public.collaborateurs where id_collaborateur = any(p_interlocuteurs)
        and public.est_actif(date_embauche, date_fin_contrat)) <> cardinality(p_interlocuteurs) then
    return jsonb_build_object('ok', false, 'code', 'REC_INTERLOCUTEURS');
  end if;
  insert into public.entretiens_recrutement (candidature_id, type_entretien, debut, duree_minutes, interlocuteurs, cree_par)
  values (p_carte, p_type, p_debut, p_duree, p_interlocuteurs, p_auteur) returning id into nouveau;
  perform public.rec_journaliser('entretien_planifie', p_auteur, p_libelle, c.offre_id, p_carte, null, null,
    p_type || ' ' || (p_debut at time zone 'Europe/Paris')::text || ' interlocuteurs ' || array_to_string(p_interlocuteurs, ','));
  return jsonb_build_object('ok', true, 'id', nouveau);
end $$;

create or replace function public.rec_statut_entretien(p_id uuid, p_statut text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens_recrutement; c public.candidatures;
begin
  select * into e from public.entretiens_recrutement where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  select * into c from public.candidatures where id = e.candidature_id;
  if e.statut <> 'planifie' or p_statut not in ('realise','annule') then return jsonb_build_object('ok', false, 'code', 'REC_TRANSITION_ENTRETIEN'); end if;
  if c.colonne in ('Intégré','Refusé') then return jsonb_build_object('ok', false, 'code', 'REC_CARTE_FERMEE'); end if;
  if p_statut = 'realise' and e.debut > now() then return jsonb_build_object('ok', false, 'code', 'REC_PAS_COMMENCE'); end if;
  update public.entretiens_recrutement set statut = p_statut where id = p_id;
  perform public.rec_journaliser(case when p_statut = 'realise' then 'entretien_realise' else 'entretien_annule' end,
                                 p_auteur, p_libelle, c.offre_id, c.id, 'planifie', p_statut);
  return jsonb_build_object('ok', true);
end $$;

-- Onboarding : cocher et décocher (RG-REC-31). p_date_min : première date possible pour la tâche 6 (null = aucune)
create or replace function public.rec_cocher_tache(p_onboarding uuid, p_numero integer, p_cochee boolean, p_est_rh boolean,
                                                   p_date_min date, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ob public.onboardings; c public.candidatures;
begin
  select * into ob from public.onboardings where id = p_onboarding for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if p_numero < 1 or p_numero > 6 then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if p_numero = 1 and not p_est_rh then return jsonb_build_object('ok', false, 'code', 'REC_TACHE_RESERVEE_RH'); end if;
  if p_numero = 6 and p_cochee and p_date_min is not null and public.date_du_jour_paris() < p_date_min then
    return jsonb_build_object('ok', false, 'code', 'REC_TACHE_A_VENIR');
  end if;
  select * into c from public.candidatures where id = ob.candidature_id;
  update public.taches_onboarding set cochee = p_cochee,
    coche_le = case when p_cochee then now() end, coche_par = case when p_cochee then p_auteur end,
    coche_par_libelle = case when p_cochee then p_libelle end
  where onboarding_id = p_onboarding and numero = p_numero;
  perform public.rec_journaliser(case when p_cochee then 'tache_cochee' else 'tache_decochee' end, p_auteur, p_libelle, c.offre_id, c.id,
                                 null, null, 'tache ' || p_numero);
  return jsonb_build_object('ok', true);
end $$;

-- Corriger la date d'arrivée (RG-REC-28 point 4) ; met à jour la fiche collaborateur tant que l'arrivée n'est pas atteinte
create or replace function public.rec_corriger_arrivee(p_onboarding uuid, p_date date, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ob public.onboardings; c public.candidatures;
begin
  select * into ob from public.onboardings where id = p_onboarding for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if p_date is null or p_date < public.date_du_jour_paris() then return jsonb_build_object('ok', false, 'code', 'REC_ARRIVEE_PASSEE'); end if;
  if ob.id_collaborateur is not null and ob.date_arrivee <= public.date_du_jour_paris() then
    return jsonb_build_object('ok', false, 'code', 'REC_ARRIVEE_ATTEINTE');
  end if;
  select * into c from public.candidatures where id = ob.candidature_id;
  update public.onboardings set date_arrivee = p_date where id = p_onboarding;
  update public.candidatures set date_arrivee = p_date where id = c.id;
  if ob.id_collaborateur is not null then
    update public.collaborateurs set date_embauche = p_date, modifie_le = now() where id_collaborateur = ob.id_collaborateur;
  end if;
  perform public.rec_journaliser('arrivee_corrigee', p_auteur, p_libelle, c.offre_id, c.id, ob.date_arrivee::text, p_date::text);
  return jsonb_build_object('ok', true, 'ancienne', ob.date_arrivee, 'collaborateur', ob.id_collaborateur);
end $$;

-- Créer le collaborateur (D-071, RG-REC-34, 42 à 46) : fiche, lien et traces ensemble ou pas du tout.
-- Le compte de connexion (auth.users) est créé par le serveur juste avant et passé ici ; en cas d'échec il est supprimé.
create or replace function public.rec_creer_collaborateur(p_onboarding uuid, p_auth uuid, p_v jsonb, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ob public.onboardings; c public.candidatures; o public.offres_emploi; nid integer;
begin
  perform pg_advisory_xact_lock(7101);
  select * into ob from public.onboardings where id = p_onboarding for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if ob.id_collaborateur is not null then return jsonb_build_object('ok', false, 'code', 'REC_DEJA_CREE', 'id', ob.id_collaborateur); end if;
  select * into c from public.candidatures where id = ob.candidature_id;
  if c.colonne <> 'Intégré' then return jsonb_build_object('ok', false, 'code', 'REC_NON_INTEGRE'); end if;
  select * into o from public.offres_emploi where id = c.offre_id;
  if exists (select 1 from public.collaborateurs where lower(email) = lower(p_v->>'email')) then
    return jsonb_build_object('ok', false, 'code', 'REC_EMAIL_PRIS');
  end if;
  if nullif(p_v->>'id_manager','') is not null and not exists
     (select 1 from public.collaborateurs m where m.id_collaborateur = (p_v->>'id_manager')::integer and m.profil_acces = 'MANAGER'
        and public.est_actif(m.date_embauche, m.date_fin_contrat)) then
    return jsonb_build_object('ok', false, 'code', 'REC_MANAGER_INVALIDE');
  end if;
  select coalesce(max(id_collaborateur), 1100) + 1 into nid from public.collaborateurs;
  insert into public.collaborateurs (id_collaborateur, nom, prenom, email, date_naissance, date_embauche, type_contrat, code_service,
     intitule_poste, niveau_classification, categorie, salaire_brut_mensuel, taux_temps_travail, solde_cp, solde_rtt, id_manager,
     profil_acces, niveau_formation, competences_cles, date_fin_contrat, auth_user_id)
  values (nid, p_v->>'nom', p_v->>'prenom', lower(p_v->>'email'), (p_v->>'date_naissance')::date, ob.date_arrivee, o.type_contrat, o.code_service,
     p_v->>'intitule_poste', p_v->>'niveau_classification', p_v->>'categorie', (p_v->>'salaire')::numeric, (p_v->>'taux')::numeric,
     (p_v->>'solde_cp')::numeric, (p_v->>'solde_rtt')::numeric, nullif(p_v->>'id_manager','')::integer, 'COLLABORATEUR',
     nullif(p_v->>'niveau_formation',''), nullif(p_v->>'competences_cles',''), nullif(p_v->>'date_fin_contrat','')::date, p_auth);
  update public.onboardings set id_collaborateur = nid, collaborateur_cree_le = now(), collaborateur_cree_par = p_auteur,
     collaborateur_cree_par_libelle = p_libelle, niveau_retenu = p_v->>'niveau_classification' where id = p_onboarding;
  perform public.rec_journaliser('collaborateur_cree', p_auteur, p_libelle, o.id, c.id, null, nid::text);
  return jsonb_build_object('ok', true, 'id', nid, 'date_embauche', ob.date_arrivee);
end $$;

-- -----------------------------------------------------------------------------
-- RLS (P-05) : toutes les tables, aucune écriture directe
-- -----------------------------------------------------------------------------
alter table public.offres_emploi          enable row level security;
alter table public.candidatures           enable row level security;
alter table public.historique_candidature enable row level security;
alter table public.notes_candidature      enable row level security;
alter table public.entretiens_recrutement enable row level security;
alter table public.onboardings            enable row level security;
alter table public.taches_onboarding      enable row level security;
alter table public.journal_recrutement    enable row level security;

-- Le MANAGER rattaché : l'offre doit lui être rattachée ET il doit être actif (jamais la ligne hiérarchique)
create or replace function public.rec_est_manager_de(p_offre uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.offres_emploi o
     where o.id = p_offre and o.id_manager = public.moi_actif() and o.statut <> 'brouillon'
       and exists (select 1 from public.collaborateurs c where c.id_collaborateur = o.id_manager and c.profil_acces = 'MANAGER')
  )
$$;
revoke all on function public.rec_est_manager_de(uuid) from public, anon;
grant execute on function public.rec_est_manager_de(uuid) to authenticated;

create policy offres_lecture_rh on public.offres_emploi for select to authenticated using (public.est_rh_admin_actif());
create policy offres_lecture_manager on public.offres_emploi for select to authenticated using (public.rec_est_manager_de(id));
create policy candidatures_lecture_rh on public.candidatures for select to authenticated using (public.est_rh_admin_actif());
create policy candidatures_lecture_manager on public.candidatures for select to authenticated using (public.rec_est_manager_de(offre_id));
create policy historique_lecture_rh on public.historique_candidature for select to authenticated using (public.est_rh_admin_actif());
create policy historique_lecture_manager on public.historique_candidature for select to authenticated
  using (exists (select 1 from public.candidatures c where c.id = candidature_id and public.rec_est_manager_de(c.offre_id)));
create policy notes_lecture_rh on public.notes_candidature for select to authenticated using (public.est_rh_admin_actif());
create policy notes_lecture_manager on public.notes_candidature for select to authenticated
  using (exists (select 1 from public.candidatures c where c.id = candidature_id and public.rec_est_manager_de(c.offre_id)));
create policy entretiens_lecture_rh on public.entretiens_recrutement for select to authenticated using (public.est_rh_admin_actif());
create policy entretiens_lecture_manager on public.entretiens_recrutement for select to authenticated
  using (exists (select 1 from public.candidatures c where c.id = candidature_id and public.rec_est_manager_de(c.offre_id)));
create policy onboardings_lecture_rh on public.onboardings for select to authenticated using (public.est_rh_admin_actif());
create policy onboardings_lecture_manager on public.onboardings for select to authenticated
  using (exists (select 1 from public.candidatures c where c.id = candidature_id and public.rec_est_manager_de(c.offre_id)));
create policy taches_lecture_rh on public.taches_onboarding for select to authenticated using (public.est_rh_admin_actif());
create policy taches_lecture_manager on public.taches_onboarding for select to authenticated
  using (exists (select 1 from public.onboardings b join public.candidatures c on c.id = b.candidature_id
                  where b.id = onboarding_id and public.rec_est_manager_de(c.offre_id)));
create policy journal_recrutement_lecture_rh on public.journal_recrutement for select to authenticated using (public.est_rh_admin_actif());

revoke all on public.offres_emploi, public.candidatures, public.historique_candidature, public.notes_candidature,
  public.entretiens_recrutement, public.onboardings, public.taches_onboarding, public.journal_recrutement from anon;
revoke insert, update, delete on public.offres_emploi, public.candidatures, public.historique_candidature, public.notes_candidature,
  public.entretiens_recrutement, public.onboardings, public.taches_onboarding, public.journal_recrutement from authenticated;

-- Fonctions sensibles : le serveur seul (clé de service), jamais public, anon ni authenticated
revoke all on function public.rec_interdire_suppression() from public, anon, authenticated;
revoke all on function public.rec_proteger_offre() from public, anon, authenticated;
revoke all on function public.rec_proteger_candidature() from public, anon, authenticated;
revoke all on function public.rec_journaliser(text, integer, text, uuid, uuid, text, text, text) from public, anon, authenticated;
revoke all on function public.rec_tracer(text, integer, text, uuid, uuid, text) from public, anon, authenticated;
revoke all on function public.rec_enregistrer_offre(uuid, jsonb, integer, text) from public, anon, authenticated;
revoke all on function public.rec_publier_offre(uuid, integer, text) from public, anon, authenticated;
revoke all on function public.rec_cloturer_cartes(uuid, integer, text, uuid) from public, anon, authenticated;
revoke all on function public.rec_annuler_offre(uuid, integer, text) from public, anon, authenticated;
revoke all on function public.rec_creer_candidature(uuid, text, text, text, text, text, date, text[], integer, text) from public, anon, authenticated;
revoke all on function public.rec_deplacer(uuid, text, text, integer, text, boolean, text, text, date) from public, anon, authenticated;
revoke all on function public.rec_ajouter_note(uuid, uuid, text, integer, text) from public, anon, authenticated;
revoke all on function public.rec_definir_cv(uuid, text, text, text, text, integer, text) from public, anon, authenticated;
revoke all on function public.rec_planifier_entretien(uuid, text, timestamptz, integer, integer[], integer, text) from public, anon, authenticated;
revoke all on function public.rec_statut_entretien(uuid, text, integer, text) from public, anon, authenticated;
revoke all on function public.rec_cocher_tache(uuid, integer, boolean, boolean, date, integer, text) from public, anon, authenticated;
revoke all on function public.rec_corriger_arrivee(uuid, date, integer, text) from public, anon, authenticated;
revoke all on function public.rec_creer_collaborateur(uuid, uuid, jsonb, integer, text) from public, anon, authenticated;
grant execute on function public.rec_journaliser(text, integer, text, uuid, uuid, text, text, text) to service_role;
grant execute on function public.rec_tracer(text, integer, text, uuid, uuid, text) to service_role;
grant execute on function public.rec_enregistrer_offre(uuid, jsonb, integer, text) to service_role;
grant execute on function public.rec_publier_offre(uuid, integer, text) to service_role;
grant execute on function public.rec_cloturer_cartes(uuid, integer, text, uuid) to service_role;
grant execute on function public.rec_annuler_offre(uuid, integer, text) to service_role;
grant execute on function public.rec_creer_candidature(uuid, text, text, text, text, text, date, text[], integer, text) to service_role;
grant execute on function public.rec_deplacer(uuid, text, text, integer, text, boolean, text, text, date) to service_role;
grant execute on function public.rec_ajouter_note(uuid, uuid, text, integer, text) to service_role;
grant execute on function public.rec_definir_cv(uuid, text, text, text, text, integer, text) to service_role;
grant execute on function public.rec_planifier_entretien(uuid, text, timestamptz, integer, integer[], integer, text) to service_role;
grant execute on function public.rec_statut_entretien(uuid, text, integer, text) to service_role;
grant execute on function public.rec_cocher_tache(uuid, integer, boolean, boolean, date, integer, text) to service_role;
grant execute on function public.rec_corriger_arrivee(uuid, date, integer, text) to service_role;
grant execute on function public.rec_creer_collaborateur(uuid, uuid, jsonb, integer, text) to service_role;

-- -----------------------------------------------------------------------------
-- Stockage privé des CV (RG-REC-18, rgpd §7) : espace NON public, PDF de 2 Mo au plus, aucune règle d'accès pour
-- un utilisateur connecté (la clé publique ne peut ni lire ni écrire) : tout passe par le serveur, après contrôle.
-- (Ignoré dans une base sans service de stockage, par exemple les tests.)
-- -----------------------------------------------------------------------------
do $$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('cv-candidats', 'cv-candidats', false, 2097152, array['application/pdf'])
    on conflict (id) do update set public = false, file_size_limit = 2097152, allowed_mime_types = array['application/pdf'];
  end if;
end $$;
