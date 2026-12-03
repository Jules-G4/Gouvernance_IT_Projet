-- D-226 : on peut ANNULER un entretien planifié même quand la candidature est refusée ou intégrée (il disparaît du calendrier). Fichier IDEMPOTENT.
-- « Marquer comme réalisé » reste interdit sur une candidature fermée.
create or replace function public.rec_statut_entretien(p_id uuid, p_statut text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens_recrutement; c public.candidatures;
begin
  select * into e from public.entretiens_recrutement where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  select * into c from public.candidatures where id = e.candidature_id;
  if e.statut <> 'planifie' or p_statut not in ('realise','annule') then return jsonb_build_object('ok', false, 'code', 'REC_TRANSITION_ENTRETIEN'); end if;
  if p_statut = 'realise' and c.colonne in ('Intégré','Refusé') then return jsonb_build_object('ok', false, 'code', 'REC_CARTE_FERMEE'); end if;
  if p_statut = 'realise' and e.debut > now() then return jsonb_build_object('ok', false, 'code', 'REC_PAS_COMMENCE'); end if;
  update public.entretiens_recrutement set statut = p_statut where id = p_id;
  perform public.rec_journaliser(case when p_statut = 'realise' then 'entretien_realise' else 'entretien_annule' end,
                                 p_auteur, p_libelle, c.offre_id, c.id, 'planifie', p_statut);
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_statut_entretien(uuid, text, integer, text) from public, anon, authenticated;
grant execute on function public.rec_statut_entretien(uuid, text, integer, text) to service_role;
