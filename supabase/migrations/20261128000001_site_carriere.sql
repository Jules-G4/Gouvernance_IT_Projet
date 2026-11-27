-- =============================================================================
-- Site carrière public (RG-CAR-01 à 21, D-121, D-122 ; avis RGPD docs/rgpd/site-carriere.md)
-- Fichier IDEMPOTENT : peut être rejoué sans erreur et sans rien changer aux données.
--
--  * Référence publique OPAQUE de chaque offre (jamais l'identifiant interne, RG-CAR-03 point 3).
--  * Source « Site carrière » ajoutée à la liste fermée (jamais saisie à la main) ; message du candidat, preuve d'information
--    (date, version), référence de candidature. Versions du texte d'information : table non modifiable.
--  * Lecture publique : DEUX fonctions étroites qui ne renvoient que les champs publics (liste blanche, RG-CAR-03).
--  * Dépôt : une seule fonction, tout ou rien (offre ouverte relue, doublon, limite par e-mail, carte, historique, journal).
--  * Limites de débit : compteurs HACHÉS côté serveur (aucune adresse ni e-mail en clair), 24 h au plus (RG-CAR-11, QRC-13).
--  * Repère « Non consultée » par personne ; compteur anonyme d'envois écartés (RH seulement, QRC-09).
--  * Purge réelle à 2 ans et effacement à la demande, limités à la source « Site carrière » (RG-CAR-17, 18, QRC-04) ;
--    ne laissent qu'une trace anonyme agrégée au MOIS (QRC-05).
--  * RLS activée sur toutes les nouvelles tables, AUCUNE règle pour un utilisateur connecté ni pour la clé publique ;
--    toutes les fonctions sont réservées à la clé de service (le serveur contrôle avant d'appeler).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Offres : référence publique opaque (32 caractères hexadécimaux aléatoires, sans ordre ni numéro séquentiel)
-- -----------------------------------------------------------------------------
alter table public.offres_emploi add column if not exists reference_publique text not null default replace(gen_random_uuid()::text, '-', '');
alter table public.offres_emploi alter column reference_publique set default replace(gen_random_uuid()::text, '-', '');
create unique index if not exists offres_reference_publique on public.offres_emploi (reference_publique);

-- -----------------------------------------------------------------------------
-- 2. Versions du texte d'information (RG-CAR-08 point 5) : immuables, conservées tant qu'une carte y renvoie
-- -----------------------------------------------------------------------------
create table if not exists public.carriere_textes_information (
  version   integer primary key check (version >= 1),
  texte     text not null,
  cree_le   timestamptz not null default now()
);
drop trigger if exists carriere_textes_immuables on public.carriere_textes_information;
create trigger carriere_textes_immuables before update or delete on public.carriere_textes_information
  for each row execute function public.interdire_modification();
insert into public.carriere_textes_information (version, texte) values (1,
'**Qui est responsable de vos données** : [raison sociale de l''organisation]. Contact pour toute question : [adresse e-mail RH].
**Pourquoi** : examiner votre candidature **à cette offre** et organiser le recrutement. Vous demandez vous-même cet examen.
**Ce que nous recevons** : nom, prénom, adresse e-mail, téléphone (facultatif), message (facultatif), CV en PDF (facultatif). Merci de **ne pas** y indiquer de photo, d''âge, d''informations de santé, familiales, religieuses, politiques ou syndicales : elles ne sont pas utiles à l''examen de votre candidature.
**Qui les voit** : le service RH et le responsable du recrutement de cette offre, **eux seuls**. Aucune décision n''est prise automatiquement : pas de score, pas de tri automatique.
**Qui les héberge** : [hébergeur du site] et [hébergeur de la base et des fichiers], situés [région].
**Combien de temps** : si votre candidature n''aboutit pas, vos données sont **supprimées 2 ans après la décision**. Si elle reste sans réponse, 2 ans après le dernier mouvement. Elles sont supprimées plus tôt à votre demande.
**Vos droits** : accès, rectification, effacement, opposition : écrivez à [adresse e-mail RH] **depuis l''adresse utilisée dans votre candidature**, en indiquant votre référence. Réponse **sous un mois**. Vous pouvez aussi saisir la CNIL (cnil.fr).
**Ce que nous ne faisons pas** : aucun e-mail de confirmation (accusé à l''écran seulement), aucun cookie de suivi, aucune publicité, aucune transmission à d''autres entreprises.
**Votre case à cocher** sert uniquement à noter que vous avez lu ce texte. Si vous ne la cochez pas, vous ne pouvez pas envoyer ; cela n''a aucune autre conséquence.
Si vous êtes salarié, vous pouvez aussi postuler depuis votre espace : votre manager actuel n''y est pas prévenu. Par ce site, **le responsable de l''offre peut voir votre nom**.')
on conflict (version) do nothing;

-- -----------------------------------------------------------------------------
-- 3. Candidatures : source « Site carrière » et données propres (RG-CAR-05 à 08, 13, 16)
-- -----------------------------------------------------------------------------
alter table public.candidatures add column if not exists message_candidat text;
alter table public.candidatures add column if not exists reference_candidature text;
alter table public.candidatures add column if not exists info_acceptee_le timestamptz;
alter table public.candidatures add column if not exists info_version integer;
alter table public.candidatures drop constraint if exists candidatures_message_candidat_check;
alter table public.candidatures add constraint candidatures_message_candidat_check
  check (message_candidat is null or char_length(message_candidat) <= 1000);
alter table public.candidatures drop constraint if exists candidatures_info_version_fk;
alter table public.candidatures add constraint candidatures_info_version_fk
  foreign key (info_version) references public.carriere_textes_information(version);
create unique index if not exists candidatures_reference_candidature on public.candidatures (reference_candidature) where reference_candidature is not null;

-- Liste fermée complète des sources (les migrations précédentes réécrivent la liste : celle-ci est la dernière)
alter table public.candidatures drop constraint if exists candidatures_source_check;
alter table public.candidatures add constraint candidatures_source_check
  check (source in ('LinkedIn','Indeed','Candidature spontanée','Cooptation','Autre','Vivier','Interne','Site carrière'));
-- une carte « Site carrière » porte toujours la preuve d'information et sa référence ; aucune autre source n'en porte
alter table public.candidatures drop constraint if exists candidatures_site_carriere_check;
alter table public.candidatures add constraint candidatures_site_carriere_check
  check ((source = 'Site carrière') = (info_version is not null and info_acceptee_le is not null and reference_candidature is not null));

-- -----------------------------------------------------------------------------
-- 4. Tables techniques (RLS fermée, aucune donnée de candidat identifiable)
-- -----------------------------------------------------------------------------
-- Compteurs de débit : clés HACHÉES par le serveur, effacées au bout de 24 h (RG-CAR-11 point 3, QRC-13)
create table if not exists public.carriere_limites (
  id       bigint generated always as identity primary key,
  cle      text not null check (char_length(cle) <= 80),
  genre    text not null check (genre in ('ip','email')),
  instant  timestamptz not null default clock_timestamp()
);
create index if not exists carriere_limites_idx on public.carriere_limites (cle, instant);

-- Envois écartés : compteurs par jour, offre et code, sans aucune donnée de personne (rgpd §7, QRC-09)
create table if not exists public.carriere_ecartes (
  jour     date not null,
  offre_id uuid not null,
  code     text not null check (code in ('doublon','offre_fermee','limite_email','plafond')),
  nombre   integer not null default 0,
  primary key (jour, offre_id, code)
);

-- Repère « Non consultée » : une ligne par personne qui a ouvert la fiche (RG-CAR-14 point 2)
alter table public.carriere_ecartes drop constraint if exists carriere_ecartes_code_check;
alter table public.carriere_ecartes add constraint carriere_ecartes_code_check check (code in ('doublon','offre_fermee','limite_email','plafond'));

create table if not exists public.carriere_consultations (
  candidature_id  uuid not null references public.candidatures(id) on delete cascade,
  collaborateur_id integer not null,
  vue_le          timestamptz not null default now(),
  primary key (candidature_id, collaborateur_id)
);

-- Trace anonyme après purge ou effacement : mois seulement, aucune référence, compteur agrégé (QRC-05 A, RG-CAR-20 point 3)
create table if not exists public.carriere_traces_anonymes (
  offre_id uuid not null,
  source   text not null,
  mois     date not null check (extract(day from mois) = 1),
  colonne  text not null,
  nombre   integer not null default 0,
  primary key (offre_id, source, mois, colonne)
);

alter table public.carriere_textes_information enable row level security;
alter table public.carriere_limites            enable row level security;
alter table public.carriere_ecartes            enable row level security;
alter table public.carriere_consultations      enable row level security;
alter table public.carriere_traces_anonymes    enable row level security;
revoke all on public.carriere_textes_information, public.carriere_limites, public.carriere_ecartes,
  public.carriere_consultations, public.carriere_traces_anonymes from anon, authenticated;

-- Événements de journal propres au site carrière (aucune donnée de personne)
alter table public.journal_recrutement drop constraint if exists journal_recrutement_evenement_check;
alter table public.journal_recrutement add constraint journal_recrutement_evenement_check
  check (evenement in (
    'offre_creee','offre_modifiee','offre_publiee','offre_annulee','offre_reaffectee','candidature_creee',
    'mouvement','refus','cloture_auto','note_ajoutee','entretien_planifie','entretien_realise','entretien_annule',
    'integre','tache_cochee','tache_decochee','arrivee_corrigee','collaborateur_cree','export_pdf','cv_modifie','acces_refuse',
    'depot_annule','purge_carriere','purge_carriere_echec','effacement_carriere'));

-- -----------------------------------------------------------------------------
-- 5. Suppression réelle : seules les cartes « Site carrière », et seulement dans une fonction de purge ou d'effacement
--    (drapeau local à la transaction). Tout autre suppression reste interdite (RG-REC-14, 20, 48).
-- -----------------------------------------------------------------------------
create or replace function public.car_interdire_suppression_candidature() returns trigger language plpgsql as $$
begin
  if coalesce(current_setting('jules.purge_carriere', true), '') = 'on' and old.source = 'Site carrière' then return old; end if;
  raise exception 'Suppression interdite (%).', tg_table_name;
end $$;
drop trigger if exists candidatures_sans_suppression on public.candidatures;
create trigger candidatures_sans_suppression before delete on public.candidatures
  for each row execute function public.car_interdire_suppression_candidature();

create or replace function public.car_interdire_modification_liee() returns trigger language plpgsql as $$
begin
  if tg_op = 'DELETE' and coalesce(current_setting('jules.purge_carriere', true), '') = 'on'
     and exists (select 1 from public.candidatures c where c.id = old.candidature_id and c.source = 'Site carrière') then
    return old;
  end if;
  raise exception 'Historique non modifiable (%).', tg_table_name;
end $$;
drop trigger if exists historique_candidature_immuable on public.historique_candidature;
create trigger historique_candidature_immuable before update or delete on public.historique_candidature
  for each row execute function public.car_interdire_modification_liee();
drop trigger if exists notes_candidature_immuables on public.notes_candidature;
create trigger notes_candidature_immuables before update or delete on public.notes_candidature
  for each row execute function public.car_interdire_modification_liee();

-- -----------------------------------------------------------------------------
-- 6. Lecture publique : liste blanche de champs, filtre « Publiée + clôture non dépassée » appliqué EN BASE (RG-CAR-01 à 04)
-- -----------------------------------------------------------------------------
create or replace function public.car_offres_publiques(p_jour date) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'reference', o.reference_publique, 'intitule', o.intitule, 'service', o.code_service, 'contrat', o.type_contrat,
           'date_publication', o.date_publication, 'date_cloture', o.date_cloture)
         order by o.date_publication desc, o.intitule), '[]'::jsonb)
    from public.offres_emploi o
   where o.statut = 'publiee' and (o.date_cloture is null or o.date_cloture >= p_jour)
