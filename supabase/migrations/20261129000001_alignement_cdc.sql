-- =============================================================================
-- Alignement strict sur le cahier des charges (D-129 à D-137 ; RG-GTA-143, RG-ENT-27 à 30, RG-REC-52, 53)
-- Fichier IDEMPOTENT : rejouable sans erreur. Chaque fonction est la copie de la version en vigueur ; seules les lignes
-- marquées « D-1xx » changent. Aucune donnée existante n'est modifiée ni supprimée.
-- =============================================================================

-- 1. Absences (RG-GTA-143, D-129) : une Maladie se valide ou se refuse (motif obligatoire), comme les autres types
update public.types_absence set refusable = true where code = 'Maladie' and refusable = false;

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
begin
  if p_action not in ('valider','refuser') then -- D-129 : « prendre_en_compte » n'existe plus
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

  -- valider : tous les types, Maladie comprise (D-129)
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
  end if;
  v_nouveau := 'validee';
  update public.demandes_absence
     set statut = v_nouveau, duree = p_duree, duree_decomptee = case when t.solde_deduit is not null then p_duree end,
         decide_par = p_auteur, decide_pour_compte_de = p_pour_compte, decide_le = now()
   where id = p_id;
  insert into public.journal_absences (evenement, auteur_id, auteur_libelle, demande_id, id_collaborateur,
      ancien_statut, nouveau_statut, type_absence, duree, duree_decomptee, solde_type, solde_avant, solde_apres,
      pour_compte_de, delegation_id)
  values ('validation', -- D-129
      p_auteur, p_auteur_libelle, p_id, d.id_collaborateur, 'en_attente', v_nouveau, d.type_absence, p_duree,
      case when t.solde_deduit is not null then p_duree end, t.solde_deduit, v_solde,
      case when v_solde is not null then v_solde - p_duree end, p_pour_compte, p_delegation);
  return jsonb_build_object('ok', true, 'statut', v_nouveau, 'solde_type', t.solde_deduit,
      'solde_avant', v_solde, 'solde_apres', case when v_solde is not null then v_solde - p_duree end);
end $$;

-- 2. Entretiens (RG-ENT-27, D-132) : population = tous les actifs du filtre, freelances et stagiaires compris

