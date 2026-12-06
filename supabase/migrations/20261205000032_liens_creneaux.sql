-- D-303 (RG-REC-134 à 137) : auto-planification par lien. Le RH propose 3 à 8 créneaux ; le candidat choisit sur une page publique
-- (jeton aléatoire, seulement son empreinte SHA-256 en base, valable 7 jours, un seul usage). Fichier IDEMPOTENT, NON destructif. RLS fermée.

create table if not exists public.rec_liens_creneaux (
  id uuid primary key default gen_random_uuid(),
  candidature_id uuid not null references public.candidatures(id) on delete cascade,
  jeton_hash text not null unique check (char_length(jeton_hash) = 64),
  creneaux timestamptz[] not null check (cardinality(creneaux) between 3 and 8),
  type_entretien text not null check (type_entretien in ('Téléphonique','Visio','Présentiel')),
  duree_minutes integer not null check (duree_minutes between 15 and 240 and duree_minutes % 15 = 0),
  interlocuteurs integer[] not null check (cardinality(interlocuteurs) between 1 and 5),
  cree_par integer not null,
  cree_par_libelle text not null,
  cree_le timestamptz not null default now(),
  expire_le timestamptz not null,
  utilise_le timestamptz,
  revoque_le timestamptz,
  entretien_id uuid
);
create index if not exists rec_liens_creneaux_carte_idx on public.rec_liens_creneaux (candidature_id);
alter table public.rec_liens_creneaux enable row level security;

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
    'questionnaire_integration','point_integration_fait','point_integration_retire','cout_offre_saisi','parrain_choisi','tache_parrain','approbation_demandee','approbation_decidee','lien_creneaux_cree','lien_creneaux_revoque','creneau_choisi'));

-- RG-REC-134 : un seul lien actif par candidature (l'ancien est révoqué).
create or replace function public.rec_creer_lien_creneaux(p_carte uuid, p_hash text, p_creneaux timestamptz[], p_type text, p_duree integer, p_interlocuteurs integer[], p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.candidatures;
begin
  select * into c from public.candidatures where id = p_carte for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if c.colonne <> 'Présélectionné' then return jsonb_build_object('ok', false, 'code', 'REC_CRENEAUX_ETAPE'); end if;
  if cardinality(p_creneaux) not between 3 and 8 or exists (select 1 from unnest(p_creneaux) x where x <= now()) then
    return jsonb_build_object('ok', false, 'code', 'REC_CRENEAUX_VALEUR');
  end if;
  update public.rec_liens_creneaux set revoque_le = now() where candidature_id = p_carte and utilise_le is null and revoque_le is null;
  insert into public.rec_liens_creneaux (candidature_id, jeton_hash, creneaux, type_entretien, duree_minutes, interlocuteurs, cree_par, cree_par_libelle, expire_le)
    values (p_carte, p_hash, p_creneaux, p_type, p_duree, p_interlocuteurs, p_auteur, p_libelle, now() + interval '7 days');
  perform public.rec_journaliser('lien_creneaux_cree', p_auteur, p_libelle, c.offre_id, c.id, null, null, cardinality(p_creneaux)::text);
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_creer_lien_creneaux(uuid, text, timestamptz[], text, integer, integer[], integer, text) from public, anon, authenticated;
grant execute on function public.rec_creer_lien_creneaux(uuid, text, timestamptz[], text, integer, integer[], integer, text) to service_role;

-- RG-REC-137 : révocable à tout moment.
create or replace function public.rec_revoquer_lien_creneaux(p_carte uuid, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.candidatures;
begin
  select * into c from public.candidatures where id = p_carte;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  update public.rec_liens_creneaux set revoque_le = now() where candidature_id = p_carte and utilise_le is null and revoque_le is null;
  perform public.rec_journaliser('lien_creneaux_revoque', p_auteur, p_libelle, c.offre_id, c.id);
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_revoquer_lien_creneaux(uuid, integer, text) from public, anon, authenticated;
grant execute on function public.rec_revoquer_lien_creneaux(uuid, integer, text) to service_role;

-- RG-REC-136 : le candidat choisit un créneau du lien ; même planification que la saisie manuelle (au nom de la personne RH qui a créé le lien).
create or replace function public.rec_choisir_creneau(p_hash text, p_debut timestamptz)
returns jsonb language plpgsql security definer set search_path = public as $$
declare l public.rec_liens_creneaux; c public.candidatures; r jsonb;
begin
  select * into l from public.rec_liens_creneaux where jeton_hash = p_hash for update;
  if not found or l.revoque_le is not null or l.utilise_le is not null or l.expire_le < now() then return jsonb_build_object('ok', false, 'code', 'REC_LIEN_INVALIDE'); end if;
  if not (p_debut = any(l.creneaux)) or p_debut <= now() then return jsonb_build_object('ok', false, 'code', 'REC_CRENEAU_INVALIDE'); end if;
  select * into c from public.candidatures where id = l.candidature_id;
  if c.colonne not in ('Présélectionné','Entretien planifié') then return jsonb_build_object('ok', false, 'code', 'REC_LIEN_INVALIDE'); end if;
  r := public.rec_planifier_entretien(l.candidature_id, l.type_entretien, p_debut, l.duree_minutes, l.interlocuteurs, l.cree_par, l.cree_par_libelle);
  if not coalesce((r->>'ok')::boolean, false) then return r; end if;
  update public.rec_liens_creneaux set utilise_le = now(), entretien_id = (r->>'id')::uuid where id = l.id;
  perform public.rec_journaliser('creneau_choisi', l.cree_par, 'Candidat (lien de créneaux)', c.offre_id, c.id);
  return jsonb_build_object('ok', true, 'carte', c.id, 'colonne', c.colonne, 'auteur', l.cree_par, 'libelle', l.cree_par_libelle, 'entretien', r->>'id');
end $$;
revoke all on function public.rec_choisir_creneau(text, timestamptz) from public, anon, authenticated;
grant execute on function public.rec_choisir_creneau(text, timestamptz) to service_role;
