-- =============================================================================
-- D-150 (RG-GTA-167) : régularisation d'une absence PASSÉE par un RH_ADMIN, depuis la fiche du collaborateur.
-- Une seule opération (comme decider_absence, PA-07) : absence « Validée » + solde déduit + trace, ou rien.
--  * jamais pour soi-même (D-031) ; motif obligatoire (5 à 255 caractères) ; jamais une Maladie (elle a son circuit et son arrêt) ;
--  * chevauchement refusé (RG-GTA-68) ; solde insuffisant refusé comme à la validation (RG-GTA-69, 75) ;
--  * la limite d'ancienneté (N années) et les droits du RH sont contrôlés par le serveur avant l'appel ; cette fonction n'est
--    appelable que par la clé de service.
-- Idempotente : peut être rejouée sans effet de bord.
-- =============================================================================
alter table public.journal_absences drop constraint if exists journal_absences_evenement_check;
alter table public.journal_absences add constraint journal_absences_evenement_check check (evenement in (
  'envoi','indisponibilite','validation','prise_en_compte','refus','annulation_auteur',
  'annulation_rh','annulation_systeme','delegation_creee','delegation_revoquee','tentative_refusee','regularisation'));

create or replace function public.regulariser_absence(
  p_collab integer, p_auteur integer, p_auteur_libelle text, p_type text, p_debut date, p_fin date,
  p_debut_pm boolean, p_fin_midi boolean, p_duree numeric, p_motif text
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  t public.types_absence%rowtype;
  v_conflit jsonb;
  v_solde numeric;
  v_id uuid;
begin
  if p_auteur = p_collab then return jsonb_build_object('ok', false, 'code', 'propre_demande'); end if;
  if p_motif is null or char_length(btrim(p_motif)) < 5 or char_length(p_motif) > 255 then
    return jsonb_build_object('ok', false, 'code', 'motif_manquant');
  end if;
  if p_type = 'Maladie' then return jsonb_build_object('ok', false, 'code', 'type_non_regularisable'); end if;
  select * into t from public.types_absence where code = p_type;
  if not found then return jsonb_build_object('ok', false, 'code', 'type_inconnu'); end if;
  perform pg_advisory_xact_lock(hashtext('absence:' || p_collab));
  v_conflit := public.chevauchement_absence(p_collab, p_debut, p_fin, p_debut_pm, p_fin_midi, null);
  if v_conflit is not null then
    return jsonb_build_object('ok', false, 'code', 'chevauchement') || jsonb_build_object('conflit', v_conflit);
  end if;
  v_solde := null;
  if t.solde_deduit is not null then
    select case t.solde_deduit when 'cp' then solde_cp else solde_rtt end into v_solde
      from public.collaborateurs where id_collaborateur = p_collab for update;
    if v_solde is null or p_duree > v_solde then
      return jsonb_build_object('ok', false, 'code', 'solde_insuffisant', 'solde', v_solde, 'duree', p_duree);
    end if;
    if t.solde_deduit = 'cp' then
      update public.collaborateurs set solde_cp = solde_cp - p_duree, modifie_le = now() where id_collaborateur = p_collab;
    else
      update public.collaborateurs set solde_rtt = solde_rtt - p_duree, modifie_le = now() where id_collaborateur = p_collab;
    end if;
  end if;
  insert into public.demandes_absence (id_collaborateur, type_absence, date_debut, date_fin, debut_apres_midi, fin_a_midi,
      commentaire, duree, duree_decomptee, statut, indisponibilite, envoyee_le, decide_par, decide_le)
  values (p_collab, p_type, p_debut, p_fin, p_debut_pm, p_fin_midi, null, p_duree,
      case when t.solde_deduit is not null then p_duree end, 'validee', false, now(), p_auteur, now())
  returning id into v_id;
  insert into public.journal_absences (evenement, auteur_id, auteur_libelle, demande_id, id_collaborateur,
      ancien_statut, nouveau_statut, type_absence, duree, duree_decomptee, solde_type, solde_avant, solde_apres, motif)
  values ('regularisation', p_auteur, p_auteur_libelle, v_id, p_collab, null, 'validee', p_type, p_duree,
      case when t.solde_deduit is not null then p_duree end, t.solde_deduit, v_solde,
      case when v_solde is not null then v_solde - p_duree end, btrim(p_motif));
  return jsonb_build_object('ok', true, 'id', v_id, 'solde_type', t.solde_deduit, 'solde_avant', v_solde,
      'solde_apres', case when v_solde is not null then v_solde - p_duree end);
end $$;

revoke all on function public.regulariser_absence(integer, integer, text, text, date, date, boolean, boolean, numeric, text) from public, anon, authenticated;
grant execute on function public.regulariser_absence(integer, integer, text, text, date, date, boolean, boolean, numeric, text) to service_role;
