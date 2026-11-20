-- =============================================================================
-- Vivier de candidats (RG-VIV-01 à 16, D-109, D-110, avis RGPD docs/rgpd/vivier.md)
-- Fichier IDEMPOTENT : peut être rejoué sans erreur et sans rien changer aux données.
--
--  * Fiche vivier MINIMALE (RG-VIV-05) : aucun motif de refus, aucune note, aucun champ libre.
--  * RLS activée dès la création ; AUCUNE règle de lecture ni d'écriture pour un utilisateur connecté : tout passe par le
--    serveur (clé de service) après contrôle de la session, du rôle et de la vue (RH_ADMIN en vue RH seulement, RG-VIV-02).
--  * Journal du vivier : non modifiable, SANS donnée personnelle (identifiants opaques et codes, RG-VIV-15).
--  * Purge réelle de la fiche ET de son CV (RG-VIV-11, D-110) : fonctions réservées à la clé de service.
--  * Le CV du vivier est une COPIE propre à la fiche, dans un espace privé dédié « cv-vivier » (V-01).
-- =============================================================================

-- Source « Vivier » ajoutée à la liste fermée de RG-REC-10 (Q-VIV-01) ; événement d'historique « creation_vivier »
alter table public.candidatures drop constraint if exists candidatures_source_check;
alter table public.candidatures add constraint candidatures_source_check
  check (source in ('LinkedIn','Indeed','Candidature spontanée','Cooptation','Autre','Vivier'));
alter table public.historique_candidature drop constraint if exists historique_candidature_evenement_check;
alter table public.historique_candidature add constraint historique_candidature_evenement_check
  check (evenement in ('creation','avance','retour','refus','integration','cloture_auto','creation_vivier'));

-- Étiquettes (RG-VIV-06) : 9 domaines (codes service, D-005) + 3 niveaux ; 1 à 3, au moins 1 domaine, au plus 1 niveau
create or replace function public.viv_etiquettes_valides(p_e text[]) returns boolean
language sql immutable as $$
  select p_e is not null
     and cardinality(p_e) between 1 and 3
     and p_e <@ array['RH','IT','COMPTA','VENTES','LOG','MKT','JUR','DIR','ACHAT','EMPLOYE','TAM','CADRE']
     and (select count(distinct x) = cardinality(p_e) from unnest(p_e) x)
     and (select count(*) from unnest(p_e) x where x in ('EMPLOYE','TAM','CADRE')) <= 1
     and (select count(*) from unnest(p_e) x where x not in ('EMPLOYE','TAM','CADRE')) >= 1
$$;

create table if not exists public.vivier_fiches (
  id                 uuid primary key default gen_random_uuid(),     -- identifiant opaque aléatoire (rgpd §5.2)
  nom                text not null check (char_length(nom) between 1 and 100),
  prenom             text not null check (char_length(prenom) between 1 and 100),
  email              text not null check (char_length(email) <= 255),
  telephone          text check (telephone is null or char_length(telephone) <= 20),
  competences        text[] not null default '{}' check (cardinality(competences) <= 20),
  etiquettes         text[] not null check (public.viv_etiquettes_valides(etiquettes)),
  carte_origine_id   uuid not null references public.candidatures(id),
  offre_origine_id   uuid not null references public.offres_emploi(id),
  date_entree        date not null,
  consentement_le    date not null,                                   -- date du jour fixée par le serveur (RG-VIV-04)
  consentement_mode  text not null check (consentement_mode in ('email','courrier','entretien')),
  consentement_par   integer not null,
  expire_le          date not null,                                   -- consentement + 2 ans (RG-VIV-09)
  cv_type            text check (cv_type in ('pdf','lien')),
  cv_chemin          text,                                            -- copie propre à la fiche, espace « cv-vivier »
  cv_nom             text check (cv_nom is null or char_length(cv_nom) <= 100),
  cv_lien            text check (cv_lien is null or char_length(cv_lien) <= 255),
  cree_le            timestamptz not null default now()
);
create unique index if not exists vivier_fiches_email on public.vivier_fiches (lower(email));
create index if not exists vivier_fiches_expire_idx on public.vivier_fiches (expire_le);

