-- =============================================================================
-- Module C, E-02a : objectifs mesurables, % d'avancement et validation par l'évaluateur (RG-ENT-40, 41 ; D-437)
-- Trois modes de mesure : chiffré (réalisé / cible, sans plafond), par étapes (3 à 5), qualitatif (0, 25, 50, 75, 100).
-- L'évalué PROPOSE (rien ne change tant que l'évaluateur n'a pas validé) ; l'évaluateur valide, refuse (motif) ou saisit directement.
-- Tout est historisé (immuable). Les objectifs déjà existants restent « qualitatif » à 0 %.
-- =============================================================================
alter table public.entretien_objectifs
  add column if not exists mode_mesure text not null default 'qualitatif' check (mode_mesure in ('chiffre','etapes','qualitatif')),
  add column if not exists cible numeric check (cible is null or (cible > 0 and cible <= 1000000000)),
  add column if not exists unite text check (unite is null or unite in ('€','%','nombre','jours')),
  add column if not exists realise_valide numeric check (realise_valide is null or (realise_valide >= 0 and realise_valide <= 1000000000)),
  add column if not exists pct_valide integer not null default 0 check (pct_valide between 0 and 100000),
  add column if not exists commentaire_avancement text check (char_length(commentaire_avancement) <= 500);

create table if not exists public.objectif_etapes (
  objectif_id uuid not null references public.entretien_objectifs(id) on delete cascade,
  rang        smallint not null check (rang between 1 and 5),
  intitule    text not null check (char_length(btrim(intitule)) between 1 and 100),
  faite       boolean not null default false,
  primary key (objectif_id, rang)
);

create table if not exists public.objectif_propositions (
  objectif_id  uuid primary key references public.entretien_objectifs(id) on delete cascade,
  auteur_id    integer not null,
  propose_le   timestamptz not null default now(),
  realise      numeric check (realise is null or (realise >= 0 and realise <= 1000000000)),
  etapes_faites smallint[],
  commentaire  text check (char_length(commentaire) <= 500)
);

create table if not exists public.historique_avancement (
  id             bigint generated always as identity primary key,
  objectif_id    uuid not null references public.entretien_objectifs(id),
  cree_le        timestamptz not null default now(),
  auteur_id      integer not null,
  auteur_libelle text not null,
  action         text not null check (action in ('propose','valide','refuse','direct')),
  ancien_pct     integer not null,
  nouveau_pct    integer not null,
  motif          text check (char_length(motif) <= 500)
);
create index if not exists historique_avancement_idx on public.historique_avancement (objectif_id, id);
drop trigger if exists historique_avancement_immuable on public.historique_avancement;
create trigger historique_avancement_immuable before update or delete on public.historique_avancement
  for each row execute function public.interdire_modification();

alter table public.objectif_etapes enable row level security;
alter table public.objectif_propositions enable row level security;
alter table public.historique_avancement enable row level security;
drop policy if exists etapes_lecture_rh on public.objectif_etapes;
create policy etapes_lecture_rh on public.objectif_etapes for select to authenticated using (public.est_rh_admin_actif());
drop policy if exists propositions_lecture_rh on public.objectif_propositions;
create policy propositions_lecture_rh on public.objectif_propositions for select to authenticated using (public.est_rh_admin_actif());
drop policy if exists historique_avancement_lecture_rh on public.historique_avancement;
create policy historique_avancement_lecture_rh on public.historique_avancement for select to authenticated using (public.est_rh_admin_actif());
revoke all on public.objectif_etapes, public.objectif_propositions, public.historique_avancement from anon;
revoke insert, update, delete on public.objectif_etapes, public.objectif_propositions, public.historique_avancement from authenticated;

-- Protection : le mode, la cible et l'unité sont figés dès que l'entretien n'est plus Brouillon ou En cours (RG-ENT-10, 40)
create or replace function public.ent_proteger_objectifs() returns trigger language plpgsql security definer set search_path = public as $$
declare st text; eid uuid;
begin
  eid := case when tg_op = 'DELETE' then old.entretien_id else new.entretien_id end;
  select statut into st from public.entretiens where id = eid;
  if tg_op = 'UPDATE' and (new.rang, new.intitule, new.indicateur, new.echeance, new.poids, new.entretien_id)
         is not distinct from (old.rang, old.intitule, old.indicateur, old.echeance, old.poids, old.entretien_id) then
    if (new.mode_mesure, new.cible, new.unite) is distinct from (old.mode_mesure, old.cible, old.unite) and st not in ('brouillon','en_cours') then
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

