-- =============================================================================
-- Module C, E-04 : jeu de DÉMONSTRATION du plan de succession (RG-ENT-65, Q-ENT-19, demande d'Éloïse SCHMIT le 15/12/2026 : « charger de vraies données RH simulatives »).
-- 6 postes clés à titulaire unique, 1 à 3 successeurs chacun (horizons « maintenant », « 1 à 2 ans », « 3 ans et plus » ou écarté), historique daté sur 30 jours, auteur : RH 1091.
-- succ_charger_demo : idempotente (ne fait rien si un poste clé existe déjà). succ_purger_demo : supprime les postes clés et les décisions ; l'historique est immuable (trigger),
-- sa purge se fait par migration dédiée avec l'accord de l'équipe. Données fictives, aucune donnée sensible.
-- =============================================================================
create or replace function public.succ_charger_demo(p_auteur integer) returns jsonb language plpgsql security definer set search_path = public as $$
declare p record; d record; n_postes integer := 0; n_dec integer := 0; jours integer := 28;
begin
  if not public.ent_est_rh(p_auteur) then return jsonb_build_object('ok', false, 'code', 'ENT_DROIT'); end if;
  if exists (select 1 from public.postes_cles) then return jsonb_build_object('ok', true, 'postes', 0, 'decisions', 0, 'deja', true); end if;
  -- poste clé : (titulaire de référence, jours avant aujourd'hui)
  for p in select * from (values (1098, 29), (1073, 27), (1076, 24), (1079, 21), (1052, 17), (1089, 14)) as t(titulaire, il_y_a) loop
    insert into public.postes_cles (intitule, marque_par, marque_le)
    select c.intitule_poste, p_auteur, now() - make_interval(days => p.il_y_a) from public.collaborateurs c where c.id_collaborateur = p.titulaire on conflict do nothing;
    if found then
      n_postes := n_postes + 1;
      insert into public.succession_historique (auteur_id, action, intitule, cree_le)
      select p_auteur, 'poste_marque', c.intitule_poste, now() - make_interval(days => p.il_y_a) from public.collaborateurs c where c.id_collaborateur = p.titulaire;
    end if;
  end loop;
  -- décisions : (titulaire du poste, successeur, décision, horizon, jours avant aujourd'hui)
  for d in select * from (values
    (1098, 1099, 'retenu', '3_ans_et_plus', 26),
    (1098, 1097, 'ecarte', null, 26),
    (1073, 1072, 'retenu', 'maintenant', 25),
    (1073, 1069, 'retenu', '1_2_ans', 25),
    (1073, 1064, 'retenu', '1_2_ans', 22),
    (1076, 1077, 'retenu', '1_2_ans', 20),
    (1076, 1080, 'retenu', '1_2_ans', 20),
    (1076, 1084, 'ecarte', null, 19),
    (1079, 1080, 'retenu', 'maintenant', 16),
    (1079, 1083, 'retenu', '1_2_ans', 16),
    (1052, 1044, 'retenu', '1_2_ans', 12),
    (1052, 1043, 'retenu', '1_2_ans', 12),
    (1052, 1060, 'retenu', '3_ans_et_plus', 9),
    (1089, 1090, 'ecarte', null, 7)
  ) as t(titulaire, successeur, decision, horizon, il_y_a) loop
    insert into public.succession_decisions (intitule, collaborateur_id, decision, horizon, decide_par, decide_le)
    select c.intitule_poste, d.successeur, d.decision, d.horizon, p_auteur, now() - make_interval(days => d.il_y_a)
      from public.collaborateurs c where c.id_collaborateur = d.titulaire
       and exists (select 1 from public.postes_cles k where k.intitule = c.intitule_poste)
       and exists (select 1 from public.collaborateurs s where s.id_collaborateur = d.successeur)
    on conflict do nothing;
    if found then
      n_dec := n_dec + 1;
      insert into public.succession_historique (auteur_id, action, intitule, collaborateur_id, horizon, cree_le)
      select p_auteur, case when d.decision = 'retenu' then 'successeur_retenu' else 'successeur_ecarte' end, c.intitule_poste, d.successeur, d.horizon, now() - make_interval(days => d.il_y_a)
        from public.collaborateurs c where c.id_collaborateur = d.titulaire;
    end if;
  end loop;
  return jsonb_build_object('ok', true, 'postes', n_postes, 'decisions', n_dec);
end $$;

create or replace function public.succ_purger_demo(p_auteur integer) returns jsonb language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  if not public.ent_est_rh(p_auteur) then return jsonb_build_object('ok', false, 'code', 'ENT_DROIT'); end if;
  select count(*) into n from public.postes_cles;
  delete from public.succession_decisions;
  delete from public.postes_cles;
  return jsonb_build_object('ok', true, 'postes', n);
end $$;
revoke all on function public.succ_charger_demo(integer) from public, anon, authenticated;
revoke all on function public.succ_purger_demo(integer) from public, anon, authenticated;
grant execute on function public.succ_charger_demo(integer) to service_role;
grant execute on function public.succ_purger_demo(integer) to service_role;