-- Candidatures créées par réactivation (états « En cours » et intégration, RG-VIV-08) : supprimées avec la fiche
create table if not exists public.vivier_reactivations (
  fiche_id   uuid not null references public.vivier_fiches(id) on delete cascade,
  carte_id   uuid not null references public.candidatures(id),
  offre_id   uuid not null references public.offres_emploi(id),
  cree_le    timestamptz not null default now(),
  primary key (fiche_id, carte_id)
);

-- Journal du vivier (RG-VIV-15) : identifiants opaques et codes SEULEMENT, jamais nom, e-mail, téléphone, compétences ni CV
create table if not exists public.journal_vivier (
  id                bigint generated always as identity primary key,
  cree_le           timestamptz not null default now(),
  jour              date not null,                                     -- jour de référence (Europe/Paris, ou date injectée en test)
  evenement         text not null check (evenement in ('entree','etiquettes','renouvellement','reactivation','retrait','purge','purge_echec','acces_refuse')),
  auteur_id         integer,
  auteur_libelle    text not null,                                     -- « Prénom NOM » du membre du service RH, ou « Système »
  fiche_ref         uuid,                                              -- identifiant opaque de la fiche (aucun lien avec la personne)
  carte_ref         uuid,
  offre_ref         uuid,
  ancienne_valeur   text check (ancienne_valeur is null or char_length(ancienne_valeur) <= 120),
  nouvelle_valeur   text check (nouvelle_valeur is null or char_length(nouvelle_valeur) <= 120),
  detail            text check (detail is null or char_length(detail) <= 120),
  fiche_supprimee   boolean,
  fichier_supprime  text check (fichier_supprime is null or fichier_supprime in ('oui','non','sans_cv'))
);
create index if not exists journal_vivier_jour_idx on public.journal_vivier (evenement, jour);

drop trigger if exists journal_vivier_immuable on public.journal_vivier;
create trigger journal_vivier_immuable before update or delete on public.journal_vivier
  for each row execute function public.interdire_modification();

alter table public.vivier_fiches        enable row level security;
alter table public.vivier_reactivations enable row level security;
alter table public.journal_vivier       enable row level security;
revoke all on public.vivier_fiches, public.vivier_reactivations, public.journal_vivier from anon, authenticated;

-- -----------------------------------------------------------------------------
-- Fonctions (security definer, clé de service uniquement)
-- -----------------------------------------------------------------------------
create or replace function public.viv_journaliser(
  p_evenement text, p_jour date, p_auteur integer, p_libelle text, p_fiche uuid, p_carte uuid, p_offre uuid,
  p_ancienne text, p_nouvelle text, p_detail text, p_fiche_supprimee boolean, p_fichier text
) returns void language sql security definer set search_path = public as $$
  insert into public.journal_vivier (evenement, jour, auteur_id, auteur_libelle, fiche_ref, carte_ref, offre_ref,
                                     ancienne_valeur, nouvelle_valeur, detail, fiche_supprimee, fichier_supprime)
  values (p_evenement, p_jour, p_auteur, p_libelle, p_fiche, p_carte, p_offre,
          left(p_ancienne, 120), left(p_nouvelle, 120), left(p_detail, 120), p_fiche_supprimee, p_fichier);
$$;

-- Accès refusé : action visée seulement (code), jamais de donnée de personne
create or replace function public.viv_tracer_refus(p_auteur integer, p_libelle text, p_action text)
returns void language sql security definer set search_path = public as $$
  select public.viv_journaliser('acces_refuse', public.date_du_jour_paris(), p_auteur, p_libelle, null, null, null, null, null, p_action, null, null);
$$;