$$;

-- Une offre visible (null sinon : même réponse pour inexistante, Brouillon, Pourvue, Annulée, clôturée, référence mal formée)
create or replace function public.car_offre_publique(p_reference text, p_jour date) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
           'reference', o.reference_publique, 'intitule', o.intitule, 'service', o.code_service, 'contrat', o.type_contrat,
           'date_publication', o.date_publication, 'date_cloture', o.date_cloture,
           'description', o.description, 'profil', o.profil_recherche, 'competences', to_jsonb(o.competences))
    from public.offres_emploi o
   where o.reference_publique = p_reference and o.statut = 'publiee' and (o.date_cloture is null or o.date_cloture >= p_jour)
$$;

-- -----------------------------------------------------------------------------
-- 7. Limites de débit (RG-CAR-11) : 5 envois par heure et par poste, REFUS COMPRIS ; compteurs effacés après 24 h
-- -----------------------------------------------------------------------------
create or replace function public.car_limite_ip(p_cle text) returns boolean
language plpgsql security definer set search_path = public as $$
declare v_instant timestamptz := clock_timestamp(); v_nb integer;
begin
  delete from public.carriere_limites where instant < v_instant - interval '24 hours';
  insert into public.carriere_limites (cle, genre, instant) values (p_cle, 'ip', v_instant);
  select count(*) into v_nb from public.carriere_limites where cle = p_cle and genre = 'ip' and instant > v_instant - interval '1 hour';
  return v_nb <= 5;