create or replace function public.ent_proteger_etapes() returns trigger language plpgsql security definer set search_path = public as $$
declare st text; oid uuid;
begin
  oid := case when tg_op = 'DELETE' then old.objectif_id else new.objectif_id end;
  select e.statut into st from public.entretien_objectifs o join public.entretiens e on e.id = o.entretien_id where o.id = oid;
  if not found then return case when tg_op = 'DELETE' then old else new end; end if;   -- suppression en cascade de l'objectif
  if tg_op = 'UPDATE' and (new.objectif_id, new.rang, new.intitule) is not distinct from (old.objectif_id, old.rang, old.intitule) then return new; end if;   -- « faite » : fonctions seulement
  if st not in ('brouillon','en_cours') then raise exception 'Étapes figées (%).', st; end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;
drop trigger if exists objectif_etapes_protegees on public.objectif_etapes;
create trigger objectif_etapes_protegees before insert or update or delete on public.objectif_etapes
  for each row execute function public.ent_proteger_etapes();

-- Pourcentage d'avancement : mêmes formules que src/lib/entretiens/regles.ts (pourcentAvancement)
create or replace function public.ent_pct(p_mode text, p_cible numeric, p_realise numeric, p_faites integer, p_total integer, p_niveau integer)
returns integer language sql immutable as $$
  select case p_mode
    when 'chiffre' then case when p_cible > 0 and p_realise >= 0 then round(p_realise * 100 / p_cible)::integer end
    when 'etapes' then case when p_total > 0 then round(p_faites * 100.0 / p_total)::integer end
    when 'qualitatif' then case when p_niveau in (0, 25, 50, 75, 100) then p_niveau end
  end
$$;

