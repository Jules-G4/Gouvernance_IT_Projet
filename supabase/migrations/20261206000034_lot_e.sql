-- =============================================================================
-- Lot E (D-316 et suivantes) : migration UNIQUE et cumulative du dernier lot, IDEMPOTENTE, NON destructive. RLS fermée sur chaque table.
-- Lecture tolérante côté application : sans cette migration, les fonctions concernées sont masquées ou refusées proprement.
-- =============================================================================

-- Journal : la liste des événements est reprise en entier (migration 32) et complétée des événements du lot E.
alter table public.journal_recrutement drop constraint if exists journal_recrutement_evenement_check;
alter table public.journal_recrutement add constraint journal_recrutement_evenement_check
  check (evenement in (
    'offre_creee','offre_modifiee','offre_publiee','offre_annulee','offre_reaffectee','candidature_creee',
    'mouvement','refus','cloture_auto','note_ajoutee','entretien_planifie','entretien_realise','entretien_annule',
    'integre','tache_cochee','tache_decochee','arrivee_corrigee','collaborateur_cree','export_pdf','cv_modifie','acces_refuse',
    'depot_annule','purge_carriere','purge_carriere_echec','effacement_carriere','rectification_carriere','cv_efface_carriere',
    'offre_rouverte','offre_dupliquee','grille_enregistree','grille_terminee','motif_precise','cv_analyse','refus_retire','offre_reprise',
    'demande_creee','demande_acceptee','demande_refusee','demande_annulee','echange_ajoute','offre_suivie',
    'acces_arrivee_envoye','acces_arrivee_active','infos_arrivee_modifiees','dossier_arrivee_transmis','dossier_arrivee_rouvert','justificatif_depose','justificatif_supprime','justificatif_lu','dpae_effectuee',
    'questionnaire_integration','point_integration_fait','point_integration_retire','cout_offre_saisi','parrain_choisi','tache_parrain','approbation_demandee','approbation_decidee','lien_creneaux_cree','lien_creneaux_revoque','creneau_choisi',
    -- lot E
    'accuse_lecture','cooptation_recue','cooptation_traitee','relance_pieces'));

-- D-316 (RG-ONB-DOC-01, 02) : accusé de lecture des documents d'accueil par la personne recrutée (preuve de remise : document, date).
create table if not exists public.rec_accuses_lecture (
  onboarding_id uuid not null references public.onboardings(id) on delete cascade,
  document text not null check (document in ('reglement_interieur','charte_informatique','livret_accueil')),
  lu_le timestamptz not null default now(),
  primary key (onboarding_id, document)
);
alter table public.rec_accuses_lecture enable row level security;

