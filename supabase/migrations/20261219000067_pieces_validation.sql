-- D-680 (RG-ONB-PIE-01 à 06) : validation des pièces du dossier d'arrivée par le RH, motif de refus, contrat signé, relances J-7/J-3/J-1. IDEMPOTENT.
-- Aucune écriture directe : tout passe par des fonctions SQL (clé de service, après contrôle serveur).

alter table public.onboarding_justificatifs drop constraint if exists onboarding_justificatifs_type_check;
alter table public.onboarding_justificatifs add constraint onboarding_justificatifs_type_check check (type in ('contrat','identite','secu','rib','sejour'));
alter table public.onboarding_justificatifs
  add column if not exists statut text not null default 'deposee' check (statut in ('deposee','validee','refusee')),
  add column if not exists motif_refus text check (motif_refus is null or char_length(motif_refus) <= 200),
  add column if not exists verifie_par integer,
  add column if not exists verifie_par_libelle text,
  add column if not exists verifie_le timestamptz;

alter table public.rec_relances_pieces drop constraint if exists rec_relances_pieces_jalon_check;
alter table public.rec_relances_pieces add constraint rec_relances_pieces_jalon_check check (jalon in (10, 7, 5, 3, 1));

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
    'materiel_tache','depart_ouvert','depart_tache','depart_clos','signature_demandee','signature_donnee',
    'justificatif_valide','justificatif_refuse'));

