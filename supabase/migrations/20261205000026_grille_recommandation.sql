-- D-289 (RG-REC-123) : kit d'entretien. Avis Oui / Non de l'évaluateur sur la grille (obligatoire pour la terminer). Fichier IDEMPOTENT.
-- Aucun score, aucun total (RG-REC-27) : l'avis est qualitatif et la décision reste humaine.

alter table public.grilles_entretien
  add column if not exists recommandation text check (recommandation is null or recommandation in ('oui','non'));

-- La fonction gagne un 8e paramètre (avec défaut) : l'ancienne signature est retirée pour éviter toute ambiguïté d'appel.
drop function if exists public.rec_enregistrer_grille(uuid, jsonb, text, text, boolean, integer, text);
create or replace function public.rec_enregistrer_grille(p_entretien uuid, p_criteres jsonb, p_questions text, p_synthese text, p_terminer boolean, p_auteur integer, p_libelle text, p_recommandation text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens_recrutement; c public.candidatures; g public.grilles_entretien; x jsonb;
begin
  select * into e from public.entretiens_recrutement where id = p_entretien for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  select * into c from public.candidatures where id = e.candidature_id;
  if c.colonne in ('Intégré','Refusé') then return jsonb_build_object('ok', false, 'code', 'REC_CARTE_FERMEE'); end if;
  if e.statut = 'annule' then return jsonb_build_object('ok', false, 'code', 'REC_TRANSITION_ENTRETIEN'); end if;
  select * into g from public.grilles_entretien where entretien_id = p_entretien;
  if found and g.terminee_le is not null then return jsonb_build_object('ok', false, 'code', 'REC_GRILLE_TERMINEE'); end if;
  if p_criteres is null or jsonb_typeof(p_criteres) <> 'array' or jsonb_array_length(p_criteres) > 12 then return jsonb_build_object('ok', false, 'code', 'REC_GRILLE_VALEUR'); end if;
  for x in select * from jsonb_array_elements(p_criteres) loop
    if jsonb_typeof(x) <> 'object' or char_length(coalesce(x->>'libelle','')) not between 1 and 100
       or char_length(coalesce(x->>'note','')) > 1000
       or coalesce(x->>'type','') not in ('', 'question', 'competence')
       or coalesce(x->>'appreciation','') not in ('', 'a_approfondir', 'satisfaisant', 'tres_satisfaisant') then
      return jsonb_build_object('ok', false, 'code', 'REC_GRILLE_VALEUR');
    end if;
  end loop;
  if coalesce(p_recommandation,'') not in ('', 'oui', 'non') then return jsonb_build_object('ok', false, 'code', 'REC_GRILLE_VALEUR'); end if;
  if char_length(coalesce(p_questions,'')) > 2000 or char_length(coalesce(p_synthese,'')) > 2000 then return jsonb_build_object('ok', false, 'code', 'REC_GRILLE_VALEUR'); end if;
  if p_terminer then
    if jsonb_array_length(p_criteres) = 0
       or exists (select 1 from jsonb_array_elements(p_criteres) y where coalesce(y->>'type','') <> 'question' and coalesce(y->>'appreciation','') = '') then
      return jsonb_build_object('ok', false, 'code', 'REC_GRILLE_INCOMPLETE');
    end if;
    -- RG-REC-123 : terminer exige l'avis Oui / Non de l'évaluateur (jamais un score ; la décision reste humaine)
    if coalesce(p_recommandation,'') = '' then return jsonb_build_object('ok', false, 'code', 'REC_GRILLE_AVIS'); end if;
    if e.debut > now() then return jsonb_build_object('ok', false, 'code', 'REC_PAS_COMMENCE'); end if;
  end if;
  insert into public.grilles_entretien (entretien_id, criteres, questions, synthese, recommandation, modifie_par, terminee_le, terminee_par)
  values (p_entretien, p_criteres, nullif(p_questions,''), nullif(p_synthese,''), nullif(p_recommandation,''), p_auteur, case when p_terminer then now() end, case when p_terminer then p_auteur end)
  on conflict (entretien_id) do update set criteres = excluded.criteres, questions = excluded.questions, synthese = excluded.synthese, recommandation = excluded.recommandation,
    modifie_le = now(), modifie_par = p_auteur, terminee_le = excluded.terminee_le, terminee_par = excluded.terminee_par;
  perform public.rec_journaliser(case when p_terminer then 'grille_terminee' else 'grille_enregistree' end, p_auteur, p_libelle, c.offre_id, c.id);
  if p_terminer and e.statut = 'planifie' then
    update public.entretiens_recrutement set statut = 'realise' where id = p_entretien;
    perform public.rec_journaliser('entretien_realise', p_auteur, p_libelle, c.offre_id, c.id, 'planifie', 'realise', 'grille terminée');
  end if;
  return jsonb_build_object('ok', true, 'terminee', p_terminer);
end $$;
revoke all on function public.rec_enregistrer_grille(uuid, jsonb, text, text, boolean, integer, text, text) from public, anon, authenticated;
grant execute on function public.rec_enregistrer_grille(uuid, jsonb, text, text, boolean, integer, text, text) to service_role;