-- Code d'erreur des étiquettes (null = valides)
create or replace function public.viv_code_etiquettes(p_e text[]) returns text
language sql immutable as $$
  select case
    when p_e is null or cardinality(p_e) = 0 then 'VIV_DOMAINE'
    when not (p_e <@ array['RH','IT','COMPTA','VENTES','LOG','MKT','JUR','DIR','ACHAT','EMPLOYE','TAM','CADRE'])
         or (select count(distinct x) <> cardinality(p_e) from unnest(p_e) x) then 'VIV_ETIQUETTE_INCONNUE'
    when cardinality(p_e) > 3 or (select count(*) from unnest(p_e) x where x in ('EMPLOYE','TAM','CADRE')) > 1 then 'VIV_ETIQUETTES_TROP'
    when (select count(*) from unnest(p_e) x where x not in ('EMPLOYE','TAM','CADRE')) < 1 then 'VIV_DOMAINE'
    else null end
$$;

-- Entrée au vivier depuis une carte Refusée (RG-VIV-03 à 06). Identité et compétences COPIÉES de la carte ; la carte n'est pas modifiée.
create or replace function public.viv_ajouter(
  p_carte uuid, p_mode text, p_etiquettes text[], p_jour date, p_auteur integer, p_libelle text,
  p_cv_type text, p_cv_chemin text, p_cv_nom text, p_cv_lien text
) returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.candidatures; code text; nouveau uuid; fin date;
begin
  select * into c from public.candidatures where id = p_carte for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'VIV_INTROUVABLE'); end if;
  if c.colonne <> 'Refusé' then return jsonb_build_object('ok', false, 'code', 'VIV_CARTE_NON_REFUSEE'); end if;
  if p_mode is null or p_mode not in ('email','courrier','entretien') then return jsonb_build_object('ok', false, 'code', 'VIV_MODE'); end if;
  code := public.viv_code_etiquettes(p_etiquettes);
  if code is not null then return jsonb_build_object('ok', false, 'code', code); end if;
  if exists (select 1 from public.vivier_fiches where lower(email) = lower(c.email)) then
    return jsonb_build_object('ok', false, 'code', 'VIV_DOUBLON');
  end if;
  fin := (p_jour + interval '2 years')::date;
  insert into public.vivier_fiches (nom, prenom, email, telephone, competences, etiquettes, carte_origine_id, offre_origine_id,
                                    date_entree, consentement_le, consentement_mode, consentement_par, expire_le,
                                    cv_type, cv_chemin, cv_nom, cv_lien)
  values (c.nom, c.prenom, c.email, c.telephone, c.competences, p_etiquettes, c.id, c.offre_id,
          p_jour, p_jour, p_mode, p_auteur, fin, p_cv_type, p_cv_chemin, p_cv_nom, p_cv_lien)
  returning id into nouveau;
  perform public.viv_journaliser('entree', p_jour, p_auteur, p_libelle, nouveau, c.id, c.offre_id, null, fin::text, p_mode, null, null);
  return jsonb_build_object('ok', true, 'id', nouveau, 'expire_le', fin);
end $$;

