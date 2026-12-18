-- =============================================================================
-- Module C, E-01c : la mi-année devient un « point d'étape » (RG-ENT-58 ; D-447, écart à RG-ENT-16 validé par D-430)
-- Pas de contrôle des poids, des notes ni de l'évaluation globale à la soumission : le point d'étape reprend les objectifs de l'annuel signé
-- (lecture) et un bilan commun. Aucun effet sur la 9-box ni l'historique (inchangé : seuls les annuels signés comptent). Idempotente.
-- =============================================================================
create or replace function public.ent_controler_soumission(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare e public.entretiens; typ text; n integer; somme integer; manquants integer;
begin
  select * into e from public.entretiens where id = p_id;
  select type_campagne into typ from public.campagnes_entretien where id = e.campagne_id;
  if typ in ('parcours', 'mi_annee') then return jsonb_build_object('ok', true); end if;   -- RG-ENT-11, RG-ENT-58 : aucun contrôle de poids, de notes ni d'évaluation
  select count(*), coalesce(sum(poids), 0) into n, somme from public.entretien_objectifs where entretien_id = p_id;
  if n < 3 or n > 5 then return jsonb_build_object('ok', false, 'code', 'ENT_NB_OBJECTIFS', 'nombre', n); end if;
  if exists (select 1 from public.entretien_objectifs where entretien_id = p_id
             and (btrim(coalesce(indicateur,'')) = '' or echeance is null)) then
    return jsonb_build_object('ok', false, 'code', 'ENT_OBJECTIF_INCOMPLET');
  end if;
  if exists (select 1 from public.entretien_objectifs where entretien_id = p_id and poids <= 0) then
    return jsonb_build_object('ok', false, 'code', 'ENT_POIDS_NUL');
  end if;
  if somme <> 100 then return jsonb_build_object('ok', false, 'code', 'ENT_SOMME_POIDS', 'somme', somme); end if;
  select count(*) into manquants from public.entretien_competences where entretien_id = p_id and note is null;
  if manquants > 0 then return jsonb_build_object('ok', false, 'code', 'ENT_COMPETENCES_NON_NOTEES', 'nombre', manquants); end if;
  if e.evaluation_globale is null then return jsonb_build_object('ok', false, 'code', 'ENT_EVALUATION_MANQUANTE'); end if;
  return jsonb_build_object('ok', true);
end $$;
