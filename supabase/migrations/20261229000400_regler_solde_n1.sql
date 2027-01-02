-- RG-GTA-226 (D-713, retour de Marie-Lou du 29/12) : le RH règle le compteur de congé annuel N+1 d'une personne (collaborateurs.solde_cp_n1, RG-GTA-190).
-- Une opération : mise à jour du compteur + trace dans regularisations_rh (code CP_N1_REGLAGE, motif obligatoire). Aucun autre solde touché. Idempotente.
create or replace function public.regler_solde_n1(p_collab integer, p_valeur numeric, p_auteur integer, p_libelle text, p_motif text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_avant numeric;
begin
  if p_valeur is null or p_valeur < -60 or p_valeur > 60 then return jsonb_build_object('ok', false, 'code', 'valeur'); end if;
  if p_motif is null or char_length(btrim(p_motif)) not between 1 and 255 then return jsonb_build_object('ok', false, 'code', 'motif'); end if;
  select solde_cp_n1 into v_avant from collaborateurs where id_collaborateur = p_collab for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'introuvable'); end if;
  update collaborateurs set solde_cp_n1 = round(p_valeur, 2) where id_collaborateur = p_collab;
  insert into regularisations_rh (id_collaborateur, code, date_effet, valeur, unite, motif, auteur_id, auteur_libelle)
  values (p_collab, 'CP_N1_REGLAGE', current_date, round(p_valeur, 2), 'jours', btrim(p_motif) || ' (avant : ' || v_avant || ')', p_auteur, p_libelle);
  return jsonb_build_object('ok', true, 'solde', round(p_valeur, 2));
end $$;
revoke all on function public.regler_solde_n1(integer, numeric, integer, text, text) from public, anon, authenticated;
grant execute on function public.regler_solde_n1(integer, numeric, integer, text, text) to service_role;