create or replace function public.rec_accuser_lecture(p_onboarding uuid, p_document text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ob public.onboardings; c public.candidatures; n integer;
begin
  select * into ob from public.onboardings where id = p_onboarding;
  if not found or ob.id_collaborateur is distinct from p_auteur then return jsonb_build_object('ok', false, 'code', 'REC_ACCES_REFUSE'); end if;
  if p_document not in ('reglement_interieur','charte_informatique','livret_accueil') then return jsonb_build_object('ok', false, 'code', 'REC_ERREUR'); end if;
  insert into public.rec_accuses_lecture (onboarding_id, document) values (p_onboarding, p_document) on conflict do nothing;
  get diagnostics n = row_count;
  if n > 0 then
    select * into c from public.candidatures where id = ob.candidature_id;
    perform public.rec_journaliser('accuse_lecture', p_auteur, p_libelle, c.offre_id, c.id, null, null, p_document);
  end if;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_accuser_lecture(uuid, text, integer, text) from public, anon, authenticated;
grant execute on function public.rec_accuser_lecture(uuid, text, integer, text) to service_role;

-- D-320 (RG-REC-27 bis) : réponse indispensable d'une question à choix unique (aide au tri : alerte sur la fiche, jamais de refus automatique).
alter table public.offre_questions add column if not exists reponse_attendue text check (reponse_attendue is null or char_length(reponse_attendue) between 1 and 80);

-- p_attendues : objet { "rang": "réponse attendue" } ; la réponse doit être l'une des options d'une question « choix » de l'offre.
create or replace function public.rec_definir_attendues(p_offre uuid, p_attendues jsonb, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare k text; v text; q public.offre_questions;
begin
  if p_attendues is null or jsonb_typeof(p_attendues) <> 'object' then return jsonb_build_object('ok', false, 'code', 'REC_QUESTION_VALEUR'); end if;
  for k, v in select key, value #>> '{}' from jsonb_each(p_attendues) loop
    select * into q from public.offre_questions where offre_id = p_offre and rang = k::smallint;
    if not found or q.genre <> 'choix' or not exists (select 1 from jsonb_array_elements_text(q.options) o where o = v) then
      return jsonb_build_object('ok', false, 'code', 'REC_QUESTION_VALEUR');
    end if;
    update public.offre_questions set reponse_attendue = v where id = q.id;
  end loop;
  perform public.rec_journaliser('offre_modifiee', p_auteur, p_libelle, p_offre, null, null, null, 'questions_indispensables');
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_definir_attendues(uuid, jsonb, integer, text) from public, anon, authenticated;
grant execute on function public.rec_definir_attendues(uuid, jsonb, integer, text) to service_role;

-- D-322 (RG-REC-COO-01 à 04) : cooptation. Un collaborateur recommande une personne pour une offre publiée ; le RH la contacte (information de la personne, art. 14 RGPD).
-- Données d'un tiers : conservées 60 jours au plus, supprimées dès que le RH traite la recommandation (le journal garde l'événement, jamais le nom).
create table if not exists public.rec_cooptations (
  id uuid primary key default gen_random_uuid(),
  offre_id uuid not null references public.offres_emploi(id) on delete cascade,
  coopteur_id integer not null,
  coopteur_libelle text not null,
  prenom text not null check (char_length(prenom) between 1 and 100),
  nom text not null check (char_length(nom) between 1 and 100),
  email text not null check (char_length(email) between 3 and 255),
  message text check (message is null or char_length(message) <= 300),
  cree_le timestamptz not null default now()
);
alter table public.rec_cooptations enable row level security;

create or replace function public.rec_coopter(p_offre uuid, p_prenom text, p_nom text, p_email text, p_message text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.offres_emploi;
begin
  delete from public.rec_cooptations where cree_le < now() - interval '60 days';
  select * into o from public.offres_emploi where id = p_offre;
  if not found or o.statut <> 'publiee' then return jsonb_build_object('ok', false, 'code', 'REC_COOPTATION_OFFRE'); end if;
  if (select count(*) from public.rec_cooptations where coopteur_id = p_auteur) >= 5 then return jsonb_build_object('ok', false, 'code', 'REC_COOPTATION_LIMITE'); end if;
  if exists (select 1 from public.rec_cooptations where offre_id = p_offre and lower(email) = lower(p_email))
     or exists (select 1 from public.candidatures where offre_id = p_offre and lower(email) = lower(p_email)) then
    return jsonb_build_object('ok', false, 'code', 'REC_COOPTATION_DOUBLON');
  end if;
  insert into public.rec_cooptations (offre_id, coopteur_id, coopteur_libelle, prenom, nom, email, message)
  values (p_offre, p_auteur, p_libelle, trim(p_prenom), trim(p_nom), trim(p_email), nullif(trim(coalesce(p_message, '')), ''));
  perform public.rec_journaliser('cooptation_recue', p_auteur, p_libelle, p_offre, null);
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_coopter(uuid, text, text, text, text, integer, text) from public, anon, authenticated;
grant execute on function public.rec_coopter(uuid, text, text, text, text, integer, text) to service_role;

-- Le RH traite la recommandation (candidature créée ou classée sans suite) : la ligne et les données du tiers sont supprimées.
create or replace function public.rec_traiter_cooptation(p_id uuid, p_issue text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare x public.rec_cooptations;
begin
  select * into x from public.rec_cooptations where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  delete from public.rec_cooptations where id = p_id;
  perform public.rec_journaliser('cooptation_traitee', p_auteur, p_libelle, x.offre_id, null, null, null, case when p_issue = 'candidature' then 'candidature' else 'sans_suite' end);
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_traiter_cooptation(uuid, text, integer, text) from public, anon, authenticated;
grant execute on function public.rec_traiter_cooptation(uuid, text, integer, text) to service_role;

-- D-325 (RG-ONB-REL-01 à 03) : une relance par jalon (J-10, J-5) et par onboarding au plus.
create table if not exists public.rec_relances_pieces (
  onboarding_id uuid not null references public.onboardings(id) on delete cascade,
  jalon smallint not null check (jalon in (10, 5)),
  envoye_le timestamptz not null default now(),
  primary key (onboarding_id, jalon)
);
alter table public.rec_relances_pieces enable row level security;