end $$;

-- Compteur d'un code d'envoi écarté (sans donnée de personne)
create or replace function public.car_noter_ecart(p_offre uuid, p_code text, p_jour date) returns void
language sql security definer set search_path = public as $$
  insert into public.carriere_ecartes (jour, offre_id, code, nombre) values (p_jour, p_offre, p_code, 1)
  on conflict (jour, offre_id, code) do update set nombre = public.carriere_ecartes.nombre + 1;
$$;

-- -----------------------------------------------------------------------------
-- 8. Dépôt d'une candidature (RG-CAR-05 à 13, 16) : TOUT OU RIEN, une seule carte même au double clic
--    Le serveur a déjà validé la forme, calculé le hachage de l'e-mail, la référence et le nom aléatoire du CV.
-- -----------------------------------------------------------------------------
create or replace function public.car_deposer(
  p_reference text, p_nom text, p_prenom text, p_email text, p_tel text, p_message text, p_cle_email text,
  p_ref_candidature text, p_cv_chemin text, p_cv_nom text, p_version integer, p_jour date
) returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.offres_emploi; nouveau uuid; v_nb integer; v_instant timestamptz := clock_timestamp();
begin
  select * into o from public.offres_emploi where reference_publique = p_reference for update;
  if not found or o.statut <> 'publiee' or (o.date_cloture is not null and p_jour > o.date_cloture) then
    if found and o.statut = 'publiee' then perform public.car_noter_ecart(o.id, 'offre_fermee', p_jour); end if;
    return jsonb_build_object('ok', false, 'code', 'CAR_OFFRE_FERMEE');
  end if;
  if not exists (select 1 from public.carriere_textes_information where version = p_version) then
    return jsonb_build_object('ok', false, 'code', 'CAR_VERSION');
  end if;
  -- doublon : même e-mail (sans tenir compte des majuscules) sur la même offre, quelle que soit la source ou l'état
  if exists (select 1 from public.candidatures where offre_id = o.id and lower(email) = lower(p_email)) then
    perform public.car_noter_ecart(o.id, 'doublon', p_jour);
    return jsonb_build_object('ok', false, 'code', 'CAR_DOUBLON');
  end if;
  -- plafond global de sécurité (QRC-17 A) : 100 candidatures du site par offre et par jour ; au-delà, refus générique (même message que toute limite)
  if (select count(*) from public.candidatures where offre_id = o.id and source = 'Site carrière' and date_candidature = p_jour) >= 100 then
    perform public.car_noter_ecart(o.id, 'plafond', p_jour);
    return jsonb_build_object('ok', false, 'code', 'CAR_LIMITE');
  end if;
  -- 3 candidatures acceptées au plus par 24 heures pour une même adresse (toutes offres confondues)
  select count(*) into v_nb from public.carriere_limites where cle = p_cle_email and genre = 'email' and instant > v_instant - interval '24 hours';
  if v_nb >= 3 then
    perform public.car_noter_ecart(o.id, 'limite_email', p_jour);
    return jsonb_build_object('ok', false, 'code', 'CAR_LIMITE');
  end if;
  begin
    insert into public.candidatures (offre_id, nom, prenom, email, telephone, source, date_candidature, message_candidat,
                                     reference_candidature, info_acceptee_le, info_version, cv_type, cv_chemin, cv_nom)
    values (o.id, p_nom, p_prenom, lower(p_email), nullif(p_tel, ''), 'Site carrière', p_jour, nullif(p_message, ''),
            p_ref_candidature, v_instant, p_version, case when p_cv_chemin is null then null else 'pdf' end, p_cv_chemin, p_cv_nom)
    returning id into nouveau;
  exception when unique_violation then
    -- double clic ou envois simultanés : la seconde tentative est un doublon
    perform public.car_noter_ecart(o.id, 'doublon', p_jour);
    return jsonb_build_object('ok', false, 'code', 'CAR_DOUBLON');
  end;
  insert into public.historique_candidature (candidature_id, evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle, cree_le)
  values (nouveau, 'creation', null, 'Nouveau', null, 'Système (site carrière)', v_instant);
  perform public.rec_journaliser('candidature_creee', null, 'Système (site carrière)', o.id, nouveau, null, null, 'site carrière');
  insert into public.carriere_limites (cle, genre, instant) values (p_cle_email, 'email', v_instant);
  return jsonb_build_object('ok', true, 'id', nouveau, 'intitule', o.intitule, 'enregistre_le', v_instant);