create or replace function public.ent_lancer_campagne(p_id uuid, p_evaluateurs jsonb, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.campagnes_entretien; p record; ev integer; n integer := 0; eid uuid;
begin
  if not public.ent_est_rh(p_auteur) then return jsonb_build_object('ok', false, 'code', 'ENT_RESERVE_RH'); end if;
  select * into c from public.campagnes_entretien where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  if c.statut = 'annulee' then return jsonb_build_object('ok', false, 'code', 'ENT_ANNULEE'); end if;
  if c.statut = 'lancee' then return jsonb_build_object('ok', false, 'code', 'ENT_DEJA_LANCEE'); end if;
  for p in select id_collaborateur from public.collaborateurs
            where public.est_actif(date_embauche, date_fin_contrat) /* D-132 : freelances et stagiaires compris */
              and (c.population_type = 'tous' or (c.population_type = 'service' and code_service = c.population_valeur)
                   or (c.population_type = 'contrat' and type_contrat = c.population_valeur)) loop
    n := n + 1;
    ev := nullif(p_evaluateurs->>(p.id_collaborateur::text), '')::integer;
    if ev is null or ev = p.id_collaborateur or not exists (
         select 1 from public.collaborateurs m where m.id_collaborateur = ev and m.profil_acces in ('MANAGER','RH_ADMIN')) then
      return jsonb_build_object('ok', false, 'code', 'ENT_EVALUATEUR_INVALIDE');
    end if;
  end loop;
  if n = 0 then return jsonb_build_object('ok', false, 'code', 'ENT_AUCUNE_PERSONNE'); end if;
  n := 0;
  for p in select id_collaborateur, competences_cles from public.collaborateurs
            where public.est_actif(date_embauche, date_fin_contrat) /* D-132 : freelances et stagiaires compris */
              and (c.population_type = 'tous' or (c.population_type = 'service' and code_service = c.population_valeur)
                   or (c.population_type = 'contrat' and type_contrat = c.population_valeur))
            order by id_collaborateur loop
    ev := (p_evaluateurs->>(p.id_collaborateur::text))::integer;
    insert into public.entretiens (campagne_id, id_evalue, id_evaluateur) values (p_id, p.id_collaborateur, ev) returning id into eid;
    if c.type_campagne <> 'parcours' and p.competences_cles is not null then
      insert into public.entretien_competences (entretien_id, rang, competence)
      select eid, (row_number() over (order by o))::smallint, left(x, 100)
        from (select btrim(u.t) as x, min(u.o) as o from unnest(string_to_array(p.competences_cles, '|')) with ordinality as u(t, o)
               where btrim(u.t) <> '' group by btrim(u.t) order by min(u.o) limit 20) s;
    end if;
    n := n + 1;
  end loop;
  update public.campagnes_entretien set statut = 'lancee', lancee_le = now(), lancee_par = p_auteur where id = p_id;
  perform public.ent_journaliser('campagne_lancee', p_auteur, p_libelle, p_id, null, null, n::text);
  return jsonb_build_object('ok', true, 'entretiens', n);
end $$;

-- RG-ENT-27 : le potentiel d'un freelance ou d'un stagiaire évalué peut être saisi en lot (plus de code ENT_NON_EVALUABLE)

create or replace function public.ent_saisir_potentiel_lot(p_jeton uuid, p_empreinte text, p_lignes jsonb, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare j public.lots_potentiel; x jsonb; cid integer; val integer; ancien smallint; typ text; vus integer[] := '{}'; n_ok integer := 0; n_inch integer := 0;
        refus jsonb := '[]'::jsonb; code text; nature text;
begin
  if not public.ent_est_rh(p_auteur) then return jsonb_build_object('ok', false, 'code', 'ENT_RESERVE_RH'); end if;
  if p_lignes is null or jsonb_typeof(p_lignes) <> 'array' or jsonb_array_length(p_lignes) < 1 or jsonb_array_length(p_lignes) > 50 then
    return jsonb_build_object('ok', false, 'code', 'ENT_LOT_TAILLE');
  end if;
  select * into j from public.lots_potentiel where jeton = p_jeton for update;
  if not found or j.auteur_id <> p_auteur or j.empreinte is distinct from p_empreinte then return jsonb_build_object('ok', false, 'code', 'ENT_LOT_JETON'); end if;
  if j.utilise_le is not null then return jsonb_build_object('ok', false, 'code', 'ENT_LOT_REJOUE'); end if;
  if j.expire_le < now() then return jsonb_build_object('ok', false, 'code', 'ENT_LOT_EXPIRE'); end if;
  update public.lots_potentiel set utilise_le = now() where jeton = p_jeton;          -- consommé avant tout traitement : pas de seconde série
  for x in select * from jsonb_array_elements(p_lignes) loop
    code := null; cid := null; val := null;
    begin cid := (x->>'id')::integer; exception when others then cid := null; end;
    begin val := (x->>'valeur')::integer; exception when others then val := null; end;
    if cid is null then code := 'ENT_INTROUVABLE';
    elsif cid = any(vus) then code := 'ENT_LOT_DOUBLON';
    elsif cid = p_auteur then code := 'ENT_PROPRE_POTENTIEL';
    else
      vus := vus || cid;
      select type_contrat into typ from public.collaborateurs where id_collaborateur = cid and public.est_actif(date_embauche, date_fin_contrat);
      if not found then code := 'ENT_INACTIF';
      elsif val is null or val < 1 or val > 3 then code := 'ENT_POTENTIEL_BORNES';
      end if;
    end if;
    if code is not null then
      refus := refus || jsonb_build_array(jsonb_build_object('id', cid, 'code', code));
      continue;
    end if;
    select valeur into ancien from public.potentiels where id_collaborateur = cid;
    if ancien is not null and ancien = val then
      nature := 'inchange'; n_inch := n_inch + 1;
    else
      insert into public.potentiels (id_collaborateur, valeur, saisi_par, saisi_par_libelle, saisi_le) values (cid, val, p_auteur, p_libelle, now())
      on conflict (id_collaborateur) do update set valeur = excluded.valeur, saisi_par = excluded.saisi_par,
         saisi_par_libelle = excluded.saisi_par_libelle, saisi_le = excluded.saisi_le;
      nature := case when ancien is null then 'renseigne' else 'modifie' end; n_ok := n_ok + 1;
    end if;
    insert into public.journal_entretiens (evenement, auteur_id, auteur_libelle, detail, nouvelle_valeur, lot_id)
    values ('potentiel_lot', p_auteur, p_libelle, 'collaborateur ' || cid, nature, p_jeton);
  end loop;
  return jsonb_build_object('ok', true, 'lot', p_jeton, 'enregistres', n_ok, 'inchanges', n_inch, 'refuses', refus);
end $$;

-- RG-ENT-30 point 2 (D-130, CDC §8.4) : le manager dont l'évalué est dans l'équipe met aussi à jour les objectifs.
-- Le droit « équipe » est recalculé par le serveur (p_manager_equipe) ; la base garde ses autres contrôles.
drop function if exists public.ent_maj_objectif(uuid, text, text, integer, text);

create or replace function public.ent_maj_objectif(p_objectif uuid, p_statut text, p_commentaire text, p_auteur integer, p_libelle text, p_manager_equipe boolean default false)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ob public.entretien_objectifs; e public.entretiens; camp public.campagnes_entretien; dernier uuid;
begin
  select * into ob from public.entretien_objectifs where id = p_objectif for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  select * into e from public.entretiens where id = ob.entretien_id;
  select * into camp from public.campagnes_entretien where id = e.campagne_id;
  if p_auteur not in (e.id_evalue, e.id_evaluateur) and not coalesce(p_manager_equipe, false) then return jsonb_build_object('ok', false, 'code', 'ENT_INTERDIT'); end if; -- RG-ENT-30
  if not exists (select 1 from public.collaborateurs c where c.id_collaborateur = p_auteur and public.est_actif(c.date_embauche, c.date_fin_contrat)) then
    return jsonb_build_object('ok', false, 'code', 'ENT_INTERDIT');
  end if;
  if p_statut is null or p_statut not in ('non_demarre','en_cours','atteint','non_atteint') then return jsonb_build_object('ok', false, 'code', 'ENT_STATUT_OBJECTIF'); end if;
  if char_length(coalesce(p_commentaire, '')) > 500 then return jsonb_build_object('ok', false, 'code', 'ENT_TEXTE_LONG', 'champ', 'commentaire'); end if;
  select e2.id into dernier from public.entretiens e2 join public.campagnes_entretien c2 on c2.id = e2.campagne_id
   where e2.id_evalue = e.id_evalue and e2.statut = 'signe' and c2.type_campagne = 'annuel'
   order by e2.finalise_le desc, e2.id desc limit 1;
  if e.statut <> 'signe' or camp.type_campagne <> 'annuel' or dernier is distinct from e.id then
    return jsonb_build_object('ok', false, 'code', 'ENT_OBJECTIF_CLOS');
  end if;
  if ob.statut_suivi = p_statut and coalesce(ob.commentaire_suivi, '') = coalesce(p_commentaire, '') then return jsonb_build_object('ok', true, 'sans_effet', true); end if;
  update public.entretien_objectifs set statut_suivi = p_statut, commentaire_suivi = nullif(p_commentaire, ''), maj_le = now(), maj_par = p_auteur where id = p_objectif;
  insert into public.historique_objectifs (objectif_id, auteur_id, auteur_libelle, ancien_statut, nouveau_statut, commentaire)
  values (p_objectif, p_auteur, p_libelle, ob.statut_suivi, p_statut, nullif(p_commentaire, ''));
  perform public.ent_journaliser('objectif_maj', p_auteur, p_libelle, e.campagne_id, e.id, ob.statut_suivi, p_statut);
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.ent_maj_objectif(uuid, text, text, integer, text, boolean) from public, anon, authenticated;
grant execute on function public.ent_maj_objectif(uuid, text, text, integer, text, boolean) to service_role;

-- 3. Onboarding (RG-REC-52, D-135, CDC §7.5) : le manager rattaché coche toutes les tâches ; un cochage RH est refusé

create or replace function public.rec_cocher_tache(p_onboarding uuid, p_numero integer, p_cochee boolean, p_est_rh boolean,
                                                   p_date_min date, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ob public.onboardings; c public.candidatures;
begin
  select * into ob from public.onboardings where id = p_onboarding for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if p_numero < 1 or p_numero > 6 then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if p_est_rh then return jsonb_build_object('ok', false, 'code', 'REC_TACHE_RESERVEE_MANAGER'); end if; -- RG-REC-52
  if p_numero = 6 and p_cochee and p_date_min is not null and public.date_du_jour_paris() < p_date_min then
    return jsonb_build_object('ok', false, 'code', 'REC_TACHE_A_VENIR');
  end if;
  select * into c from public.candidatures where id = ob.candidature_id;
  update public.taches_onboarding set cochee = p_cochee,
    coche_le = case when p_cochee then now() end, coche_par = case when p_cochee then p_auteur end,
    coche_par_libelle = case when p_cochee then p_libelle end
  where onboarding_id = p_onboarding and numero = p_numero;
  perform public.rec_journaliser(case when p_cochee then 'tache_cochee' else 'tache_decochee' end, p_auteur, p_libelle, c.offre_id, c.id,
                                 null, null, 'tache ' || p_numero);
  return jsonb_build_object('ok', true);
end $$;

-- 4. Offre (RG-REC-53, D-135, CDC §7.1) : la date de publication est saisie à la création, modifiable tant que l'offre est Brouillon,
--    figée au passage en « Publiée » (date du jour si elle n'a pas été saisie).

create or replace function public.rec_proteger_offre() returns trigger language plpgsql as $$
begin
  if old.statut in ('pourvue','annulee') then raise exception 'Offre figée.'; end if;
  if old.statut = 'publiee' and new.statut = 'brouillon' then raise exception 'Dépublication interdite.'; end if;
  if old.statut <> 'brouillon' and old.date_publication is not null and new.date_publication is distinct from old.date_publication then -- RG-REC-53
    raise exception 'Date de publication non modifiable.';
  end if;
  return new;
end $$;

create or replace function public.rec_enregistrer_offre(p_id uuid, p_v jsonb, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.offres_emploi; nouveau_id uuid;
        comp text[];
begin
  comp := coalesce((select array_agg(x) from jsonb_array_elements_text(coalesce(p_v->'competences', '[]'::jsonb)) x), '{}');
  if p_id is null then
    insert into public.offres_emploi (intitule, code_service, type_contrat, niveau_classification, description, profil_recherche,
                                      competences, poste_reference, id_manager, date_cloture, date_publication, cree_par)
    values (p_v->>'intitule', p_v->>'code_service', p_v->>'type_contrat', p_v->>'niveau_classification', p_v->>'description',
            p_v->>'profil_recherche', comp, p_v->>'poste_reference', nullif(p_v->>'id_manager','')::integer,
            nullif(p_v->>'date_cloture','')::date, nullif(p_v->>'date_publication','')::date, p_auteur) -- RG-REC-53
    returning id into nouveau_id;
    perform public.rec_journaliser('offre_creee', p_auteur, p_libelle, nouveau_id, null);
    return jsonb_build_object('ok', true, 'id', nouveau_id);
  end if;
  select * into o from public.offres_emploi where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if o.statut in ('pourvue','annulee') then return jsonb_build_object('ok', false, 'code', 'REC_OFFRE_FIGEE'); end if;
  -- RG-REC-01 pt 2 et RG-REC-06 : une offre Publiée garde ses champs obligatoires et un manager actif
  if o.statut = 'publiee' then
    if coalesce(trim(p_v->>'intitule'), '') = '' or coalesce(p_v->>'code_service', '') = '' or coalesce(p_v->>'type_contrat', '') = ''
       or coalesce(p_v->>'niveau_classification', '') = '' or coalesce(trim(p_v->>'description'), '') = ''
       or coalesce(trim(p_v->>'profil_recherche'), '') = '' or cardinality(comp) = 0
       or nullif(p_v->>'id_manager','') is null or nullif(p_v->>'date_cloture','') is null then
      return jsonb_build_object('ok', false, 'code', 'REC_CHAMPS_MANQUANTS');
    end if;
    if not exists (select 1 from public.collaborateurs c where c.id_collaborateur = nullif(p_v->>'id_manager','')::integer and c.profil_acces = 'MANAGER'
                   and public.est_actif(c.date_embauche, c.date_fin_contrat)) then
      return jsonb_build_object('ok', false, 'code', 'REC_MANAGER_INVALIDE');
    end if;
  end if;
  update public.offres_emploi set
    intitule = p_v->>'intitule', code_service = p_v->>'code_service', type_contrat = p_v->>'type_contrat',
    niveau_classification = p_v->>'niveau_classification', description = p_v->>'description',
    profil_recherche = p_v->>'profil_recherche', competences = comp, poste_reference = p_v->>'poste_reference',
    id_manager = nullif(p_v->>'id_manager','')::integer, date_cloture = nullif(p_v->>'date_cloture','')::date,
    date_publication = case when o.statut = 'brouillon' then nullif(p_v->>'date_publication','')::date else o.date_publication end, -- RG-REC-53
    modifie_le = now()
  where id = p_id;
  perform public.rec_journaliser('offre_modifiee', p_auteur, p_libelle, p_id, null, o.date_cloture::text, p_v->>'date_cloture',
                                 case when o.code_service is distinct from p_v->>'code_service' then 'service '||coalesce(o.code_service,'-')||' > '||coalesce(p_v->>'code_service','-') end);
  if o.id_manager is distinct from nullif(p_v->>'id_manager','')::integer then
    perform public.rec_journaliser('offre_reaffectee', p_auteur, p_libelle, p_id, null, o.id_manager::text, p_v->>'id_manager');
  end if;
  return jsonb_build_object('ok', true, 'id', p_id);
end $$;

create or replace function public.rec_publier_offre(p_id uuid, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.offres_emploi;
begin
  select * into o from public.offres_emploi where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if o.statut <> 'brouillon' then return jsonb_build_object('ok', false, 'code', 'REC_TRANSITION_OFFRE'); end if;
  if o.code_service is null or o.type_contrat is null or o.niveau_classification is null or o.description is null
     or o.profil_recherche is null or cardinality(o.competences) = 0 or o.id_manager is null or o.date_cloture is null then
    return jsonb_build_object('ok', false, 'code', 'REC_CHAMPS_MANQUANTS');
  end if;
  if o.date_cloture < coalesce(o.date_publication, public.date_du_jour_paris()) then return jsonb_build_object('ok', false, 'code', 'REC_CLOTURE_AVANT_PUBLICATION'); end if;
  if o.date_publication > public.date_du_jour_paris() then return jsonb_build_object('ok', false, 'code', 'REC_PUBLICATION_FUTURE'); end if; -- RG-REC-53
  if not exists (select 1 from public.collaborateurs c where c.id_collaborateur = o.id_manager and c.profil_acces = 'MANAGER'
                 and public.est_actif(c.date_embauche, c.date_fin_contrat)) then
    return jsonb_build_object('ok', false, 'code', 'REC_MANAGER_INVALIDE');
  end if;
  update public.offres_emploi set statut = 'publiee', date_publication = coalesce(o.date_publication, public.date_du_jour_paris()), modifie_le = now() where id = p_id;
  perform public.rec_journaliser('offre_publiee', p_auteur, p_libelle, p_id, null, 'brouillon', 'publiee');
  return jsonb_build_object('ok', true);
end $$;
