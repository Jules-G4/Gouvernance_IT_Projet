-- D-291 (RG-REC-124) : suivi d'intégration 30-60-90. Questionnaire d'intégration à J+30 (la personne recrutée répond elle-même)
-- et points à J+60 (mi-parcours) et J+90 (bilan) marqués par le RH. Fichier IDEMPOTENT. RLS fermée : tout passe par les fonctions ci-dessous.
-- Le journal ne contient jamais les réponses ni le commentaire (RG-REC-40).

create table if not exists public.onboarding_questionnaires (
  onboarding_id uuid primary key references public.onboardings(id) on delete cascade,
  reponses smallint[] not null check (array_length(reponses, 1) = 5 and 1 <= all(reponses) and 4 >= all(reponses)),
  commentaire text check (commentaire is null or char_length(commentaire) <= 1000),
  repondu_le timestamptz not null default now()
);
alter table public.onboarding_questionnaires enable row level security;

create table if not exists public.onboarding_points (
  onboarding_id uuid not null references public.onboardings(id) on delete cascade,
  jalon text not null check (jalon in ('j60','j90')),
  fait_le timestamptz not null default now(),
  fait_par integer not null,
  fait_par_libelle text not null,
  primary key (onboarding_id, jalon)
);
alter table public.onboarding_points enable row level security;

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
    'questionnaire_integration','point_integration_fait','point_integration_retire'));

-- La personne répond UNE fois, à partir de J+30 ; l'onboarding est retrouvé par SON identifiant (relu par le serveur, jamais envoyé par le navigateur).
create or replace function public.rec_repondre_questionnaire(p_collaborateur integer, p_reponses smallint[], p_commentaire text, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ob public.onboardings; c public.candidatures;
begin
  select * into ob from public.onboardings where id_collaborateur = p_collaborateur for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if public.date_du_jour_paris() < ob.date_arrivee + 30 then return jsonb_build_object('ok', false, 'code', 'REC_QUESTIONNAIRE_A_VENIR'); end if;
  if exists (select 1 from public.onboarding_questionnaires where onboarding_id = ob.id) then return jsonb_build_object('ok', false, 'code', 'REC_QUESTIONNAIRE_DEJA'); end if;
  if p_reponses is null or array_length(p_reponses, 1) is distinct from 5 or not (1 <= all(p_reponses) and 4 >= all(p_reponses))
     or char_length(coalesce(p_commentaire, '')) > 1000 then
    return jsonb_build_object('ok', false, 'code', 'REC_QUESTIONNAIRE_VALEUR');
  end if;
  select * into c from public.candidatures where id = ob.candidature_id;
  insert into public.onboarding_questionnaires (onboarding_id, reponses, commentaire) values (ob.id, p_reponses, nullif(btrim(coalesce(p_commentaire, '')), ''));
  perform public.rec_journaliser('questionnaire_integration', p_collaborateur, p_libelle, c.offre_id, c.id);
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_repondre_questionnaire(integer, smallint[], text, text) from public, anon, authenticated;
grant execute on function public.rec_repondre_questionnaire(integer, smallint[], text, text) to service_role;

-- Points J+60 et J+90 : marqués (ou retirés) par le RH une fois la personne arrivée.
create or replace function public.rec_marquer_point_integration(p_onboarding uuid, p_jalon text, p_fait boolean, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ob public.onboardings; c public.candidatures;
begin
  select * into ob from public.onboardings where id = p_onboarding for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if p_jalon not in ('j60','j90') then return jsonb_build_object('ok', false, 'code', 'REC_ERREUR'); end if;
  if public.date_du_jour_paris() < ob.date_arrivee then return jsonb_build_object('ok', false, 'code', 'REC_POINT_A_VENIR'); end if;
  select * into c from public.candidatures where id = ob.candidature_id;
  if p_fait then
    insert into public.onboarding_points (onboarding_id, jalon, fait_par, fait_par_libelle) values (p_onboarding, p_jalon, p_auteur, p_libelle)
    on conflict (onboarding_id, jalon) do nothing;
  else
    delete from public.onboarding_points where onboarding_id = p_onboarding and jalon = p_jalon;
  end if;
  perform public.rec_journaliser(case when p_fait then 'point_integration_fait' else 'point_integration_retire' end, p_auteur, p_libelle, c.offre_id, c.id, null, null, p_jalon);
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_marquer_point_integration(uuid, text, boolean, integer, text) from public, anon, authenticated;
grant execute on function public.rec_marquer_point_integration(uuid, text, boolean, integer, text) to service_role;