end $$;

-- Échec du dépôt du CV après la création de la carte : la carte (créée il y a moins de 10 minutes, encore « Nouveau ») est retirée (RG-CAR-09 point 5)
create or replace function public.car_annuler_depot(p_carte uuid) returns boolean
language plpgsql security definer set search_path = public as $$
declare c public.candidatures;
begin
  select * into c from public.candidatures where id = p_carte for update;
  if not found or c.source <> 'Site carrière' or c.colonne <> 'Nouveau' or c.cree_le < now() - interval '10 minutes' then return false; end if;
  perform set_config('jules.purge_carriere', 'on', true);
  delete from public.historique_candidature where candidature_id = p_carte;
  delete from public.candidatures where id = p_carte;
  perform public.rec_journaliser('depot_annule', null, 'Système (site carrière)', c.offre_id, p_carte, null, null, 'echec du depot');
  return true;
end $$;

-- -----------------------------------------------------------------------------
-- 9. Repère « Non consultée » et signaux (RG-CAR-14) : chacun a son propre repère
-- -----------------------------------------------------------------------------
-- Défense en profondeur : même si le serveur se trompait, seule la personne autorisée sur l'offre (RH, ou manager RATTACHÉ) peut y poser son repère.
create or replace function public.car_marquer_consultee(p_carte uuid, p_personne integer, p_rh boolean) returns void
language sql security definer set search_path = public as $$
  insert into public.carriere_consultations (candidature_id, collaborateur_id)
  select c.id, p_personne from public.candidatures c join public.offres_emploi o on o.id = c.offre_id
   where c.id = p_carte and c.source = 'Site carrière' and (p_rh or o.id_manager = p_personne)
  on conflict do nothing;
