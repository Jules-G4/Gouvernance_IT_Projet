-- D-265 (RG-REC-109 à 115) : dossier d'arrivée de la personne recrutée. Fichier IDEMPOTENT.
-- Aucune écriture directe : tout passe par les fonctions ci-dessous (clé de service, après contrôle serveur). RLS fermée sur les nouvelles tables.

alter table public.onboardings
  add column if not exists dossier_statut text not null default 'non_transmis' check (dossier_statut in ('non_transmis','transmis','dpae_faite')),
  add column if not exists acces_envoye_le timestamptz,
  add column if not exists infos_confirmees_le timestamptz,
  add column if not exists infos_modifiees text check (infos_modifiees is null or char_length(infos_modifiees) <= 120),
  add column if not exists sejour_concerne boolean not null default false,
  add column if not exists transmis_le timestamptz,
  add column if not exists rouvert_motif text check (rouvert_motif is null or char_length(rouvert_motif) <= 200),
  add column if not exists dpae_le timestamptz,
  add column if not exists dpae_par integer;

create table if not exists public.onboarding_justificatifs (
  id uuid primary key default gen_random_uuid(),
  onboarding_id uuid not null references public.onboardings(id),
  type text not null check (type in ('identite','secu','rib','sejour')),
  chemin text not null,
  taille integer not null check (taille between 1 and 5242880),
  cree_le timestamptz not null default now(),
  unique (onboarding_id, type)
);

create table if not exists public.onboarding_acces (
  onboarding_id uuid primary key references public.onboardings(id),
  lien_hash text not null,
  code_hash text not null,
  expire_le timestamptz not null,
  essais integer not null default 0,
  utilise_le timestamptz,
  invalide boolean not null default false,
  cree_le timestamptz not null default now()
);

-- Boîte d'envoi de démonstration (S-REC-27) : aucun service d'envoi configuré, les courriels y sont conservés pour le RH_ADMIN seul
create table if not exists public.courriels_demo (
  id uuid primary key default gen_random_uuid(),
  onboarding_id uuid not null references public.onboardings(id),
  destinataire text not null,
  objet text not null,
  corps text not null,
  cree_le timestamptz not null default now()
);

alter table public.onboarding_justificatifs enable row level security;
alter table public.onboarding_acces enable row level security;
alter table public.courriels_demo enable row level security;
revoke all on public.onboarding_justificatifs, public.onboarding_acces, public.courriels_demo from anon, authenticated;

alter table public.journal_recrutement drop constraint if exists journal_recrutement_evenement_check;
alter table public.journal_recrutement add constraint journal_recrutement_evenement_check
  check (evenement in (
    'offre_creee','offre_modifiee','offre_publiee','offre_annulee','offre_reaffectee','candidature_creee',
    'mouvement','refus','cloture_auto','note_ajoutee','entretien_planifie','entretien_realise','entretien_annule',
    'integre','tache_cochee','tache_decochee','arrivee_corrigee','collaborateur_cree','export_pdf','cv_modifie','acces_refuse',
    'depot_annule','purge_carriere','purge_carriere_echec','effacement_carriere','rectification_carriere','cv_efface_carriere',
    'offre_rouverte','offre_dupliquee','grille_enregistree','grille_terminee','motif_precise','cv_analyse','refus_retire','offre_reprise',
    'demande_creee','demande_acceptee','demande_refusee','demande_annulee','echange_ajoute','offre_suivie',
    'acces_arrivee_envoye','acces_arrivee_active','infos_arrivee_modifiees','dossier_arrivee_transmis','dossier_arrivee_rouvert','justificatif_depose','justificatif_supprime','justificatif_lu','dpae_effectuee'));

-- Une personne n'arrive jamais « transmise » sans ses pièces : la fonction de transmission relit tout en base.
create or replace function public.rec_arrivee_contexte(p_onboarding uuid, out o_offre uuid, out o_carte uuid)
language sql security definer set search_path = public as $$
  select c.offre_id, c.id from public.onboardings b join public.candidatures c on c.id = b.candidature_id where b.id = p_onboarding
$$;

