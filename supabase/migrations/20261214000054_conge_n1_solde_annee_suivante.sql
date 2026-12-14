-- =============================================================================
-- RG-GTA-190 (retour de Marie-Lou du 14/12/2026, point « Congé annuel N+1 ») : le congé annuel N+1 pris par anticipation
-- diminue le solde de l'année suivante. Colonne collaborateurs.solde_cp_n1 (jours ouvrés, 0 par défaut, négatif = jours déjà pris
-- sur les droits N+1). decider_absence le diminue à la validation, annuler_absence le restitue (statut + solde + trace en une opération).
-- Le solde CP de l'année en cours n'est pas touché. Idempotente. Ne supprime ni ne modifie aucune donnée existante.
-- =============================================================================
alter table public.collaborateurs add column if not exists solde_cp_n1 numeric(6,2) not null default 0;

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
  v_n1 boolean;
begin
  if p_action not in ('valider','prendre_en_compte','refuser') then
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
  v_n1 := d.type_absence = 'CONGE_N1';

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

  -- valider / prendre en compte
  if (p_action = 'prendre_en_compte') <> (not t.refusable) then
    return jsonb_build_object('ok', false, 'code', 'action_inadaptee');
  end if;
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
  elsif v_n1 then
    -- RG-GTA-190 : congé pris par anticipation sur l'année suivante : le solde N+1 baisse, le solde CP actuel ne bouge pas
    update public.collaborateurs set solde_cp_n1 = solde_cp_n1 - p_duree, modifie_le = now() where id_collaborateur = d.id_collaborateur;
  end if;
  v_nouveau := 'validee';
  update public.demandes_absence
     set statut = v_nouveau, duree = p_duree, duree_decomptee = case when t.solde_deduit is not null or v_n1 then p_duree end,
         decide_par = p_auteur, decide_pour_compte_de = p_pour_compte, decide_le = now()
   where id = p_id;
  insert into public.journal_absences (evenement, auteur_id, auteur_libelle, demande_id, id_collaborateur,
      ancien_statut, nouveau_statut, type_absence, duree, duree_decomptee, solde_type, solde_avant, solde_apres,
      pour_compte_de, delegation_id)
  values (case when p_action = 'prendre_en_compte' then 'prise_en_compte' else 'validation' end,
      p_auteur, p_auteur_libelle, p_id, d.id_collaborateur, 'en_attente', v_nouveau, d.type_absence, p_duree,
      case when t.solde_deduit is not null or v_n1 then p_duree end, t.solde_deduit, v_solde,
      case when v_solde is not null then v_solde - p_duree end, p_pour_compte, p_delegation);
  return jsonb_build_object('ok', true, 'statut', v_nouveau, 'solde_type', t.solde_deduit,
      'solde_avant', v_solde, 'solde_apres', case when v_solde is not null then v_solde - p_duree end);
end $$;

create or replace function public.annuler_absence(
  p_id uuid, p_auteur integer, p_auteur_libelle text, p_origine text, p_motif text
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  d public.demandes_absence%rowtype;
  t public.types_absence%rowtype;
  v_avant numeric;
  v_evt text;
begin
  if p_origine not in ('auteur','rh','systeme') then
    return jsonb_build_object('ok', false, 'code', 'origine_inconnue');
  end if;
  select * into d from public.demandes_absence where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'introuvable'); end if;
  if p_origine = 'auteur' and d.id_collaborateur <> p_auteur then
    return jsonb_build_object('ok', false, 'code', 'pas_auteur');
  end if;
  if p_origine = 'rh' and d.id_collaborateur = p_auteur then
    return jsonb_build_object('ok', false, 'code', 'propre_demande');
  end if;
  if p_origine = 'rh' and (p_motif is null or char_length(btrim(p_motif)) < 5) then
    return jsonb_build_object('ok', false, 'code', 'motif_manquant');
  end if;
  if d.statut not in ('en_attente','validee') then
    return jsonb_build_object('ok', false, 'code', 'statut_definitif', 'statut', d.statut);
  end if;
  if p_origine = 'rh' and d.statut <> 'validee' then
    return jsonb_build_object('ok', false, 'code', 'pas_validee');
  end if;
  if p_origine = 'auteur' and d.statut = 'validee' and d.date_debut <= public.date_du_jour_paris() then
    return jsonb_build_object('ok', false, 'code', 'deja_commencee');
  end if;
  select * into t from public.types_absence where code = d.type_absence;
  v_avant := null;
  if d.statut = 'validee' and t.solde_deduit is not null and d.duree_decomptee is not null then
    select case t.solde_deduit when 'cp' then solde_cp else solde_rtt end into v_avant
      from public.collaborateurs where id_collaborateur = d.id_collaborateur for update;
    if t.solde_deduit = 'cp' then
      update public.collaborateurs set solde_cp = coalesce(solde_cp, 0) + d.duree_decomptee, modifie_le = now() where id_collaborateur = d.id_collaborateur;
    else
      update public.collaborateurs set solde_rtt = coalesce(solde_rtt, 0) + d.duree_decomptee, modifie_le = now() where id_collaborateur = d.id_collaborateur;
    end if;
  elsif d.statut = 'validee' and d.type_absence = 'CONGE_N1' and d.duree_decomptee is not null then
    -- RG-GTA-190 : annuler un congé N+1 validé restitue les jours au solde de l'année suivante
    update public.collaborateurs set solde_cp_n1 = solde_cp_n1 + d.duree_decomptee, modifie_le = now() where id_collaborateur = d.id_collaborateur;
  end if;
  update public.demandes_absence
     set statut = 'annulee', annulation_origine = p_origine, motif_annulation = p_motif, decide_le = coalesce(decide_le, now())
   where id = p_id;
  v_evt := case p_origine when 'auteur' then 'annulation_auteur' when 'rh' then 'annulation_rh' else 'annulation_systeme' end;
  insert into public.journal_absences (evenement, auteur_id, auteur_libelle, demande_id, id_collaborateur,
      ancien_statut, nouveau_statut, type_absence, duree, duree_decomptee, solde_type, solde_avant, solde_apres, motif)
  values (v_evt, case when p_origine = 'systeme' then null else p_auteur end,
      case when p_origine = 'systeme' then 'Système' else p_auteur_libelle end,
      p_id, d.id_collaborateur, d.statut, 'annulee', d.type_absence, d.duree,
      case when v_avant is not null then d.duree_decomptee end, case when v_avant is not null then t.solde_deduit end,
      v_avant, case when v_avant is not null then v_avant + d.duree_decomptee end, p_motif);
  return jsonb_build_object('ok', true, 'ancien_statut', d.statut, 'solde_type', case when v_avant is not null then t.solde_deduit end,
      'solde_avant', v_avant, 'solde_apres', case when v_avant is not null then v_avant + d.duree_decomptee end);
end $$;
