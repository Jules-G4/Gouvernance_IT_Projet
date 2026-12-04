-- D-244 (M5) : demande de recrutement du manager (écart au CDC §7.1 validé par Elsa PAYAN le 04/12/2026). Fichier IDEMPOTENT.
-- Le manager dépose un besoin ; le RH l'accepte ou le refuse (motif obligatoire) ; l'offre reste créée par le RH. RLS fermée : accès par fonctions SQL (service_role).
create table if not exists public.demandes_recrutement (
  id             uuid primary key default gen_random_uuid(),
  id_manager     integer not null references public.collaborateurs(id_collaborateur),
  intitule       text not null check (char_length(intitule) between 3 and 100),
  code_service   text check (code_service is null or code_service in ('RH','IT','COMPTA','VENTES','LOG','MKT','JUR','DIR','ACHAT')),
  nb_postes      integer not null default 1 check (nb_postes between 1 and 20),
  type_contrat   text check (type_contrat is null or char_length(type_contrat) <= 40),
  justification  text not null check (char_length(justification) between 10 and 1000),
  statut         text not null default 'en_attente' check (statut in ('en_attente','acceptee','refusee','annulee')),
  motif_decision text check (motif_decision is null or char_length(motif_decision) <= 500),
  decide_par     integer,
  decide_le      timestamptz,
  cree_le        timestamptz not null default now()
);
create index if not exists demandes_recrutement_manager_idx on public.demandes_recrutement (id_manager, statut);
alter table public.demandes_recrutement enable row level security;

alter table public.journal_recrutement drop constraint if exists journal_recrutement_evenement_check;
alter table public.journal_recrutement add constraint journal_recrutement_evenement_check
  check (evenement in (
    'offre_creee','offre_modifiee','offre_publiee','offre_annulee','offre_reaffectee','candidature_creee',
    'mouvement','refus','cloture_auto','note_ajoutee','entretien_planifie','entretien_realise','entretien_annule',
    'integre','tache_cochee','tache_decochee','arrivee_corrigee','collaborateur_cree','export_pdf','cv_modifie','acces_refuse',
    'depot_annule','purge_carriere','purge_carriere_echec','effacement_carriere','rectification_carriere','cv_efface_carriere',
    'offre_rouverte','offre_dupliquee','grille_enregistree','grille_terminee','motif_precise','cv_analyse','refus_retire','offre_reprise',
    'demande_creee','demande_acceptee','demande_refusee','demande_annulee'));

create or replace function public.rec_demande_creer(p_manager integer, p_libelle text, p_v jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare d_id uuid;
begin
  insert into public.demandes_recrutement (id_manager, intitule, code_service, nb_postes, type_contrat, justification)
  values (p_manager, btrim(p_v->>'intitule'), nullif(p_v->>'code_service',''), coalesce((p_v->>'nb_postes')::integer, 1), nullif(p_v->>'type_contrat',''), btrim(p_v->>'justification'))
  returning id into d_id;
  perform public.rec_journaliser('demande_creee', p_manager, p_libelle, null, null, null, 'en_attente', null);
  return jsonb_build_object('ok', true, 'id', d_id);
end $$;

create or replace function public.rec_demande_decider(p_id uuid, p_decision text, p_motif text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare d public.demandes_recrutement;
begin
  select * into d from public.demandes_recrutement where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if p_decision not in ('acceptee','refusee') or d.statut <> 'en_attente' then return jsonb_build_object('ok', false, 'code', 'REC_DEMANDE_TRAITEE'); end if;
  if p_decision = 'refusee' and char_length(btrim(coalesce(p_motif, ''))) < 3 then return jsonb_build_object('ok', false, 'code', 'REC_MOTIF_DEMANDE'); end if;
  update public.demandes_recrutement set statut = p_decision, motif_decision = nullif(btrim(coalesce(p_motif, '')), ''), decide_par = p_auteur, decide_le = now() where id = p_id;
  perform public.rec_journaliser('demande_' || p_decision, p_auteur, p_libelle, null, null, 'en_attente', p_decision, null);
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.rec_demande_annuler(p_id uuid, p_manager integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare d public.demandes_recrutement;
begin
  select * into d from public.demandes_recrutement where id = p_id and id_manager = p_manager for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if d.statut <> 'en_attente' then return jsonb_build_object('ok', false, 'code', 'REC_DEMANDE_TRAITEE'); end if;
  update public.demandes_recrutement set statut = 'annulee', decide_le = now() where id = p_id;
  perform public.rec_journaliser('demande_annulee', p_manager, p_libelle, null, null, 'en_attente', 'annulee', null);
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.rec_demande_creer(integer, text, jsonb) from public, anon, authenticated;
revoke all on function public.rec_demande_decider(uuid, text, text, integer, text) from public, anon, authenticated;
revoke all on function public.rec_demande_annuler(uuid, integer, text) from public, anon, authenticated;
grant execute on function public.rec_demande_creer(integer, text, jsonb) to service_role;
grant execute on function public.rec_demande_decider(uuid, text, text, integer, text) to service_role;
grant execute on function public.rec_demande_annuler(uuid, integer, text) to service_role;
