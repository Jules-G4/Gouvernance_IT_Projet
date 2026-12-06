-- D-328 à D-334 : écarts « best of breed ». Fichier IDEMPOTENT, regroupé (agenda, références externes, cycle de vie, signature). RLS fermée : accès par le serveur (service_role).

-- ---------------------------------------------------------------------------
-- 1. Agenda abonnable (D-329) : seul l'EMPREINTE du lien est conservée ; le lien en clair n'est montré qu'une fois ; régénérer = révoquer l'ancien.
-- ---------------------------------------------------------------------------
create table if not exists public.agenda_jetons (
  id_collaborateur integer primary key references public.collaborateurs(id_collaborateur) on delete cascade,
  empreinte        text not null unique check (char_length(empreinte) = 64),
  cree_le          timestamptz not null default now()
);
alter table public.agenda_jetons enable row level security;

-- ---------------------------------------------------------------------------
-- 2. Références externes (D-331) : chiffres de marché SAISIS par le RH (jamais inventés par l'application), un par indicateur.
-- ---------------------------------------------------------------------------
create table if not exists public.references_externes (
  indicateur text primary key check (indicateur in ('anciennete_moyenne','salaire_moyen','turnover','taux_integration')),
  valeur     numeric not null check (valeur >= 0 and valeur <= 1000000),
  source     text not null check (char_length(source) between 3 and 200),
  annee      integer not null check (annee between 2000 and 2100),
  saisi_par  integer,
  saisi_le   timestamptz not null default now()
);
alter table public.references_externes enable row level security;

-- ---------------------------------------------------------------------------
-- 3. Cycle de vie : checklist matériel et accès IT à l'arrivée (D-332) et offboarding (D-333). Journal étendu.
-- ---------------------------------------------------------------------------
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
    'accuse_lecture','cooptation_recue','cooptation_traitee','relance_pieces',
    -- D-332 à D-334
    'materiel_tache','depart_ouvert','depart_tache','depart_clos','signature_demandee','signature_donnee'));

-- D-332 : une ligne = une tâche de matériel / accès IT faite pour une arrivée (comme les tâches du parrain).
create table if not exists public.materiel_taches (
  onboarding_id uuid not null references public.onboardings(id) on delete cascade,
  code    text not null check (char_length(code) between 2 and 40),
  fait_le timestamptz not null default now(),
  fait_par integer,
  primary key (onboarding_id, code)
);
alter table public.materiel_taches enable row level security;

-- D-333 : dossier de départ (un seul en cours par personne). Le motif est une donnée RH sensible : RH_ADMIN seulement, jamais dans le journal.
create table if not exists public.departs (
  id_collaborateur integer primary key references public.collaborateurs(id_collaborateur) on delete cascade,
  date_depart date not null,
  motif   text not null check (motif in ('demission','rupture_conventionnelle','licenciement','fin_cdd','fin_periode_essai','retraite','mutation','autre')),
  statut  text not null default 'en_cours' check (statut in ('en_cours','termine','annule')),
  ouvert_par integer, ouvert_le timestamptz not null default now(), clos_le timestamptz
);
alter table public.departs enable row level security;
create table if not exists public.departs_taches (
  id_collaborateur integer not null references public.departs(id_collaborateur) on delete cascade,
  code    text not null check (char_length(code) between 2 and 40),
  fait_le timestamptz not null default now(),
  fait_par integer,
  primary key (id_collaborateur, code)
);
alter table public.departs_taches enable row level security;

