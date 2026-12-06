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
    'accuse_lecture'));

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
