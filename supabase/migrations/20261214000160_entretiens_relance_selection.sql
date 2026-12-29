-- =============================================================================
-- Module C, C-04 : relancer seulement les évaluateurs SÉLECTIONNÉS (RG-ENT-24 complétée, RG-ENT-60 ; D-448)
-- Même règles que ent_relancer_evaluateurs (RH seule, campagne lancée, date de clôture dépassée, une relance par évaluateur et par jour),
-- restreintes aux identifiants fournis. Idempotente.
-- =============================================================================
create or replace function public.ent_relancer_evaluateurs_selection(p_campagne uuid, p_jour date, p_evaluateurs integer[], p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.campagnes_entretien; r record; n_env integer := 0; n_deja integer := 0; ajoute integer;
begin
  if not public.ent_est_rh(p_auteur) then return jsonb_build_object('ok', false, 'code', 'ENT_RESERVE_RH'); end if;
  if p_evaluateurs is null or cardinality(p_evaluateurs) = 0 or cardinality(p_evaluateurs) > 500 then return jsonb_build_object('ok', false, 'code', 'ENT_PAS_EN_RETARD'); end if;
  select * into c from public.campagnes_entretien where id = p_campagne for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  if c.statut <> 'lancee' then return jsonb_build_object('ok', false, 'code', 'ENT_RELANCE_IMPOSSIBLE'); end if;
  if c.date_cloture >= p_jour then return jsonb_build_object('ok', false, 'code', 'ENT_PAS_EN_RETARD'); end if;
  for r in select e.id_evaluateur as ev, count(*) as nb from public.entretiens e
            join public.collaborateurs m on m.id_collaborateur = e.id_evaluateur and public.est_actif(m.date_embauche, m.date_fin_contrat)
            where e.campagne_id = p_campagne and e.statut in ('brouillon','en_cours','soumis') and e.id_evaluateur = any(p_evaluateurs)
            group by e.id_evaluateur order by e.id_evaluateur loop
    insert into public.relances_evaluateurs (campagne_id, id_evaluateur, jour, nombre, cree_par)
    values (p_campagne, r.ev, p_jour, least(r.nb, 5000)::smallint, p_auteur) on conflict (campagne_id, id_evaluateur, jour) do nothing;
    get diagnostics ajoute = row_count;
    if ajoute = 1 then n_env := n_env + 1; else n_deja := n_deja + 1; end if;
  end loop;
  if n_env + n_deja = 0 then return jsonb_build_object('ok', false, 'code', 'ENT_PAS_EN_RETARD'); end if;
  if n_env > 0 then perform public.ent_journaliser('relance_evaluateurs', p_auteur, p_libelle, p_campagne, null, null, n_env::text); end if;
  return jsonb_build_object('ok', true, 'envoyees', n_env, 'deja', n_deja);
end $$;
revoke all on function public.ent_relancer_evaluateurs_selection(uuid, date, integer[], integer, text) from public, anon, authenticated;
grant execute on function public.ent_relancer_evaluateurs_selection(uuid, date, integer[], integer, text) to service_role;
