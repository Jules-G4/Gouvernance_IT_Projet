-- =============================================================================
-- Alignement strict sur le cahier des charges (D-129 à D-137 ; RG-GTA-143, RG-ENT-27 à 30, RG-REC-52, 53)
-- Fichier IDEMPOTENT : rejouable sans erreur. Chaque fonction est la copie de la version en vigueur ; seules les lignes
-- marquées « D-1xx » changent. Aucune donnée existante n'est modifiée ni supprimée.
-- =============================================================================

-- 1. Absences (RG-GTA-143, D-129) : une Maladie se valide ou se refuse (motif obligatoire), comme les autres types
update public.types_absence set refusable = true where code = 'Maladie' and refusable = false;

create or replace function public.decider_absence(
  p_id uuid, p_auteur integer, p_auteur_libelle text, p_action text, p_duree numeric,
  p_motif text, p_commentaire text, p_pour_compte integer, p_delegation uuid
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  d public.demandes_absence%rowtype;
  t public.types_absence%rowtype;
  v_solde numeric;
  v_conflit jsonb;
  v_nouveau text;
begin
  if p_action not in ('valider','refuser') then -- D-129 : « prendre_en_compte » n'existe plus
    return jsonb_build_object('ok', false, 'code', 'action_inconnue');
  end if;
  select * into d from public.demandes_absence where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'introuvable'); end if;
  if d.id_collaborateur = p_auteur then
    return jsonb_build_object('ok', false, 'code', 'propre_demande');
  end if;
  if d.statut <> 'en_attente' then
    return jsonb_build_object('ok', false, 'code', 'pas_en_attente',
      'statut', d.statut, 'decide_par', d.decide_par, 'decide_le', d.decide_le);
  end if;
  select * into t from public.types_absence where code = d.type_absence;

  if p_action = 'refuser' then
    if not t.refusable then return jsonb_build_object('ok', false, 'code', 'maladie_non_refusable'); end if;
    if p_motif is null or p_motif not in ('Nécessités de service','Solde insuffisant','Période déjà très demandée dans l''équipe','Autre motif') then
      return jsonb_build_object('ok', false, 'code', 'motif_manquant');
    end if;
    if p_motif = 'Autre motif' and (p_commentaire is null or btrim(p_commentaire) = '') then
      return jsonb_build_object('ok', false, 'code', 'commentaire_manquant');
    end if;
    update public.demandes_absence
       set statut = 'refusee', motif_refus = p_motif, commentaire_refus = nullif(btrim(coalesce(p_commentaire, '')), ''),
           decide_par = p_auteur, decide_pour_compte_de = p_pour_compte, decide_le = now()
     where id = p_id;
    insert into public.journal_absences (evenement, auteur_id, auteur_libelle, demande_id, id_collaborateur,
        ancien_statut, nouveau_statut, type_absence, duree, motif, commentaire_present, pour_compte_de, delegation_id)
    values ('refus', p_auteur, p_auteur_libelle, p_id, d.id_collaborateur, 'en_attente', 'refusee', d.type_absence,
        d.duree, p_motif, nullif(btrim(coalesce(p_commentaire, '')), '') is not null, p_pour_compte, p_delegation);
    return jsonb_build_object('ok', true, 'statut', 'refusee');
  end if;

  -- valider : tous les types, Maladie comprise (D-129)
  perform pg_advisory_xact_lock(hashtext('absence:' || d.id_collaborateur));
  v_conflit := public.chevauchement_absence(d.id_collaborateur, d.date_debut, d.date_fin, d.debut_apres_midi, d.fin_a_midi, d.id);
  if v_conflit is not null then
    return jsonb_build_object('ok', false, 'code', 'chevauchement') || jsonb_build_object('conflit', v_conflit);
  end if;
  v_solde := null;
  if t.solde_deduit is not null then
    select case t.solde_deduit when 'cp' then solde_cp else solde_rtt end into v_solde
      from public.collaborateurs where id_collaborateur = d.id_collaborateur for update;
    if v_solde is null or p_duree > v_solde then
      return jsonb_build_object('ok', false, 'code', 'solde_insuffisant', 'solde', v_solde, 'duree', p_duree);
    end if;
    if t.solde_deduit = 'cp' then
      update public.collaborateurs set solde_cp = solde_cp - p_duree, modifie_le = now() where id_collaborateur = d.id_collaborateur;
    else
      update public.collaborateurs set solde_rtt = solde_rtt - p_duree, modifie_le = now() where id_collaborateur = d.id_collaborateur;
    end if;
  end if;
  v_nouveau := 'validee';
  update public.demandes_absence
     set statut = v_nouveau, duree = p_duree, duree_decomptee = case when t.solde_deduit is not null then p_duree end,
         decide_par = p_auteur, decide_pour_compte_de = p_pour_compte, decide_le = now()
   where id = p_id;
  insert into public.journal_absences (evenement, auteur_id, auteur_libelle, demande_id, id_collaborateur,
      ancien_statut, nouveau_statut, type_absence, duree, duree_decomptee, solde_type, solde_avant, solde_apres,
      pour_compte_de, delegation_id)
  values ('validation', -- D-129
      p_auteur, p_auteur_libelle, p_id, d.id_collaborateur, 'en_attente', v_nouveau, d.type_absence, p_duree,
      case when t.solde_deduit is not null then p_duree end, t.solde_deduit, v_solde,
      case when v_solde is not null then v_solde - p_duree end, p_pour_compte, p_delegation);
  return jsonb_build_object('ok', true, 'statut', v_nouveau, 'solde_type', t.solde_deduit,
      'solde_avant', v_solde, 'solde_apres', case when v_solde is not null then v_solde - p_duree end);
end $$;
