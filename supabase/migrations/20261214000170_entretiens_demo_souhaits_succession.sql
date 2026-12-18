-- =============================================================================
-- Module C : jeu de démonstration FICTIF pour les souhaits structurés, les pistes retenues et le plan de succession (D-450 ; CLAUDE.md §11.5)
-- S'appuie sur les entretiens annuels 2026 SIGNÉS du jeu de la 9-box (migration 60). Ne touche ni au scénario du CDC §8 (VENTES 2027 reste à lancer),
-- ni aux données d'un autre module. Idempotente : ne fait rien si des souhaits structurés existent déjà, et ne crée rien tant que le jeu 9-box n'est pas chargé. À purger après la soutenance.
-- =============================================================================
create or replace function public.ent_charger_demo_souhaits_succession() returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  r record; k integer := 0; postes text[];
  types constant text[] := array['changer_metier', 'monter_competences', 'evoluer_metier', 'mobilite_geographique', 'responsabilites_manageriales', 'me_former'];
  horizons constant text[] := array['1_2_ans', 'moins_1_an', '3_ans_et_plus', 'moins_1_an', '1_2_ans', '3_ans_et_plus'];
  t text; po text;
begin
  if exists (select 1 from public.entretien_souhaits) then return jsonb_build_object('ok', true, 'deja', true); end if;
  -- 3 postes clés : les intitulés tenus par le plus de personnes actives dans RH, IT et COMPTA
  select coalesce(array_agg(intitule_poste), '{}') into postes from (
    select intitule_poste from public.collaborateurs where code_service in ('RH', 'IT', 'COMPTA') and public.est_actif(date_embauche, date_fin_contrat)
    group by intitule_poste order by count(*) desc, intitule_poste limit 3) x;
  -- souhaits structurés (12 personnes au plus) sur leur entretien annuel 2026 signé
  for r in select e.id as entretien, e.id_evalue, c.competences_cles
           from public.entretiens e join public.campagnes_entretien ca on ca.id = e.campagne_id join public.collaborateurs c on c.id_collaborateur = e.id_evalue
           where e.statut = 'signe' and ca.nom like 'Entretien annuel 2026 — %' order by e.id_evalue limit 12 loop
    k := k + 1;
    t := types[1 + (k - 1) % 6];
    po := case when t in ('changer_metier', 'evoluer_metier', 'responsabilites_manageriales') and cardinality(postes) > 0 then postes[1 + (k - 1) % cardinality(postes)] else null end;
    insert into public.entretien_souhaits (entretien_id, type_souhait, horizon, poste_vise, competences, commentaire)
    values (r.entretien, t, horizons[1 + (k - 1) % 6], po,
            case when t = 'mobilite_geographique' then null else split_part(coalesce(r.competences_cles, ''), '|', 1) end,
            case when t = 'mobilite_geographique' then 'J''aimerais partir à l''étranger quelques mois.' else null end)
    on conflict do nothing;
    if t = 'changer_metier' then
      insert into public.entretien_pistes (entretien_id, piste, retenue_par) values (r.entretien, 'bilan', r.id_evalue), (r.entretien, 'cep', r.id_evalue) on conflict do nothing;
    elsif t = 'monter_competences' then
      insert into public.entretien_pistes (entretien_id, piste, retenue_par, suivi) values (r.entretien, 'cpf', r.id_evalue, 'en_cours'), (r.entretien, 'tutorat', r.id_evalue, 'a_lancer') on conflict do nothing;
    elsif t = 'mobilite_geographique' then
      insert into public.entretien_pistes (entretien_id, piste, retenue_par) values (r.entretien, 'mobilite_internationale', r.id_evalue) on conflict do nothing;
    end if;
  end loop;
  if k > 0 then
    insert into public.postes_cles (intitule, marque_par) select p, 1091 from unnest(postes) p on conflict do nothing;
  end if;
  return jsonb_build_object('ok', true, 'souhaits', k, 'postes_cles', cardinality(postes));
end $$;
revoke all on function public.ent_charger_demo_souhaits_succession() from public, anon, authenticated;
grant execute on function public.ent_charger_demo_souhaits_succession() to service_role;
select public.ent_charger_demo_souhaits_succession();