-- Dépôt : un fichier par type ; un remplacement repasse la pièce « déposée » (motif et vérification effacés). Ne touche pas un fichier déjà validé.
create or replace function public.rec_arrivee_deposer(p_onboarding uuid, p_type text, p_chemin text, p_taille integer, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ob public.onboardings; ancien text; ancien_statut text; ctx record;
begin
  select * into ob from public.onboardings where id = p_onboarding for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ONB_INTROUVABLE'); end if;
  if ob.dossier_statut <> 'non_transmis' then return jsonb_build_object('ok', false, 'code', 'ONB_TRANSMIS'); end if;
  select chemin, statut into ancien, ancien_statut from public.onboarding_justificatifs where onboarding_id = p_onboarding and type = p_type;
  if ancien_statut = 'validee' then return jsonb_build_object('ok', false, 'code', 'ONB_PIECE_VALIDEE'); end if;
  delete from public.onboarding_justificatifs where onboarding_id = p_onboarding and type = p_type;
  insert into public.onboarding_justificatifs (onboarding_id, type, chemin, taille) values (p_onboarding, p_type, p_chemin, p_taille);
  select * into ctx from public.rec_arrivee_contexte(p_onboarding);
  perform public.rec_journaliser('justificatif_depose', p_auteur, p_libelle, ctx.o_offre, ctx.o_carte, null, null, p_type);
  return jsonb_build_object('ok', true, 'ancien', ancien);
end $$;

create or replace function public.rec_arrivee_retirer(p_onboarding uuid, p_type text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ob public.onboardings; ancien text; st text; ctx record;
begin
  select * into ob from public.onboardings where id = p_onboarding for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ONB_INTROUVABLE'); end if;
  if ob.dossier_statut <> 'non_transmis' then return jsonb_build_object('ok', false, 'code', 'ONB_TRANSMIS'); end if;
  select statut into st from public.onboarding_justificatifs where onboarding_id = p_onboarding and type = p_type;
  if st = 'validee' then return jsonb_build_object('ok', false, 'code', 'ONB_PIECE_VALIDEE'); end if;
  delete from public.onboarding_justificatifs where onboarding_id = p_onboarding and type = p_type returning chemin into ancien;
  if ancien is null then return jsonb_build_object('ok', false, 'code', 'ONB_INTROUVABLE'); end if;
  select * into ctx from public.rec_arrivee_contexte(p_onboarding);
  perform public.rec_journaliser('justificatif_supprime', p_auteur, p_libelle, ctx.o_offre, ctx.o_carte, null, null, p_type);
  return jsonb_build_object('ok', true, 'ancien', ancien);
end $$;

-- Transmission : le contrat signé fait partie des pièces obligatoires (socle : contrat, identité, RIB, + sécurité sociale)
create or replace function public.rec_arrivee_transmettre(p_onboarding uuid, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ob public.onboardings; ctx record; manquants text[];
begin
  select * into ob from public.onboardings where id = p_onboarding for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ONB_INTROUVABLE'); end if;
  if ob.dossier_statut <> 'non_transmis' then return jsonb_build_object('ok', false, 'code', 'ONB_TRANSMIS'); end if;
  if ob.infos_confirmees_le is null then return jsonb_build_object('ok', false, 'code', 'ONB_INFOS_NON_CONFIRMEES'); end if;
  select array_agg(t) into manquants from unnest(case when ob.sejour_concerne then array['contrat','identite','secu','rib','sejour'] else array['contrat','identite','secu','rib'] end) t
   where not exists (select 1 from public.onboarding_justificatifs j where j.onboarding_id = p_onboarding and j.type = t and j.statut <> 'refusee');
  if manquants is not null then return jsonb_build_object('ok', false, 'code', 'ONB_PIECES_MANQUANTES', 'manquants', to_jsonb(manquants)); end if;
  update public.onboardings set dossier_statut = 'transmis', transmis_le = now(), rouvert_motif = null where id = p_onboarding;
  select * into ctx from public.rec_arrivee_contexte(p_onboarding);
  perform public.rec_journaliser('dossier_arrivee_transmis', p_auteur, p_libelle, ctx.o_offre, ctx.o_carte, null, null, null);
  return jsonb_build_object('ok', true);
end $$;

-- RH : valider une pièce déposée
create or replace function public.rec_piece_valider(p_onboarding uuid, p_type text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ctx record; n integer;
begin
  update public.onboarding_justificatifs set statut = 'validee', motif_refus = null, verifie_par = p_auteur, verifie_par_libelle = p_libelle, verifie_le = case when statut = 'validee' then verifie_le else now() end
   where onboarding_id = p_onboarding and type = p_type and statut in ('deposee','validee');
  get diagnostics n = row_count;
  if n = 0 then return jsonb_build_object('ok', false, 'code', 'ONB_PIECE_INTROUVABLE'); end if;
  select * into ctx from public.rec_arrivee_contexte(p_onboarding);
  perform public.rec_journaliser('justificatif_valide', p_auteur, p_libelle, ctx.o_offre, ctx.o_carte, null, null, p_type);
  return jsonb_build_object('ok', true);
end $$;

-- RH : refuser une pièce avec motif obligatoire ; si le dossier était transmis, il est rouvert pour que la personne redépose
create or replace function public.rec_piece_refuser(p_onboarding uuid, p_type text, p_motif text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ctx record; n integer; m text := btrim(coalesce(p_motif, ''));
begin
  if char_length(m) = 0 or char_length(m) > 200 then return jsonb_build_object('ok', false, 'code', 'ONB_MOTIF'); end if;
  if exists (select 1 from public.onboardings where id = p_onboarding and dossier_statut = 'dpae_faite') then return jsonb_build_object('ok', false, 'code', 'ONB_DPAE_FAITE'); end if;
  update public.onboarding_justificatifs set statut = 'refusee', motif_refus = m, verifie_par = p_auteur, verifie_par_libelle = p_libelle, verifie_le = now()
   where onboarding_id = p_onboarding and type = p_type and statut = 'deposee';
  get diagnostics n = row_count;
  if n = 0 then return jsonb_build_object('ok', false, 'code', 'ONB_PIECE_INTROUVABLE'); end if;
  update public.onboardings set dossier_statut = 'non_transmis', rouvert_motif = left(m, 200) where id = p_onboarding and dossier_statut = 'transmis';
  select * into ctx from public.rec_arrivee_contexte(p_onboarding);
  perform public.rec_journaliser('justificatif_refuse', p_auteur, p_libelle, ctx.o_offre, ctx.o_carte, null, null, p_type);
  return jsonb_build_object('ok', true);
end $$;

-- DPAE : exige le dossier transmis ET toutes les pièces validées par le RH
create or replace function public.rec_arrivee_dpae(p_onboarding uuid, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ob public.onboardings; ctx record; chemins text[];
begin
  select * into ob from public.onboardings where id = p_onboarding for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ONB_INTROUVABLE'); end if;
  if ob.dossier_statut <> 'transmis' then return jsonb_build_object('ok', false, 'code', 'ONB_NON_TRANSMIS'); end if;
  if exists (select 1 from public.onboarding_justificatifs where onboarding_id = p_onboarding and statut <> 'validee') then return jsonb_build_object('ok', false, 'code', 'ONB_PIECES_NON_VALIDEES'); end if;
  select coalesce(array_agg(chemin), '{}') into chemins from public.onboarding_justificatifs where onboarding_id = p_onboarding;
  delete from public.onboarding_justificatifs where onboarding_id = p_onboarding;
  update public.onboardings set dossier_statut = 'dpae_faite', dpae_le = now(), dpae_par = p_auteur where id = p_onboarding;
  select * into ctx from public.rec_arrivee_contexte(p_onboarding);
  perform public.rec_journaliser('dpae_effectuee', p_auteur, p_libelle, ctx.o_offre, ctx.o_carte, null, array_length(chemins, 1)::text, null);
  return jsonb_build_object('ok', true, 'chemins', to_jsonb(chemins));
end $$;

revoke all on function public.rec_piece_valider(uuid, text, integer, text) from public, anon, authenticated;
revoke all on function public.rec_piece_refuser(uuid, text, text, integer, text) from public, anon, authenticated;
grant execute on function public.rec_piece_valider(uuid, text, integer, text) to service_role;
grant execute on function public.rec_piece_refuser(uuid, text, text, integer, text) to service_role;