create or replace function public.viv_modifier_etiquettes(p_fiche uuid, p_etiquettes text[], p_jour date, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare f public.vivier_fiches; code text;
begin
  select * into f from public.vivier_fiches where id = p_fiche for update;
  if not found or f.expire_le < p_jour then return jsonb_build_object('ok', false, 'code', 'VIV_INTROUVABLE'); end if;
  code := public.viv_code_etiquettes(p_etiquettes);
  if code is not null then return jsonb_build_object('ok', false, 'code', code); end if;
  update public.vivier_fiches set etiquettes = p_etiquettes where id = p_fiche;
  perform public.viv_journaliser('etiquettes', p_jour, p_auteur, p_libelle, p_fiche, null, null,
                                 array_to_string(f.etiquettes, ','), array_to_string(p_etiquettes, ','), null, null, null);
  return jsonb_build_object('ok', true);
end $$;

-- Renouvellement (RG-VIV-10) : nouveau consentement, nouveau point de départ de 2 ans ; impossible sur une fiche expirée
create or replace function public.viv_renouveler(p_fiche uuid, p_mode text, p_jour date, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare f public.vivier_fiches; fin date;
begin
  select * into f from public.vivier_fiches where id = p_fiche for update;
  if not found or f.expire_le < p_jour then return jsonb_build_object('ok', false, 'code', 'VIV_INTROUVABLE'); end if;
  if p_mode is null or p_mode not in ('email','courrier','entretien') then return jsonb_build_object('ok', false, 'code', 'VIV_MODE'); end if;
  fin := (p_jour + interval '2 years')::date;
  update public.vivier_fiches set consentement_le = p_jour, consentement_mode = p_mode, consentement_par = p_auteur, expire_le = fin where id = p_fiche;
  perform public.viv_journaliser('renouvellement', p_jour, p_auteur, p_libelle, p_fiche, null, null, f.expire_le::text, fin::text, p_mode, null, null);
  return jsonb_build_object('ok', true, 'expire_le', fin);
end $$;

-- Suppression réelle (retrait, expiration, intégration). Le serveur supprime D'ABORD le fichier du CV : la fiche n'est déclarée
-- supprimée que si le fichier l'est aussi (rgpd §5.2 point 4) ; sinon la trace dit « non » et la purge est rejouée plus tard.
create or replace function public.viv_supprimer(p_fiche uuid, p_motif text, p_fichier text, p_jour date, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare f public.vivier_fiches; qui text := coalesce(p_libelle, 'Système');
begin
  if p_motif not in ('expiration','retrait','integration') or p_fichier not in ('oui','non','sans_cv') then
    return jsonb_build_object('ok', false, 'code', 'VIV_ERREUR');
  end if;
  select * into f from public.vivier_fiches where id = p_fiche for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'VIV_INTROUVABLE'); end if;
  if p_fichier = 'non' then
    perform public.viv_journaliser('purge_echec', p_jour, p_auteur, qui, p_fiche, null, null, null, null, p_motif, false, 'non');
    return jsonb_build_object('ok', false, 'code', 'VIV_FICHIER');
  end if;
  delete from public.vivier_fiches where id = p_fiche;
  if p_motif = 'retrait' then
    perform public.viv_journaliser('retrait', p_jour, p_auteur, qui, p_fiche, null, null, null, null, null, null, null);
  end if;
  perform public.viv_journaliser('purge', p_jour, p_auteur, qui, p_fiche, null, null, null, null, p_motif, true, p_fichier);
  return jsonb_build_object('ok', true);
end $$;

-- Fiches à purger au jour de référence (expiration strictement antérieure à ce jour, ou candidature réactivée devenue « Intégré »)
create or replace function public.viv_a_purger(p_jour date) returns jsonb
language sql security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', f.id, 'cv_chemin', f.cv_chemin,
           'motif', case when f.expire_le < p_jour then 'expiration' else 'integration' end)), '[]'::jsonb)
    from public.vivier_fiches f
   where f.expire_le < p_jour
      or exists (select 1 from public.vivier_reactivations r join public.candidatures c on c.id = r.carte_id
                  where r.fiche_id = f.id and c.colonne = 'Intégré')
$$;