create or replace function public.rec_materiel_cocher(p_onboarding uuid, p_code text, p_fait boolean, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ob public.onboardings;
begin
  select * into ob from public.onboardings where id = p_onboarding for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if p_fait then
    insert into public.materiel_taches (onboarding_id, code, fait_par) values (p_onboarding, p_code, p_auteur) on conflict do nothing;
  else
    delete from public.materiel_taches where onboarding_id = p_onboarding and code = p_code;
  end if;
  perform public.rec_journaliser('materiel_tache', p_auteur, p_libelle, null, ob.candidature_id, null, case when p_fait then 'fait' else 'a_faire' end, p_code);
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.rec_depart_ouvrir(p_collaborateur integer, p_date date, p_motif text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.collaborateurs; d public.departs;
begin
  select * into c from public.collaborateurs where id_collaborateur = p_collaborateur;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if c.date_embauche > public.date_du_jour_paris() or (c.date_fin_contrat is not null and c.date_fin_contrat < public.date_du_jour_paris()) then
    return jsonb_build_object('ok', false, 'code', 'REC_DEPART_INACTIF'); end if;
  if p_date < c.date_embauche then return jsonb_build_object('ok', false, 'code', 'REC_DEPART_DATE'); end if;
  select * into d from public.departs where id_collaborateur = p_collaborateur for update;
  if found and d.statut = 'en_cours' then return jsonb_build_object('ok', false, 'code', 'REC_DEPART_EXISTE'); end if;
  insert into public.departs (id_collaborateur, date_depart, motif, statut, ouvert_par, ouvert_le, clos_le) values (p_collaborateur, p_date, p_motif, 'en_cours', p_auteur, now(), null)
  on conflict (id_collaborateur) do update set date_depart = excluded.date_depart, motif = excluded.motif, statut = 'en_cours', ouvert_par = excluded.ouvert_par, ouvert_le = now(), clos_le = null;
  delete from public.departs_taches where id_collaborateur = p_collaborateur;
  perform public.rec_journaliser('depart_ouvert', p_auteur, p_libelle, null, null, null, 'en_cours', null);
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.rec_depart_cocher(p_collaborateur integer, p_code text, p_fait boolean, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare d public.departs;
begin
  select * into d from public.departs where id_collaborateur = p_collaborateur for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if d.statut <> 'en_cours' then return jsonb_build_object('ok', false, 'code', 'REC_DEPART_CLOS'); end if;
  if p_fait then insert into public.departs_taches (id_collaborateur, code, fait_par) values (p_collaborateur, p_code, p_auteur) on conflict do nothing;
  else delete from public.departs_taches where id_collaborateur = p_collaborateur and code = p_code; end if;
  perform public.rec_journaliser('depart_tache', p_auteur, p_libelle, null, null, null, case when p_fait then 'fait' else 'a_faire' end, p_code);
  return jsonb_build_object('ok', true);
end $$;

-- Clôture : « termine » exige toutes les tâches obligatoires (liste transmise par le serveur, qui la tient de cycle-regles) ; « annule » : sans condition.
create or replace function public.rec_depart_clore(p_collaborateur integer, p_statut text, p_obligatoires text[], p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare d public.departs; manque integer;
begin
  select * into d from public.departs where id_collaborateur = p_collaborateur for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if d.statut <> 'en_cours' or p_statut not in ('termine','annule') then return jsonb_build_object('ok', false, 'code', 'REC_DEPART_CLOS'); end if;
  if p_statut = 'termine' then
    select count(*) into manque from unnest(p_obligatoires) o where not exists (select 1 from public.departs_taches t where t.id_collaborateur = p_collaborateur and t.code = o);
    if manque > 0 then return jsonb_build_object('ok', false, 'code', 'REC_DEPART_INCOMPLET', 'manque', manque); end if;
  end if;
  update public.departs set statut = p_statut, clos_le = now() where id_collaborateur = p_collaborateur;
  perform public.rec_journaliser('depart_clos', p_auteur, p_libelle, null, null, 'en_cours', p_statut, null);
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.rec_materiel_cocher(uuid, text, boolean, integer, text) from public, anon, authenticated;
revoke all on function public.rec_depart_ouvrir(integer, date, text, integer, text) from public, anon, authenticated;
revoke all on function public.rec_depart_cocher(integer, text, boolean, integer, text) from public, anon, authenticated;
revoke all on function public.rec_depart_clore(integer, text, text[], integer, text) from public, anon, authenticated;
grant execute on function public.rec_materiel_cocher(uuid, text, boolean, integer, text) to service_role;
grant execute on function public.rec_depart_ouvrir(integer, date, text, integer, text) to service_role;
grant execute on function public.rec_depart_cocher(integer, text, boolean, integer, text) to service_role;
grant execute on function public.rec_depart_clore(integer, text, text[], integer, text) to service_role;

-- ---------------------------------------------------------------------------
-- 4. Signature électronique SIMPLE de l'offre de contrat (D-334) : le candidat lit le document, saisit son nom et accepte ou refuse par un lien secret.
--    Preuve conservée : empreinte SHA-256 du document, date et heure, nom saisi, empreinte (hachée) de l'adresse du visiteur. Seule l'empreinte du lien est stockée.
--    Niveau « signature électronique simple » (règlement eIDAS) : pas de certificat. Un prestataire qualifié se branche à la place (voir docs/regles/simplifications.md).
-- ---------------------------------------------------------------------------
create table if not exists public.signatures_offre (
  id uuid primary key default gen_random_uuid(),
  candidature_id uuid not null references public.candidatures(id) on delete cascade,
  empreinte_lien text not null unique check (char_length(empreinte_lien) = 64),
  empreinte_document text not null check (char_length(empreinte_document) = 64),
  edite_le timestamptz not null,
  expire_le timestamptz not null,
  conditions jsonb not null default '{}'::jsonb,
  statut text not null default 'en_attente' check (statut in ('en_attente','signee','refusee','annulee')),
  demande_par integer,
  demande_le timestamptz not null default now(),
  decide_le timestamptz,
  nom_saisi text check (nom_saisi is null or char_length(nom_saisi) <= 100),
  empreinte_visiteur text
);
create unique index if not exists signatures_offre_une_en_attente on public.signatures_offre (candidature_id) where statut = 'en_attente';
alter table public.signatures_offre enable row level security;

create or replace function public.rec_signature_demander(p_carte uuid, p_empreinte_lien text, p_empreinte_doc text, p_edite timestamptz, p_expire timestamptz, p_conditions jsonb, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.candidatures;
begin
  select * into c from public.candidatures where id = p_carte for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  update public.signatures_offre set statut = 'annulee', decide_le = now() where candidature_id = p_carte and statut = 'en_attente';
  insert into public.signatures_offre (candidature_id, empreinte_lien, empreinte_document, edite_le, expire_le, conditions, demande_par)
  values (p_carte, p_empreinte_lien, p_empreinte_doc, p_edite, p_expire, coalesce(p_conditions, '{}'::jsonb), p_auteur);
  perform public.rec_journaliser('signature_demandee', p_auteur, p_libelle, c.offre_id, p_carte);
  return jsonb_build_object('ok', true);
end $$;

-- Décision du candidat (appel public protégé par le secret du lien) : une seule décision, avant l'expiration, sur le document tel qu'il a été demandé.
create or replace function public.rec_signature_decider(p_empreinte_lien text, p_decision text, p_nom text, p_empreinte_doc text, p_visiteur text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.signatures_offre; c public.candidatures;
begin
  select * into s from public.signatures_offre where empreinte_lien = p_empreinte_lien for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if s.statut <> 'en_attente' then return jsonb_build_object('ok', false, 'code', 'REC_SIGNATURE_DEJA'); end if;
  if s.expire_le < now() then return jsonb_build_object('ok', false, 'code', 'REC_SIGNATURE_EXPIREE'); end if;
  if p_decision not in ('signee','refusee') then return jsonb_build_object('ok', false, 'code', 'REC_ERREUR'); end if;
  if p_decision = 'signee' and (p_empreinte_doc is distinct from s.empreinte_document or char_length(btrim(coalesce(p_nom,''))) < 3) then
    return jsonb_build_object('ok', false, 'code', 'REC_SIGNATURE_EXPIREE'); end if;
  update public.signatures_offre set statut = p_decision, decide_le = now(), nom_saisi = left(btrim(coalesce(p_nom,'')), 100), empreinte_visiteur = p_visiteur where id = s.id;
  select * into c from public.candidatures where id = s.candidature_id;
  perform public.rec_journaliser('signature_donnee', null, 'Candidat', c.offre_id, s.candidature_id, null, p_decision);
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.rec_signature_demander(uuid, text, text, timestamptz, timestamptz, jsonb, integer, text) from public, anon, authenticated;
revoke all on function public.rec_signature_decider(text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.rec_signature_demander(uuid, text, text, timestamptz, timestamptz, jsonb, integer, text) to service_role;
grant execute on function public.rec_signature_decider(text, text, text, text, text) to service_role;
