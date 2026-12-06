-- D-303 (RG-ONB-PAR-01 à 03) : parrain d'intégration et ses 3 tâches. Fichier IDEMPOTENT, NON destructif.
-- RLS fermée : tout passe par les fonctions ci-dessous (service_role). Le journal ne contient aucune donnée personnelle de la recrue.

alter table public.onboardings add column if not exists parrain_id integer references public.collaborateurs(id_collaborateur);

create table if not exists public.onboarding_parrain_taches (
  onboarding_id uuid not null references public.onboardings(id) on delete cascade,
  numero smallint not null check (numero between 1 and 3),
  fait_le timestamptz not null default now(),
  primary key (onboarding_id, numero)
);
alter table public.onboarding_parrain_taches enable row level security;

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
    'questionnaire_integration','point_integration_fait','point_integration_retire','cout_offre_saisi','parrain_choisi','tache_parrain'));

-- RG-ONB-PAR-01 : parrain actif, du même service que l'offre, jamais le manager de l'offre ; null = retirer le parrain.
create or replace function public.rec_choisir_parrain(p_onboarding uuid, p_parrain integer, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ob public.onboardings; c public.candidatures; o public.offres_emploi; p public.collaborateurs;
begin
  select * into ob from public.onboardings where id = p_onboarding for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  select * into c from public.candidatures where id = ob.candidature_id;
  select * into o from public.offres_emploi where id = c.offre_id;
  if p_parrain is not null then
    select * into p from public.collaborateurs where id_collaborateur = p_parrain;
    if not found or p.date_embauche > public.date_du_jour_paris() or (p.date_fin_contrat is not null and p.date_fin_contrat < public.date_du_jour_paris())
       or p.code_service is distinct from o.code_service or p.id_collaborateur = o.id_manager or p.id_collaborateur = ob.id_collaborateur then
      return jsonb_build_object('ok', false, 'code', 'REC_PARRAIN_INVALIDE');
    end if;
  end if;
  update public.onboardings set parrain_id = p_parrain where id = p_onboarding;
  perform public.rec_journaliser('parrain_choisi', p_auteur, p_libelle, c.offre_id, c.id, ob.parrain_id::text, p_parrain::text);
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_choisir_parrain(uuid, integer, integer, text) from public, anon, authenticated;
grant execute on function public.rec_choisir_parrain(uuid, integer, integer, text) to service_role;

-- RG-ONB-PAR-02 : seul le parrain de l'onboarding coche ou décoche ses tâches.
create or replace function public.rec_cocher_tache_parrain(p_onboarding uuid, p_numero smallint, p_fait boolean, p_collaborateur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ob public.onboardings; c public.candidatures;
begin
  select * into ob from public.onboardings where id = p_onboarding;
  if not found or ob.parrain_id is distinct from p_collaborateur then return jsonb_build_object('ok', false, 'code', 'REC_ACCES_REFUSE'); end if;
  if p_numero not between 1 and 3 then return jsonb_build_object('ok', false, 'code', 'REC_ERREUR'); end if;
  if p_fait then
    insert into public.onboarding_parrain_taches (onboarding_id, numero) values (p_onboarding, p_numero) on conflict do nothing;
  else
    delete from public.onboarding_parrain_taches where onboarding_id = p_onboarding and numero = p_numero;
  end if;
  select * into c from public.candidatures where id = ob.candidature_id;
  perform public.rec_journaliser('tache_parrain', p_collaborateur, p_libelle, c.offre_id, c.id, null, case when p_fait then 'faite' else 'retiree' end, p_numero::text);
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_cocher_tache_parrain(uuid, smallint, boolean, integer, text) from public, anon, authenticated;
grant execute on function public.rec_cocher_tache_parrain(uuid, smallint, boolean, integer, text) to service_role;