-- RG-REC-111 : la personne ne modifie que nom, prénom, date de naissance ; seule la fiche liée à SON dossier est touchée.
create or replace function public.rec_arrivee_modifier_infos(p_onboarding uuid, p_nom text, p_prenom text, p_naissance date, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ob public.onboardings; col public.collaborateurs; champs text[] := '{}'; ctx record;
begin
  select * into ob from public.onboardings where id = p_onboarding for update;
  if not found or ob.id_collaborateur is null then return jsonb_build_object('ok', false, 'code', 'ONB_INTROUVABLE'); end if;
  if ob.dossier_statut <> 'non_transmis' then return jsonb_build_object('ok', false, 'code', 'ONB_TRANSMIS'); end if;
  select * into col from public.collaborateurs where id_collaborateur = ob.id_collaborateur for update;
  if col.nom is distinct from p_nom then champs := array_append(champs, 'nom'); end if;
  if col.prenom is distinct from p_prenom then champs := array_append(champs, 'prénom'); end if;
  if col.date_naissance is distinct from p_naissance then champs := array_append(champs, 'date de naissance'); end if;
  if array_length(champs, 1) is null then return jsonb_build_object('ok', true, 'champs', '[]'::jsonb); end if;
  update public.collaborateurs set nom = p_nom, prenom = p_prenom, date_naissance = p_naissance, modifie_le = now() where id_collaborateur = col.id_collaborateur;
  update public.onboardings set infos_modifiees = left(array_to_string(champs, ', '), 120), infos_confirmees_le = null where id = p_onboarding;
  select * into ctx from public.rec_arrivee_contexte(p_onboarding);
  perform public.rec_journaliser('infos_arrivee_modifiees', p_auteur, p_libelle, ctx.o_offre, ctx.o_carte, null, null, array_to_string(champs, ', '));
  return jsonb_build_object('ok', true, 'champs', to_jsonb(champs));
end $$;

create or replace function public.rec_arrivee_confirmer(p_onboarding uuid, p_sejour boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ob public.onboardings;
begin
  select * into ob from public.onboardings where id = p_onboarding for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ONB_INTROUVABLE'); end if;
  if ob.dossier_statut <> 'non_transmis' then return jsonb_build_object('ok', false, 'code', 'ONB_TRANSMIS'); end if;
  update public.onboardings set infos_confirmees_le = now(), sejour_concerne = coalesce(p_sejour, false) where id = p_onboarding;
  return jsonb_build_object('ok', true);
end $$;

-- RG-REC-112 : un justificatif par type ; le remplacement rend l'ancien chemin pour que le serveur supprime le fichier
create or replace function public.rec_arrivee_deposer(p_onboarding uuid, p_type text, p_chemin text, p_taille integer, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ob public.onboardings; ancien text; ctx record;
begin
  select * into ob from public.onboardings where id = p_onboarding for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ONB_INTROUVABLE'); end if;
  if ob.dossier_statut <> 'non_transmis' then return jsonb_build_object('ok', false, 'code', 'ONB_TRANSMIS'); end if;
  select chemin into ancien from public.onboarding_justificatifs where onboarding_id = p_onboarding and type = p_type;
  delete from public.onboarding_justificatifs where onboarding_id = p_onboarding and type = p_type;
  insert into public.onboarding_justificatifs (onboarding_id, type, chemin, taille) values (p_onboarding, p_type, p_chemin, p_taille);
  select * into ctx from public.rec_arrivee_contexte(p_onboarding);
  perform public.rec_journaliser('justificatif_depose', p_auteur, p_libelle, ctx.o_offre, ctx.o_carte, null, null, p_type);
  return jsonb_build_object('ok', true, 'ancien', ancien);
end $$;

create or replace function public.rec_arrivee_retirer(p_onboarding uuid, p_type text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ob public.onboardings; ancien text; ctx record;
begin
  select * into ob from public.onboardings where id = p_onboarding for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ONB_INTROUVABLE'); end if;
  if ob.dossier_statut <> 'non_transmis' then return jsonb_build_object('ok', false, 'code', 'ONB_TRANSMIS'); end if;
  delete from public.onboarding_justificatifs where onboarding_id = p_onboarding and type = p_type returning chemin into ancien;
  if ancien is null then return jsonb_build_object('ok', false, 'code', 'ONB_INTROUVABLE'); end if;
  select * into ctx from public.rec_arrivee_contexte(p_onboarding);
  perform public.rec_journaliser('justificatif_supprime', p_auteur, p_libelle, ctx.o_offre, ctx.o_carte, null, null, p_type);
  return jsonb_build_object('ok', true, 'ancien', ancien);
end $$;

-- RG-REC-113 : transmission = informations confirmées + pièces obligatoires présentes
create or replace function public.rec_arrivee_transmettre(p_onboarding uuid, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ob public.onboardings; ctx record; manquants text[];
begin
  select * into ob from public.onboardings where id = p_onboarding for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ONB_INTROUVABLE'); end if;
  if ob.dossier_statut <> 'non_transmis' then return jsonb_build_object('ok', false, 'code', 'ONB_TRANSMIS'); end if;
  if ob.infos_confirmees_le is null then return jsonb_build_object('ok', false, 'code', 'ONB_INFOS_NON_CONFIRMEES'); end if;
  select array_agg(t) into manquants from unnest(case when ob.sejour_concerne then array['identite','secu','rib','sejour'] else array['identite','secu','rib'] end) t
   where not exists (select 1 from public.onboarding_justificatifs j where j.onboarding_id = p_onboarding and j.type = t);
  if manquants is not null then return jsonb_build_object('ok', false, 'code', 'ONB_PIECES_MANQUANTES', 'manquants', to_jsonb(manquants)); end if;
  update public.onboardings set dossier_statut = 'transmis', transmis_le = now(), rouvert_motif = null where id = p_onboarding;
  select * into ctx from public.rec_arrivee_contexte(p_onboarding);
  perform public.rec_journaliser('dossier_arrivee_transmis', p_auteur, p_libelle, ctx.o_offre, ctx.o_carte, null, null, null);
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.rec_arrivee_rouvrir(p_onboarding uuid, p_motif text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ob public.onboardings; ctx record;
begin
  select * into ob from public.onboardings where id = p_onboarding for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ONB_INTROUVABLE'); end if;
  if ob.dossier_statut <> 'transmis' then return jsonb_build_object('ok', false, 'code', 'ONB_NON_TRANSMIS'); end if;
  if p_motif is null or char_length(btrim(p_motif)) = 0 or char_length(p_motif) > 200 then return jsonb_build_object('ok', false, 'code', 'ONB_MOTIF'); end if;
  update public.onboardings set dossier_statut = 'non_transmis', infos_confirmees_le = null, rouvert_motif = btrim(p_motif) where id = p_onboarding;
  select * into ctx from public.rec_arrivee_contexte(p_onboarding);
  perform public.rec_journaliser('dossier_arrivee_rouvert', p_auteur, p_libelle, ctx.o_offre, ctx.o_carte, null, null, null);
  return jsonb_build_object('ok', true);
end $$;

-- RG-REC-114 : DPAE effectuée = dossier transmis exigé ; lignes des justificatifs supprimées dans la même opération, chemins rendus au serveur
create or replace function public.rec_arrivee_dpae(p_onboarding uuid, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ob public.onboardings; ctx record; chemins text[];
begin
  select * into ob from public.onboardings where id = p_onboarding for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ONB_INTROUVABLE'); end if;
  if ob.dossier_statut <> 'transmis' then return jsonb_build_object('ok', false, 'code', 'ONB_NON_TRANSMIS'); end if;
  select coalesce(array_agg(chemin), '{}') into chemins from public.onboarding_justificatifs where onboarding_id = p_onboarding;
  delete from public.onboarding_justificatifs where onboarding_id = p_onboarding;
  update public.onboardings set dossier_statut = 'dpae_faite', dpae_le = now(), dpae_par = p_auteur where id = p_onboarding;
  select * into ctx from public.rec_arrivee_contexte(p_onboarding);
  perform public.rec_journaliser('dpae_effectuee', p_auteur, p_libelle, ctx.o_offre, ctx.o_carte, null, array_length(chemins, 1)::text, null);
  return jsonb_build_object('ok', true, 'chemins', to_jsonb(chemins));
end $$;

revoke all on function public.rec_arrivee_contexte(uuid) from public, anon, authenticated;
revoke all on function public.rec_arrivee_modifier_infos(uuid, text, text, date, integer, text) from public, anon, authenticated;
revoke all on function public.rec_arrivee_confirmer(uuid, boolean) from public, anon, authenticated;
revoke all on function public.rec_arrivee_deposer(uuid, text, text, integer, integer, text) from public, anon, authenticated;
revoke all on function public.rec_arrivee_retirer(uuid, text, integer, text) from public, anon, authenticated;
revoke all on function public.rec_arrivee_transmettre(uuid, integer, text) from public, anon, authenticated;
revoke all on function public.rec_arrivee_rouvrir(uuid, text, integer, text) from public, anon, authenticated;
revoke all on function public.rec_arrivee_dpae(uuid, integer, text) from public, anon, authenticated;
grant execute on function public.rec_arrivee_contexte(uuid) to service_role;
grant execute on function public.rec_arrivee_modifier_infos(uuid, text, text, date, integer, text) to service_role;
grant execute on function public.rec_arrivee_confirmer(uuid, boolean) to service_role;
grant execute on function public.rec_arrivee_deposer(uuid, text, text, integer, integer, text) to service_role;
grant execute on function public.rec_arrivee_retirer(uuid, text, integer, text) to service_role;
grant execute on function public.rec_arrivee_transmettre(uuid, integer, text) to service_role;
grant execute on function public.rec_arrivee_rouvrir(uuid, text, integer, text) to service_role;
grant execute on function public.rec_arrivee_dpae(uuid, integer, text) to service_role;

-- Espace privé des justificatifs (distinct des CV) : aucune politique, lecture par adresse temporaire créée par le serveur
do $$ begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit)
    values ('justificatifs-dpae', 'justificatifs-dpae', false, 5242880)
    on conflict (id) do nothing;
  end if;
end $$;
