-- D-303 (RG-REC-131 à 133) : approbation de l'offre (salaire proposé) par le manager de l'offre avant « Offre envoyée ».
-- Fichier IDEMPOTENT, NON destructif. RLS fermée. Le journal garde la décision, jamais le salaire ni le motif (RG-REC-40).

create table if not exists public.rec_approbations_offre (
  candidature_id uuid primary key references public.candidatures(id) on delete cascade,
  salaire numeric(10,2) not null check (salaire > 0 and salaire <= 100000),
  statut text not null check (statut in ('en_attente','approuvee','refusee')),
  demande_par integer not null,
  demande_par_libelle text not null,
  demande_le timestamptz not null default now(),
  decide_par integer,
  decide_par_libelle text,
  decide_le timestamptz,
  motif text check (motif is null or char_length(motif) <= 255)
);
alter table public.rec_approbations_offre enable row level security;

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
    'questionnaire_integration','point_integration_fait','point_integration_retire','cout_offre_saisi','parrain_choisi','tache_parrain','approbation_demandee','approbation_decidee'));

-- RG-REC-131, 133 : (re)demande par le RH ; un nouveau salaire remet l'approbation en attente.
create or replace function public.rec_demander_approbation(p_carte uuid, p_salaire numeric, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.candidatures; x public.rec_approbations_offre;
begin
  select * into c from public.candidatures where id = p_carte for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if c.colonne not in ('Présélectionné','Entretien planifié') then return jsonb_build_object('ok', false, 'code', 'REC_APPROBATION_ETAPE'); end if;
  if p_salaire is null or p_salaire <= 0 or p_salaire > 100000 then return jsonb_build_object('ok', false, 'code', 'REC_SALAIRE_VALEUR'); end if;
  select * into x from public.rec_approbations_offre where candidature_id = p_carte;
  if found and x.statut = 'approuvee' and x.salaire = round(p_salaire, 2) then return jsonb_build_object('ok', true); end if;
  insert into public.rec_approbations_offre (candidature_id, salaire, statut, demande_par, demande_par_libelle)
    values (p_carte, round(p_salaire, 2), 'en_attente', p_auteur, p_libelle)
  on conflict (candidature_id) do update set salaire = excluded.salaire, statut = 'en_attente', demande_par = excluded.demande_par,
    demande_par_libelle = excluded.demande_par_libelle, demande_le = now(), decide_par = null, decide_par_libelle = null, decide_le = null, motif = null;
  perform public.rec_journaliser('approbation_demandee', p_auteur, p_libelle, c.offre_id, c.id);
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_demander_approbation(uuid, numeric, integer, text) from public, anon, authenticated;
grant execute on function public.rec_demander_approbation(uuid, numeric, integer, text) to service_role;

-- RG-REC-131 : décision (le droit de décider est vérifié par le service : manager de l'offre, ou RH en secours) ; motif obligatoire si refus.
create or replace function public.rec_decider_approbation(p_carte uuid, p_approuve boolean, p_motif text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.candidatures; x public.rec_approbations_offre;
begin
  select * into x from public.rec_approbations_offre where candidature_id = p_carte for update;
  if not found or x.statut <> 'en_attente' then return jsonb_build_object('ok', false, 'code', 'REC_APPROBATION_ABSENTE'); end if;
  if not p_approuve and char_length(btrim(coalesce(p_motif, ''))) = 0 then return jsonb_build_object('ok', false, 'code', 'REC_MOTIF_REQUIS'); end if;
  if char_length(coalesce(p_motif, '')) > 255 then return jsonb_build_object('ok', false, 'code', 'REC_COMMENTAIRE_LONG'); end if;
  update public.rec_approbations_offre set statut = case when p_approuve then 'approuvee' else 'refusee' end, decide_par = p_auteur, decide_par_libelle = p_libelle,
    decide_le = now(), motif = nullif(btrim(coalesce(p_motif, '')), '') where candidature_id = p_carte;
  select * into c from public.candidatures where id = p_carte;
  perform public.rec_journaliser('approbation_decidee', p_auteur, p_libelle, c.offre_id, c.id, null, case when p_approuve then 'approuvee' else 'refusee' end);
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_decider_approbation(uuid, boolean, text, integer, text) from public, anon, authenticated;
grant execute on function public.rec_decider_approbation(uuid, boolean, text, integer, text) to service_role;