$$;

-- Nombre de cartes « Site carrière » actives non consultées par la personne, par offre (jamais de nom). p_rh : le serveur a contrôlé le rôle.
create or replace function public.car_signaux(p_personne integer, p_rh boolean) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('offre_id', o.id, 'intitule', o.intitule, 'nombre', n.nb) order by o.intitule), '[]'::jsonb)
    from (select c.offre_id, count(*) nb
            from public.candidatures c
           where c.source = 'Site carrière' and c.colonne in ('Nouveau','Présélectionné','Entretien planifié','Offre envoyée')
             and not exists (select 1 from public.carriere_consultations k where k.candidature_id = c.id and k.collaborateur_id = p_personne)
           group by c.offre_id) n
    join public.offres_emploi o on o.id = n.offre_id
   where o.statut <> 'brouillon' and (p_rh or o.id_manager = p_personne)
$$;

-- -----------------------------------------------------------------------------
-- 10. Purge à 2 ans et effacement à la demande (RG-CAR-17, 18 ; QRC-04, 05, 12)
--     Le serveur supprime D'ABORD le fichier du CV : la carte n'est supprimée que si le fichier l'est aussi.
-- -----------------------------------------------------------------------------
-- Cartes à traiter au jour de référence (AAAA-MM-JJ, Europe/Paris, fourni par le serveur ou injecté par un test) :
--  * Refusé : décision + 2 ans < jour ;  * sans mouvement depuis 2 ans (garde-fou, RG-CAR-17 point 5) ;
--  * Intégré : pièces du recrutement (CV, message, notes) 2 ans après l'arrivée (QRB-05 B) : traitement « partiel ».
create or replace function public.car_a_purger(p_jour date) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'cv_chemin', x.cv_chemin, 'motif', x.motif, 'partiel', x.partiel)), '[]'::jsonb)
    from (
      select c.id, c.cv_chemin, 'expiration'::text motif, false partiel
        from public.candidatures c
       where c.source = 'Site carrière' and c.colonne = 'Refusé' and c.refuse_le is not null
         and ((c.refuse_le at time zone 'Europe/Paris')::date + interval '2 years')::date < p_jour
      union all
      select c.id, c.cv_chemin, 'inactivite', false
        from public.candidatures c
       where c.source = 'Site carrière' and c.colonne in ('Nouveau','Présélectionné','Entretien planifié','Offre envoyée')
         and (((select max(h.cree_le) from public.historique_candidature h where h.candidature_id = c.id) at time zone 'Europe/Paris')::date + interval '2 years')::date < p_jour
      union all
      select c.id, c.cv_chemin, 'expiration', true
        from public.candidatures c
       where c.source = 'Site carrière' and c.colonne = 'Intégré' and c.integre_le is not null
         and ((c.integre_le at time zone 'Europe/Paris')::date + interval '2 years')::date < p_jour
         and (c.cv_chemin is not null or c.message_candidat is not null or exists (select 1 from public.notes_candidature n where n.candidature_id = c.id))
    ) x