-- Réactivation vers une offre Publiée (RG-VIV-08) : NOUVELLE candidature « Nouveau », source « Vivier », copie propre du CV,
-- intérêt confirmé obligatoire (V-02). La carte d'origine n'est pas modifiée ; l'expiration de la fiche ne change pas.
create or replace function public.viv_reactiver(
  p_fiche uuid, p_offre uuid, p_jour date, p_interet boolean, p_auteur integer, p_libelle text,
  p_cv_type text, p_cv_chemin text, p_cv_nom text, p_cv_lien text
) returns jsonb language plpgsql security definer set search_path = public as $$
declare f public.vivier_fiches; o public.offres_emploi; nouveau uuid;
begin
  if p_interet is distinct from true then return jsonb_build_object('ok', false, 'code', 'VIV_INTERET'); end if;
  select * into f from public.vivier_fiches where id = p_fiche for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'VIV_INTROUVABLE'); end if;
  if f.expire_le < p_jour then return jsonb_build_object('ok', false, 'code', 'VIV_EXPIREE', 'expire_le', f.expire_le); end if;
  select * into o from public.offres_emploi where id = p_offre for update;
  if not found or o.statut <> 'publiee' then return jsonb_build_object('ok', false, 'code', 'REC_OFFRE_NON_PUBLIEE'); end if;
  if p_jour < o.date_publication then return jsonb_build_object('ok', false, 'code', 'REC_AVANT_PUBLICATION'); end if;
  if exists (select 1 from public.candidatures where offre_id = p_offre and lower(email) = lower(f.email)) then
    return jsonb_build_object('ok', false, 'code', 'REC_DOUBLON');
  end if;
  insert into public.candidatures (offre_id, nom, prenom, email, telephone, source, date_candidature, competences, cv_type, cv_chemin, cv_nom, cv_lien, cree_par)
  values (p_offre, f.nom, f.prenom, f.email, f.telephone, 'Vivier', p_jour, f.competences, p_cv_type, p_cv_chemin, p_cv_nom, p_cv_lien, p_auteur)
  returning id into nouveau;
  insert into public.historique_candidature (candidature_id, evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle)
  values (nouveau, 'creation_vivier', null, 'Nouveau', p_auteur, p_libelle);
  insert into public.vivier_reactivations (fiche_id, carte_id, offre_id) values (p_fiche, nouveau, p_offre);
  perform public.rec_journaliser('candidature_creee', p_auteur, p_libelle, p_offre, nouveau, null, null, 'Vivier');
  perform public.viv_journaliser('reactivation', p_jour, p_auteur, p_libelle, p_fiche, nouveau, p_offre, null, null, null, null, null);
  return jsonb_build_object('ok', true, 'id', nouveau, 'cloture_depassee', o.date_cloture is not null and p_jour > o.date_cloture);
end $$;

-- Fonctions sensibles : le serveur seul (clé de service), jamais public, anon ni authenticated
revoke all on function public.viv_etiquettes_valides(text[]) from public, anon, authenticated;
revoke all on function public.viv_code_etiquettes(text[]) from public, anon, authenticated;
revoke all on function public.viv_journaliser(text, date, integer, text, uuid, uuid, uuid, text, text, text, boolean, text) from public, anon, authenticated;
revoke all on function public.viv_tracer_refus(integer, text, text) from public, anon, authenticated;
revoke all on function public.viv_ajouter(uuid, text, text[], date, integer, text, text, text, text, text) from public, anon, authenticated;
revoke all on function public.viv_modifier_etiquettes(uuid, text[], date, integer, text) from public, anon, authenticated;
revoke all on function public.viv_renouveler(uuid, text, date, integer, text) from public, anon, authenticated;
revoke all on function public.viv_supprimer(uuid, text, text, date, integer, text) from public, anon, authenticated;
revoke all on function public.viv_a_purger(date) from public, anon, authenticated;
revoke all on function public.viv_reactiver(uuid, uuid, date, boolean, integer, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.viv_etiquettes_valides(text[]) to service_role;
grant execute on function public.viv_code_etiquettes(text[]) to service_role;
grant execute on function public.viv_journaliser(text, date, integer, text, uuid, uuid, uuid, text, text, text, boolean, text) to service_role;
grant execute on function public.viv_tracer_refus(integer, text, text) to service_role;
grant execute on function public.viv_ajouter(uuid, text, text[], date, integer, text, text, text, text, text) to service_role;
grant execute on function public.viv_modifier_etiquettes(uuid, text[], date, integer, text) to service_role;
grant execute on function public.viv_renouveler(uuid, text, date, integer, text) to service_role;
grant execute on function public.viv_supprimer(uuid, text, text, date, integer, text) to service_role;
grant execute on function public.viv_a_purger(date) to service_role;
grant execute on function public.viv_reactiver(uuid, uuid, date, boolean, integer, text, text, text, text, text) to service_role;

-- -----------------------------------------------------------------------------
-- Stockage privé des CV du vivier : espace NON public, PDF de 2 Mo au plus, aucune règle d'accès pour un utilisateur connecté
-- (ignoré dans une base sans service de stockage, par exemple les tests).
-- -----------------------------------------------------------------------------
do $$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('cv-vivier', 'cv-vivier', false, 2097152, array['application/pdf'])
    on conflict (id) do update set public = false, file_size_limit = 2097152, allowed_mime_types = array['application/pdf'];
  end if;
end $$;
