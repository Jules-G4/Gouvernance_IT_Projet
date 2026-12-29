-- =============================================================================
-- Module C, E-02a (suite) : objectifs à RÉDUIRE (sens + point de départ) et objectifs types préremplis (RG-ENT-45, 46 ; D-440)
-- Un objectif chiffré peut aller dans le sens « augmenter » (défaut, inchangé) ou « réduire » (absentéisme, délai, erreurs) :
--   réduire : % = (départ − réalisé) ÷ (départ − cible), borné à 0 en bas, sans plafond en haut ; départ > cible > 0.
-- Les modèles de formulaire peuvent proposer, pour un objectif type, le mode chiffré, l'unité et le sens (la cible reste saisie par le manager).
-- Idempotente.
-- =============================================================================
alter table public.entretien_objectifs
  add column if not exists sens text not null default 'augmenter' check (sens in ('augmenter','reduire')),
  add column if not exists depart numeric check (depart is null or (depart >= 0 and depart <= 1000000000));

alter table public.modele_objectifs
  add column if not exists mode_mesure text check (mode_mesure is null or mode_mesure in ('chiffre')),
  add column if not exists unite text check (unite is null or unite in ('€','%','nombre','jours')),
  add column if not exists sens text check (sens is null or sens in ('augmenter','reduire'));

create or replace function public.ent_proteger_objectifs() returns trigger language plpgsql security definer set search_path = public as $$
declare st text; eid uuid;
begin
  eid := case when tg_op = 'DELETE' then old.entretien_id else new.entretien_id end;
  select statut into st from public.entretiens where id = eid;
  if tg_op = 'UPDATE' and (new.rang, new.intitule, new.indicateur, new.echeance, new.poids, new.entretien_id)
         is not distinct from (old.rang, old.intitule, old.indicateur, old.echeance, old.poids, old.entretien_id) then
    if (new.mode_mesure, new.cible, new.unite, new.sens, new.depart) is distinct from (old.mode_mesure, old.cible, old.unite, old.sens, old.depart) and st not in ('brouillon','en_cours') then
      raise exception 'Mesure figée (%).', st;
    end if;
    if (new.statut_suivi, new.commentaire_suivi) is distinct from (old.statut_suivi, old.commentaire_suivi) and st <> 'signe' then
      raise exception 'Suivi possible après la signature seulement.';
    end if;
    return new;
  end if;
  if st not in ('brouillon','en_cours') then raise exception 'Contenu figé (%).', st; end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;

-- Pourcentage d'avancement : mêmes formules que src/lib/entretiens/regles.ts (pourcentAvancement)
drop function if exists public.ent_pct(text, numeric, numeric, integer, integer, integer);
create or replace function public.ent_pct(p_mode text, p_cible numeric, p_realise numeric, p_faites integer, p_total integer, p_niveau integer, p_sens text default 'augmenter', p_depart numeric default null)
returns integer language sql immutable as $$
  select case p_mode
    when 'chiffre' then case
      when p_sens = 'reduire' then case when p_depart > p_cible and p_cible > 0 and p_realise >= 0 then greatest(0, round((p_depart - p_realise) * 100 / (p_depart - p_cible))::integer) end
      else case when p_cible > 0 and p_realise >= 0 then round(p_realise * 100 / p_cible)::integer end end
    when 'etapes' then case when p_total > 0 then round(p_faites * 100.0 / p_total)::integer end
    when 'qualitatif' then case when p_niveau in (0, 25, 50, 75, 100) then p_niveau end
  end
$$;