$$;

-- Suppression réelle (purge ou effacement). p_fichier : 'oui' (fichier supprimé), 'sans_cv', 'non' (échec : la carte reste, la trace le dit).
-- Candidat « Intégré » : effacement PARTIEL (CV, message, notes) ; le reste suit le dossier du salarié (QRC-12 A).
create or replace function public.car_supprimer(p_carte uuid, p_motif text, p_fichier text, p_jour date, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.candidatures; qui text := coalesce(p_libelle, 'Système (site carrière)'); v_evt text; v_mois date;
begin
  if p_motif not in ('expiration','inactivite','effacement') or p_fichier not in ('oui','non','sans_cv') then
    return jsonb_build_object('ok', false, 'code', 'CAR_ERREUR');
  end if;
  select * into c from public.candidatures where id = p_carte for update;
  if not found or c.source <> 'Site carrière' then return jsonb_build_object('ok', false, 'code', 'CAR_INTROUVABLE'); end if;
  v_evt := case when p_motif = 'effacement' then 'effacement_carriere' else 'purge_carriere' end;
  if p_fichier = 'non' then
    perform public.rec_journaliser('purge_carriere_echec', p_auteur, qui, c.offre_id, p_carte, null, null, 'fichier non supprime ; reessai');
    return jsonb_build_object('ok', false, 'code', 'CAR_FICHIER');
  end if;
  perform set_config('jules.purge_carriere', 'on', true);
  if c.colonne = 'Intégré' then
    update public.candidatures set cv_type = null, cv_chemin = null, cv_nom = null, message_candidat = null where id = p_carte;
    delete from public.notes_candidature where candidature_id = p_carte;
    perform public.rec_journaliser(v_evt, p_auteur, qui, c.offre_id, p_carte, null, null, left('partiel : CV, message, notes ; fichier ' || p_fichier, 120));
    return jsonb_build_object('ok', true, 'partiel', true);
  end if;
  if exists (select 1 from public.vivier_fiches where carte_origine_id = p_carte)
     or exists (select 1 from public.vivier_reactivations where carte_id = p_carte) then
    return jsonb_build_object('ok', false, 'code', 'CAR_VIVIER');
  end if;
  v_mois := date_trunc('month', c.date_candidature)::date;
  delete from public.entretiens_recrutement where candidature_id = p_carte;
  delete from public.notes_candidature where candidature_id = p_carte;
  delete from public.historique_candidature where candidature_id = p_carte;
  delete from public.carriere_consultations where candidature_id = p_carte;
  delete from public.candidatures where id = p_carte;
  insert into public.carriere_traces_anonymes (offre_id, source, mois, colonne, nombre) values (c.offre_id, 'Site carrière', v_mois, c.colonne, 1)
  on conflict (offre_id, source, mois, colonne) do update set nombre = public.carriere_traces_anonymes.nombre + 1;
  perform public.rec_journaliser(v_evt, p_auteur, qui, c.offre_id, p_carte, null, null, left('fiche oui ; fichier ' || p_fichier || ' ; motif ' || p_motif, 120));
  return jsonb_build_object('ok', true, 'partiel', false);
end $$;

-- -----------------------------------------------------------------------------
-- 11. Droits : fonctions réservées à la clé de service (jamais anon ni utilisateur connecté)
-- -----------------------------------------------------------------------------
revoke all on function public.car_interdire_suppression_candidature() from public, anon, authenticated;
revoke all on function public.car_interdire_modification_liee() from public, anon, authenticated;
revoke all on function public.car_offres_publiques(date) from public, anon, authenticated;
revoke all on function public.car_offre_publique(text, date) from public, anon, authenticated;
revoke all on function public.car_limite_ip(text) from public, anon, authenticated;
revoke all on function public.car_noter_ecart(uuid, text, date) from public, anon, authenticated;
revoke all on function public.car_deposer(text, text, text, text, text, text, text, text, text, text, integer, date) from public, anon, authenticated;
revoke all on function public.car_annuler_depot(uuid) from public, anon, authenticated;
revoke all on function public.car_marquer_consultee(uuid, integer, boolean) from public, anon, authenticated;
revoke all on function public.car_signaux(integer, boolean) from public, anon, authenticated;
revoke all on function public.car_a_purger(date) from public, anon, authenticated;
revoke all on function public.car_supprimer(uuid, text, text, date, integer, text) from public, anon, authenticated;
grant execute on function public.car_offres_publiques(date) to service_role;
grant execute on function public.car_offre_publique(text, date) to service_role;
grant execute on function public.car_limite_ip(text) to service_role;
grant execute on function public.car_noter_ecart(uuid, text, date) to service_role;
grant execute on function public.car_deposer(text, text, text, text, text, text, text, text, text, text, integer, date) to service_role;
grant execute on function public.car_annuler_depot(uuid) to service_role;
grant execute on function public.car_marquer_consultee(uuid, integer, boolean) to service_role;
grant execute on function public.car_signaux(integer, boolean) to service_role;
grant execute on function public.car_a_purger(date) to service_role;
grant execute on function public.car_supprimer(uuid, text, text, date, integer, text) to service_role;