-- Mesure des objectifs (mode, cible, unité, étapes) : évaluateur seul, entretien Brouillon ou En cours, appelée après ent_enregistrer
create or replace function public.ent_mesures_enregistrer(p_id uuid, p_auteur integer, p_mesures jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens; m jsonb; ob public.entretien_objectifs; md text; n integer; et jsonb; r integer;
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
      unite = case when md = 'chiffre' then m->>'unite' end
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

-- Applique une valeur validée à l'objectif (usage interne)
create or replace function public.ent_avancement_appliquer(p_objectif uuid, p_auteur integer, p_realise numeric, p_faites smallint[], p_niveau integer, p_commentaire text)
returns integer language plpgsql security definer set search_path = public as $$
declare ob public.entretien_objectifs; total integer; faites integer; pct integer;
begin
  select * into ob from public.entretien_objectifs where id = p_objectif for update;
  select count(*) into total from public.objectif_etapes where objectif_id = p_objectif;
  faites := coalesce(array_length(p_faites, 1), 0);
  pct := public.ent_pct(ob.mode_mesure, ob.cible, p_realise, faites, total, p_niveau);
  update public.entretien_objectifs set pct_valide = pct,
    realise_valide = case when ob.mode_mesure = 'chiffre' then p_realise end,
    commentaire_avancement = nullif(p_commentaire, ''), maj_le = now(), maj_par = p_auteur where id = p_objectif;
  if ob.mode_mesure = 'etapes' then
    update public.objectif_etapes set faite = (rang = any (coalesce(p_faites, '{}'::smallint[]))) where objectif_id = p_objectif;
  end if;
  return pct;
end $$;

-- Mise à jour d'avancement : l'ÉVALUÉ propose (en attente), l'ÉVALUATEUR applique directement. Objectifs du dernier annuel Signé seulement.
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
  pct := public.ent_pct(ob.mode_mesure, ob.cible, realise, coalesce(array_length(faites, 1), 0), total, niveau);
  insert into public.objectif_propositions (objectif_id, auteur_id, propose_le, realise, etapes_faites, commentaire)
  values (p_objectif, p_auteur, now(), realise, faites, com)
  on conflict (objectif_id) do update set auteur_id = excluded.auteur_id, propose_le = excluded.propose_le, realise = excluded.realise, etapes_faites = excluded.etapes_faites, commentaire = excluded.commentaire;
  insert into public.historique_avancement (objectif_id, auteur_id, auteur_libelle, action, ancien_pct, nouveau_pct, motif) values (p_objectif, p_auteur, p_libelle, 'propose', ancien, pct, com);
  return jsonb_build_object('ok', true, 'pct', pct, 'en_attente', true);
end $$;

-- Décision de l'évaluateur sur une proposition : valider ou refuser (motif obligatoire)
create or replace function public.ent_avancement_decider(p_objectif uuid, p_auteur integer, p_libelle text, p_decision text, p_motif text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ob public.entretien_objectifs; e public.entretiens; pr public.objectif_propositions; pct integer; ancien integer; motif text;
begin
  select * into ob from public.entretien_objectifs where id = p_objectif for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  select * into e from public.entretiens where id = ob.entretien_id;
  if e.id_evaluateur <> p_auteur or not exists (select 1 from public.collaborateurs c where c.id_collaborateur = p_auteur and public.est_actif(c.date_embauche, c.date_fin_contrat)) then
    return jsonb_build_object('ok', false, 'code', 'ENT_INTERDIT');
  end if;
  select * into pr from public.objectif_propositions where objectif_id = p_objectif;
  if not found then return jsonb_build_object('ok', false, 'code', 'ENT_AVANCEMENT_AUCUNE'); end if;
  if p_decision not in ('valide','refuse') then return jsonb_build_object('ok', false, 'code', 'ENT_AVANCEMENT_DECISION'); end if;
  ancien := ob.pct_valide;
  motif := nullif(btrim(coalesce(p_motif, '')), '');
  if p_decision = 'refuse' then
    if motif is null or char_length(motif) > 500 then return jsonb_build_object('ok', false, 'code', 'ENT_AVANCEMENT_MOTIF'); end if;
    delete from public.objectif_propositions where objectif_id = p_objectif;
    insert into public.historique_avancement (objectif_id, auteur_id, auteur_libelle, action, ancien_pct, nouveau_pct, motif) values (p_objectif, p_auteur, p_libelle, 'refuse', ancien, ancien, motif);
    return jsonb_build_object('ok', true, 'pct', ancien);
  end if;
  pct := public.ent_avancement_appliquer(p_objectif, p_auteur, pr.realise, pr.etapes_faites, null, pr.commentaire);
  delete from public.objectif_propositions where objectif_id = p_objectif;
  insert into public.historique_avancement (objectif_id, auteur_id, auteur_libelle, action, ancien_pct, nouveau_pct, motif) values (p_objectif, p_auteur, p_libelle, 'valide', ancien, pct, null);
  return jsonb_build_object('ok', true, 'pct', pct);
end $$;

revoke all on function public.ent_proteger_etapes() from public, anon, authenticated;
revoke all on function public.ent_pct(text, numeric, numeric, integer, integer, integer) from public, anon, authenticated;
revoke all on function public.ent_mesures_enregistrer(uuid, integer, jsonb) from public, anon, authenticated;
revoke all on function public.ent_avancement_appliquer(uuid, integer, numeric, smallint[], integer, text) from public, anon, authenticated;
revoke all on function public.ent_avancement_enregistrer(uuid, integer, text, jsonb) from public, anon, authenticated;
revoke all on function public.ent_avancement_decider(uuid, integer, text, text, text) from public, anon, authenticated;
grant execute on function public.ent_pct(text, numeric, numeric, integer, integer, integer) to service_role;
grant execute on function public.ent_mesures_enregistrer(uuid, integer, jsonb) to service_role;
grant execute on function public.ent_avancement_appliquer(uuid, integer, numeric, smallint[], integer, text) to service_role;
grant execute on function public.ent_avancement_enregistrer(uuid, integer, text, jsonb) to service_role;
grant execute on function public.ent_avancement_decider(uuid, integer, text, text, text) to service_role;
