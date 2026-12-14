-- =============================================================================
-- Module C, lot 0 (C-05, RG-ENT-31) : jeu de démonstration FICTIF complémentaire pour la 9-box (CLAUDE.md §11.5).
-- Fonction appelée par le pré-chargement (scripts/precharger-entretiens.ts) avec la clé de service, APRÈS ent_charger_demo. Idempotente.
--  * Un entretien annuel 2026 SIGNÉ et un potentiel pour 25 à 30 personnes réparties sur les 9 cases de la grille :
--    la ligne hiérarchique de 1002 (jusqu'à 8 personnes) et les services RH, IT, MKT et COMPTA (jusqu'à 7 par service).
--  * AUCUN entretien dans VENTES : la campagne « Entretien annuel 2027 » du scénario du CDC §8 se lance en direct avec ses 13 entretiens.
--  * Une campagne « Entretien annuel 2026 — <service> » par service concerné (clôturée), créée uniquement avec ses personnes.
--  * Ne touche à aucune table d'un autre module. Données FICTIVES : à purger après la soutenance (README).
-- =============================================================================
create or replace function public.ent_charger_demo_talents(p_evaluateurs jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  rh constant integer := 1091; nom_rh constant text := 'Isabelle LEFEVRE'; sys constant text := 'Pré-chargement (système)';
  p record; camp uuid; ev integer; k integer := 0; nb_camp integer := 0; perf integer; pot integer;
  evals constant integer[] := array[2, 3, 4];            -- performance faible (2), moyenne (3), forte (4)
  evals_haut constant integer[] := array[1, 3, 5];       -- extrêmes, pour varier
  campagnes jsonb := '{}'::jsonb;
begin
  if exists (select 1 from public.campagnes_entretien where nom like 'Entretien annuel 2026 — %') then
    return jsonb_build_object('ok', true, 'deja', true);
  end if;
  if (select count(*) from public.collaborateurs where id_collaborateur in (1002, 1091)) <> 2 then
    return jsonb_build_object('ok', false, 'code', 'COLLABORATEURS_ABSENTS');
  end if;

  for p in
    with recursive ligne as (
      select id_collaborateur, id_manager from public.collaborateurs where id_manager = 1002
      union
      select c.id_collaborateur, c.id_manager from public.collaborateurs c join ligne l on c.id_manager = l.id_collaborateur
    ),
    eligibles as (
      select c.id_collaborateur as id, c.code_service as service,
             (c.id_collaborateur in (select id_collaborateur from ligne)) as de_1002
        from public.collaborateurs c
       where c.code_service <> 'VENTES' and c.id_collaborateur <> 1091
         and public.est_actif(c.date_embauche, c.date_fin_contrat) and c.type_contrat not in ('Freelance', 'Stage')
         and nullif(p_evaluateurs->>(c.id_collaborateur::text), '') is not null
         and (p_evaluateurs->>(c.id_collaborateur::text))::integer <> c.id_collaborateur
    ),
    rang_service as (
      select id, service, de_1002, row_number() over (partition by service order by id) as rg_service,
             row_number() over (partition by de_1002 order by id) as rg_1002
        from eligibles
    )
    select id, service from rang_service
     where (de_1002 and rg_1002 <= 8) or (service in ('RH', 'IT', 'MKT', 'COMPTA') and rg_service <= 7)
     order by id
     limit 30
  loop
    ev := (p_evaluateurs->>(p.id::text))::integer;
    if not (campagnes ? p.service) then
      insert into public.campagnes_entretien (nom, type_campagne, date_debut, date_cloture, population_type, population_valeur, statut, lancee_le, lancee_par, cree_le, cree_par)
      values ('Entretien annuel 2026 — ' || p.service, 'annuel', '2026-01-12', '2026-03-31', 'service', p.service, 'lancee', '2026-01-12 09:00+01', rh, '2026-01-05 09:00+01', rh)
      returning id into camp;
      campagnes := campagnes || jsonb_build_object(p.service, camp);
      nb_camp := nb_camp + 1;
    end if;
    -- k % 3 = colonne de performance, (k / 3) % 3 = ligne de potentiel : toutes les 9 cases sont remplies toutes les 9 personnes
    perf := k % 3; pot := ((k / 3) % 3) + 1;
    perform public.ent_demo_dossier((campagnes->>p.service)::uuid, p.id, ev, 'signe',
      case when (k / 9) % 2 = 0 then evals[perf + 1] else evals_haut[perf + 1] end, '2026-02-09', array['2026-10-31', '2026-12-31', '2027-03-31']::date[]);
    insert into public.potentiels (id_collaborateur, valeur, saisi_par, saisi_par_libelle, saisi_le) values (p.id, pot, rh, nom_rh, '2026-04-15 10:00+02')
      on conflict (id_collaborateur) do nothing;
    insert into public.journal_entretiens (cree_le, evenement, auteur_id, auteur_libelle, ancienne_valeur, nouvelle_valeur, detail)
    values ('2026-04-15 10:00+02', 'potentiel_saisi', rh, nom_rh, null, pot::text, 'collaborateur ' || p.id);
    k := k + 1;
  end loop;

  insert into public.journal_entretiens (cree_le, evenement, auteur_id, auteur_libelle, campagne_id, ancienne_valeur, nouvelle_valeur)
  select '2026-01-12 09:00+01', 'campagne_lancee', rh, sys, (v.value #>> '{}')::uuid, null, (select count(*)::text from public.entretiens e where e.campagne_id = (v.value #>> '{}')::uuid)
    from jsonb_each(campagnes) v;
  return jsonb_build_object('ok', true, 'campagnes', nb_camp, 'entretiens', k);
end $$;

revoke all on function public.ent_charger_demo_talents(jsonb) from public, anon, authenticated;
grant execute on function public.ent_charger_demo_talents(jsonb) to service_role;