create or replace function public.ent_mesures_enregistrer(p_id uuid, p_auteur integer, p_mesures jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens; m jsonb; ob public.entretien_objectifs; md text; n integer; et jsonb; r integer; sn text; dep numeric;
begin
  select * into e from public.entretiens where id = p_id for update;
  if not found or e.id_evaluateur <> p_auteur then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  if e.statut not in ('brouillon','en_cours') then return jsonb_build_object('ok', false, 'code', 'ENT_FIGE'); end if;
  for m in select * from jsonb_array_elements(coalesce(p_mesures, '[]'::jsonb)) loop
    select * into ob from public.entretien_objectifs where entretien_id = p_id and rang = (m->>'rang')::integer;
    if not found then continue; end if;
    md := coalesce(nullif(m->>'mode', ''), 'qualitatif');
    if md not in ('chiffre','etapes','qualitatif') then return jsonb_build_object('ok', false, 'code', 'ENT_MESURE_MODE', 'valeur', ob.rang); end if;
    if md = 'chiffre' then
      if nullif(m->>'cible', '') is null or (m->>'cible')::numeric <= 0 or (m->>'cible')::numeric > 1000000000 then
        return jsonb_build_object('ok', false, 'code', 'ENT_MESURE_CIBLE', 'valeur', ob.rang);
      end if;
      if coalesce(m->>'unite', '') not in ('€','%','nombre','jours') then return jsonb_build_object('ok', false, 'code', 'ENT_MESURE_UNITE', 'valeur', ob.rang); end if;
      sn := coalesce(nullif(m->>'sens', ''), 'augmenter');
      if sn not in ('augmenter','reduire') then return jsonb_build_object('ok', false, 'code', 'ENT_MESURE_SENS', 'valeur', ob.rang); end if;
      if sn = 'reduire' then
        if nullif(m->>'depart', '') is null or (m->>'depart')::numeric <= (m->>'cible')::numeric or (m->>'depart')::numeric > 1000000000 then
          return jsonb_build_object('ok', false, 'code', 'ENT_MESURE_DEPART', 'valeur', ob.rang);
        end if;
        dep := (m->>'depart')::numeric;
      else dep := null; end if;
    end if;
    if md = 'etapes' then
      et := coalesce(m->'etapes', '[]'::jsonb);
      n := jsonb_array_length(et);
      if n < 3 or n > 5 or exists (select 1 from jsonb_array_elements_text(et) x where char_length(btrim(x)) not between 1 and 100) then
        return jsonb_build_object('ok', false, 'code', 'ENT_MESURE_ETAPES', 'valeur', ob.rang);
      end if;
    end if;
    update public.entretien_objectifs set mode_mesure = md,
      cible = case when md = 'chiffre' then (m->>'cible')::numeric end,
      unite = case when md = 'chiffre' then m->>'unite' end,
      sens = case when md = 'chiffre' then sn else 'augmenter' end,
      depart = case when md = 'chiffre' then dep end
     where id = ob.id;
    delete from public.objectif_etapes where objectif_id = ob.id;
    if md = 'etapes' then
      r := 0;
      for n in 0 .. jsonb_array_length(et) - 1 loop
        r := r + 1;
        insert into public.objectif_etapes (objectif_id, rang, intitule) values (ob.id, r, btrim(et->>n));
      end loop;
    end if;
  end loop;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.ent_avancement_appliquer(p_objectif uuid, p_auteur integer, p_realise numeric, p_faites smallint[], p_niveau integer, p_commentaire text)
returns integer language plpgsql security definer set search_path = public as $$
declare ob public.entretien_objectifs; total integer; faites integer; pct integer;
begin
  select * into ob from public.entretien_objectifs where id = p_objectif for update;
  select count(*) into total from public.objectif_etapes where objectif_id = p_objectif;
  faites := coalesce(array_length(p_faites, 1), 0);
  pct := public.ent_pct(ob.mode_mesure, ob.cible, p_realise, faites, total, p_niveau, ob.sens, ob.depart);
  update public.entretien_objectifs set pct_valide = pct,
    realise_valide = case when ob.mode_mesure = 'chiffre' then p_realise end,
    commentaire_avancement = nullif(p_commentaire, ''), maj_le = now(), maj_par = p_auteur where id = p_objectif;
  if ob.mode_mesure = 'etapes' then
    update public.objectif_etapes set faite = (rang = any (coalesce(p_faites, '{}'::smallint[]))) where objectif_id = p_objectif;
  end if;
  return pct;
end $$;

create or replace function public.ent_avancement_enregistrer(p_objectif uuid, p_auteur integer, p_libelle text, p_v jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ob public.entretien_objectifs; e public.entretiens; camp public.campagnes_entretien; dernier uuid;
  realise numeric; faites smallint[]; niveau integer; com text; total integer; pct integer; ancien integer;
begin
  select * into ob from public.entretien_objectifs where id = p_objectif for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  select * into e from public.entretiens where id = ob.entretien_id;
  select * into camp from public.campagnes_entretien where id = e.campagne_id;
  if p_auteur not in (e.id_evalue, e.id_evaluateur) then return jsonb_build_object('ok', false, 'code', 'ENT_INTERDIT'); end if;
  if not exists (select 1 from public.collaborateurs c where c.id_collaborateur = p_auteur and public.est_actif(c.date_embauche, c.date_fin_contrat)) then
    return jsonb_build_object('ok', false, 'code', 'ENT_INTERDIT');
  end if;
  select e2.id into dernier from public.entretiens e2 join public.campagnes_entretien c2 on c2.id = e2.campagne_id
   where e2.id_evalue = e.id_evalue and e2.statut = 'signe' and c2.type_campagne = 'annuel'
   order by e2.finalise_le desc, e2.id desc limit 1;
  if e.statut <> 'signe' or camp.type_campagne <> 'annuel' or dernier is distinct from e.id then
    return jsonb_build_object('ok', false, 'code', 'ENT_OBJECTIF_CLOS');
  end if;
  com := nullif(btrim(coalesce(p_v->>'commentaire', '')), '');
  if char_length(coalesce(com, '')) > 500 then return jsonb_build_object('ok', false, 'code', 'ENT_TEXTE_LONG'); end if;
  select count(*) into total from public.objectif_etapes where objectif_id = p_objectif;
  if ob.mode_mesure = 'chiffre' then
    if nullif(p_v->>'realise', '') is null or (p_v->>'realise')::numeric < 0 or (p_v->>'realise')::numeric > 1000000000 then
      return jsonb_build_object('ok', false, 'code', 'ENT_AVANCEMENT_REALISE');
    end if;
    realise := (p_v->>'realise')::numeric;
  elsif ob.mode_mesure = 'etapes' then
    select coalesce(array_agg(x::smallint), '{}') into faites from jsonb_array_elements_text(coalesce(p_v->'etapes_faites', '[]'::jsonb)) x;
    if exists (select 1 from unnest(faites) f where f < 1 or f > total) then return jsonb_build_object('ok', false, 'code', 'ENT_AVANCEMENT_ETAPES'); end if;
  else
    if p_auteur = e.id_evalue then return jsonb_build_object('ok', false, 'code', 'ENT_AVANCEMENT_MANAGER'); end if;
    niveau := nullif(p_v->>'niveau', '')::integer;
    if niveau is null or niveau not in (0, 25, 50, 75, 100) then return jsonb_build_object('ok', false, 'code', 'ENT_AVANCEMENT_NIVEAU'); end if;
    if com is null then return jsonb_build_object('ok', false, 'code', 'ENT_AVANCEMENT_COMMENTAIRE'); end if;
  end if;
  ancien := ob.pct_valide;
  if p_auteur = e.id_evaluateur then
    pct := public.ent_avancement_appliquer(p_objectif, p_auteur, realise, faites, niveau, com);
    delete from public.objectif_propositions where objectif_id = p_objectif;
    insert into public.historique_avancement (objectif_id, auteur_id, auteur_libelle, action, ancien_pct, nouveau_pct, motif) values (p_objectif, p_auteur, p_libelle, 'direct', ancien, pct, com);
    return jsonb_build_object('ok', true, 'pct', pct, 'en_attente', false);
  end if;
  pct := public.ent_pct(ob.mode_mesure, ob.cible, realise, coalesce(array_length(faites, 1), 0), total, niveau, ob.sens, ob.depart);
  insert into public.objectif_propositions (objectif_id, auteur_id, propose_le, realise, etapes_faites, commentaire)
  values (p_objectif, p_auteur, now(), realise, faites, com)
  on conflict (objectif_id) do update set auteur_id = excluded.auteur_id, propose_le = excluded.propose_le, realise = excluded.realise, etapes_faites = excluded.etapes_faites, commentaire = excluded.commentaire;
  insert into public.historique_avancement (objectif_id, auteur_id, auteur_libelle, action, ancien_pct, nouveau_pct, motif) values (p_objectif, p_auteur, p_libelle, 'propose', ancien, pct, com);
  return jsonb_build_object('ok', true, 'pct', pct, 'en_attente', true);
end $$;

-- Dupliquer un modèle : copie aussi la mesure proposée des objectifs types
create or replace function public.ent_modele_dupliquer(p_id uuid, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare m public.modeles_formulaire; nid uuid; n text; k integer := 1;
begin
  if not public.ent_est_rh(p_auteur) then return jsonb_build_object('ok', false, 'code', 'ENT_RESERVE_RH'); end if;
  select * into m from public.modeles_formulaire where id = p_id;
  if not found then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  n := left(m.nom, 92) || ' (copie)';
  while exists (select 1 from public.modeles_formulaire where lower(btrim(nom)) = lower(n) and famille = m.famille and type_campagne = m.type_campagne) loop
    k := k + 1; n := left(m.nom, 88) || ' (copie ' || k || ')';
  end loop;
  insert into public.modeles_formulaire (nom, famille, type_campagne, actif, cree_par) values (n, m.famille, m.type_campagne, false, p_auteur) returning id into nid;
  insert into public.modele_competences (modele_id, rang, libelle) select nid, rang, libelle from public.modele_competences where modele_id = p_id;
  insert into public.modele_objectifs (modele_id, rang, intitule, indicateur, mode_mesure, unite, sens) select nid, rang, intitule, indicateur, mode_mesure, unite, sens from public.modele_objectifs where modele_id = p_id;
  perform public.ent_journaliser('modele_duplique', p_auteur, p_libelle, null, null, left(m.nom, 60), left(n, 60), 'modele ' || nid::text);
  return jsonb_build_object('ok', true, 'id', nid);
end $$;

-- Mesure proposée des objectifs types d'un modèle (RH seulement, modèle non utilisé), appelée après ent_modele_enregistrer
create or replace function public.ent_modele_mesures_enregistrer(p_id uuid, p_auteur integer, p_mesures jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare x jsonb; i integer := 0;
begin
  if not public.ent_est_rh(p_auteur) then return jsonb_build_object('ok', false, 'code', 'ENT_RESERVE_RH'); end if;
  if not exists (select 1 from public.modeles_formulaire where id = p_id) then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  if public.ent_modele_utilise(p_id) then return jsonb_build_object('ok', false, 'code', 'ENT_MODELE_UTILISE'); end if;
  for x in select * from jsonb_array_elements(coalesce(p_mesures, '[]'::jsonb)) loop
    i := i + 1;
    if coalesce(x->>'mode', '') = 'chiffre' then
      if coalesce(x->>'unite', '') not in ('€','%','nombre','jours') or coalesce(nullif(x->>'sens', ''), 'augmenter') not in ('augmenter','reduire') then
        return jsonb_build_object('ok', false, 'code', 'ENT_MODELE_OBJECTIFS');
      end if;
      update public.modele_objectifs set mode_mesure = 'chiffre', unite = x->>'unite', sens = coalesce(nullif(x->>'sens', ''), 'augmenter') where modele_id = p_id and rang = i;
    else
      update public.modele_objectifs set mode_mesure = null, unite = null, sens = null where modele_id = p_id and rang = i;
    end if;
  end loop;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.ent_modele_mesures_enregistrer(uuid, integer, jsonb) from public, anon, authenticated;
grant execute on function public.ent_modele_mesures_enregistrer(uuid, integer, jsonb) to service_role;

-- Modèles de départ : mesure proposée (chiffré, unité, sens). La cible reste saisie par le manager.
update public.modele_objectifs o set mode_mesure = 'chiffre', unite = v.unite, sens = v.sens
  from public.modeles_formulaire m, (values
    ('RH','Taux de postes pourvus','%','augmenter'), ('RH','Délai moyen de recrutement','jours','reduire'), ('RH','Taux de période d''essai validée','%','augmenter'),
    ('IT','Tickets résolus dans les délais','%','augmenter'), ('IT','Disponibilité des applications','%','augmenter'), ('IT','Projets livrés à la date prévue','%','augmenter'),
    ('COMPTA','Délai de clôture mensuelle','jours','reduire'), ('COMPTA','Taux d''erreurs de saisie','%','reduire'), ('COMPTA','Délai de paiement fournisseurs','jours','reduire'),
    ('VENTES','Chiffre d''affaires réalisé','€','augmenter'), ('VENTES','Nouveaux clients','nombre','augmenter'), ('VENTES','Taux de transformation','%','augmenter'),
    ('LOG','Livraisons à l''heure','%','augmenter'), ('LOG','Erreurs de préparation','%','reduire'), ('LOG','Situations dangereuses remontées et traitées','%','augmenter'),
    ('MKT','Leads qualifiés générés','nombre','augmenter'), ('MKT','Taux de conversion des campagnes','%','augmenter'),
    ('JUR','Délai de réponse aux demandes','jours','reduire'), ('JUR','Contrats revus dans les délais','%','augmenter'), ('JUR','Dossiers de litige clôturés','%','augmenter'),
    ('ACHAT','Économies réalisées','%','augmenter'), ('ACHAT','Respect des délais de commande','%','augmenter'), ('ACHAT','Fournisseurs évalués','%','augmenter'),
    ('DIR','Atteinte du budget de la direction','%','augmenter'), ('DIR','Projets stratégiques livrés','%','augmenter'), ('DIR','Rétention des talents clés','%','augmenter'),
    ('GENERIQUE','Respect des délais','%','augmenter')
  ) as v(famille, intitule, unite, sens)
 where o.modele_id = m.id and m.famille = v.famille and m.nom like 'Modèle %' and m.type_campagne = 'annuel' and o.intitule = v.intitule and o.mode_mesure is null;

revoke all on function public.ent_pct(text, numeric, numeric, integer, integer, integer, text, numeric) from public, anon, authenticated;
grant execute on function public.ent_pct(text, numeric, numeric, integer, integer, integer, text, numeric) to service_role;
