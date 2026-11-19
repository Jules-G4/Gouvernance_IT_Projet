-- =============================================================================
-- Module C : Entretiens et performance (campagnes, entretiens, compétences, objectifs, potentiel, journal)
-- Règles : docs/regles/module-c-entretiens.md (RG-ENT-01 à 20) ; droits : docs/rgpd/module-c-et-assistant.md (C1 à C5,
-- CT-ENT-01 à 25) ; décision D-084.
--
-- Principes (identiques au recrutement et aux absences) :
--  * RLS activée dès la création de CHAQUE table. AUCUNE écriture directe pour un utilisateur connecté : le serveur écrit
--    avec la clé de service APRÈS avoir contrôlé session, rôle, statut actif, vue et lien avec l'entretien (D-049).
--    Chaque fonction ent_* change données, historique et journal EN UNE SEULE opération.
--  * Lecture directe (défense en profondeur) : RH_ADMIN actif ; l'évaluateur pour ses entretiens. L'évalué ne lit QUE par
--    le serveur (avant « Soumis », il ne doit pas voir les évaluations). Le potentiel : RH_ADMIN seulement.
--  * Un entretien Signé n'est modifiable par personne, même avec la clé de service (trigger). Seuls le statut et le
--    commentaire de suivi des objectifs évoluent (C1 : l'évalué et l'évaluateur seulement).
--  * Journal et historiques : non modifiables, sans texte libre ni note détaillée (C4).
--  * Aucune purge pendant le projet (C5).
-- =============================================================================

create table public.campagnes_entretien (
  id                uuid primary key default gen_random_uuid(),
  nom               text not null check (char_length(btrim(nom)) between 1 and 100),
  type_campagne     text not null check (type_campagne in ('annuel','parcours','mi_annee')),
  date_debut        date not null,
  date_cloture      date not null,
  population_type   text not null check (population_type in ('tous','service','contrat')),
  population_valeur text,
  statut            text not null default 'creee' check (statut in ('creee','lancee')),
  lancee_le         timestamptz,
  lancee_par        integer,
  cree_le           timestamptz not null default now(),
  cree_par          integer,
  check (date_cloture > date_debut),
  check ((population_type = 'tous' and population_valeur is null)
      or (population_type = 'service' and population_valeur in ('RH','IT','COMPTA','VENTES','LOG','MKT','JUR','DIR','ACHAT'))
      or (population_type = 'contrat' and population_valeur in ('CDI','CDD','Alternance','Stage','Freelance'))),
  check ((statut = 'lancee') = (lancee_le is not null))
);
create unique index campagnes_entretien_nom on public.campagnes_entretien (lower(btrim(nom)));

create table public.entretiens (
  id                uuid primary key default gen_random_uuid(),
  campagne_id       uuid not null references public.campagnes_entretien(id),
  id_evalue         integer not null,
  id_evaluateur     integer not null,
  statut            text not null default 'brouillon' check (statut in ('brouillon','en_cours','soumis','signe','non_realise_depart')),
  bilan_evaluateur  text check (char_length(bilan_evaluateur) <= 3000),
  bilan_evalue      text check (char_length(bilan_evalue) <= 3000),
  souhait_mobilite  text check (char_length(souhait_mobilite) <= 1000),
  souhait_formation text check (char_length(souhait_formation) <= 1000),
  souhait_evolution text check (char_length(souhait_evolution) <= 1000),
  actions_formation text check (char_length(actions_formation) <= 2000),
  evaluation_globale smallint check (evaluation_globale between 1 and 5),
  commentaire_evalue text check (char_length(commentaire_evalue) <= 2000),
  accord_evalue     text check (accord_evalue in ('accord','desaccord')),
  soumis_le         timestamptz,
  vu_le             timestamptz,
  finalise_le       timestamptz,
  cree_le           timestamptz not null default now(),
  modifie_le        timestamptz not null default now(),
  unique (campagne_id, id_evalue),
  check (id_evalue <> id_evaluateur),                                              -- D-031
  check (statut not in ('soumis','signe') or soumis_le is not null),
  check (finalise_le is null or vu_le is not null),                                 -- double validation : « Vu » d'abord
  check (statut <> 'signe' or (vu_le is not null and finalise_le is not null and finalise_le >= vu_le and vu_le >= soumis_le))
);
create index entretiens_evaluateur_idx on public.entretiens (id_evaluateur);
create index entretiens_evalue_idx on public.entretiens (id_evalue);

create table public.entretien_competences (
  entretien_id uuid not null references public.entretiens(id),
  rang         smallint not null check (rang between 1 and 20),
  competence   text not null check (char_length(competence) between 1 and 100),
  note         smallint check (note between 1 and 5),
  commentaire  text check (char_length(commentaire) <= 1000),
  primary key (entretien_id, rang)
);

create table public.entretien_objectifs (
  id               uuid primary key default gen_random_uuid(),
  entretien_id     uuid not null references public.entretiens(id),
  rang             smallint not null check (rang between 1 and 10),
  intitule         text not null check (char_length(btrim(intitule)) between 1 and 200),
  indicateur       text check (char_length(indicateur) <= 200),
  echeance         date,
  poids            smallint not null default 0 check (poids between 0 and 100),
  statut_suivi     text not null default 'non_demarre' check (statut_suivi in ('non_demarre','en_cours','atteint','non_atteint')),
  commentaire_suivi text check (char_length(commentaire_suivi) <= 500),
  maj_le           timestamptz,
  maj_par          integer,
  unique (entretien_id, rang)
);

create table public.historique_objectifs (
  id             bigint generated always as identity primary key,
  objectif_id    uuid not null references public.entretien_objectifs(id),
  cree_le        timestamptz not null default now(),
  auteur_id      integer not null,
  auteur_libelle text not null,
  ancien_statut  text not null,
  nouveau_statut text not null,
  commentaire    text check (char_length(commentaire) <= 500)
);
create index historique_objectifs_idx on public.historique_objectifs (objectif_id, id);

-- Potentiel (RG-ENT-18) : une seule valeur ; les changements sont tracés au journal (C4), jamais ailleurs
create table public.potentiels (
  id_collaborateur integer primary key,
  valeur           smallint not null check (valeur between 1 and 3),
  saisi_par        integer not null,
  saisi_par_libelle text not null,
  saisi_le         timestamptz not null default now()
);

create table public.changements_evaluateur (
  id           bigint generated always as identity primary key,
  entretien_id uuid not null references public.entretiens(id),
  cree_le      timestamptz not null default now(),
  ancien       integer not null,
  nouveau      integer not null,
  motif        text not null check (motif in ('recalcul'))
);

-- Journal (C4) : acteur, entretien, action, date, anciennes et nouvelles VALEURS COURTES ; jamais de texte libre ni de note détaillée
create table public.journal_entretiens (
  id              bigint generated always as identity primary key,
  cree_le         timestamptz not null default now(),
  evenement       text not null check (evenement in (
                    'campagne_creee','campagne_lancee','entretien_enregistre','soumis','vu','finalise','objectif_maj',
                    'potentiel_saisi','evaluateur_recalcule','non_realise_depart','export_pdf','acces_refuse')),
  auteur_id       integer,
  auteur_libelle  text not null,
  campagne_id     uuid,
  entretien_id    uuid,
  ancienne_valeur text check (char_length(ancienne_valeur) <= 60),
  nouvelle_valeur text check (char_length(nouvelle_valeur) <= 60),
  detail          text check (char_length(detail) <= 120)
);

-- Immuabilité (même avec la clé de service) ; jamais de suppression (C5)
create trigger historique_objectifs_immuable before update or delete on public.historique_objectifs
  for each row execute function public.interdire_modification();
create trigger changements_evaluateur_immuable before update or delete on public.changements_evaluateur
  for each row execute function public.interdire_modification();
create trigger journal_entretiens_immuable before update or delete on public.journal_entretiens
  for each row execute function public.interdire_modification();

create or replace function public.ent_interdire_suppression() returns trigger language plpgsql as $$
begin raise exception 'Suppression interdite (%).', tg_table_name; end $$;
create trigger campagnes_entretien_sans_suppression before delete on public.campagnes_entretien
  for each row execute function public.ent_interdire_suppression();
create trigger entretiens_sans_suppression before delete on public.entretiens
  for each row execute function public.ent_interdire_suppression();
create trigger potentiels_sans_suppression before delete on public.potentiels
  for each row execute function public.ent_interdire_suppression();

-- -----------------------------------------------------------------------------
-- Contrôle de soumission (RG-ENT-08) : utilisé par ent_soumettre ET par le trigger (défense en profondeur)
-- -----------------------------------------------------------------------------
create or replace function public.ent_controler_soumission(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare e public.entretiens; typ text; n integer; somme integer; manquants integer;
begin
  select * into e from public.entretiens where id = p_id;
  select type_campagne into typ from public.campagnes_entretien where id = e.campagne_id;
  if typ = 'parcours' then return jsonb_build_object('ok', true); end if;            -- RG-ENT-11 : aucun contrôle de poids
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

-- Transitions, gel des sections, entretien Signé non modifiable (RG-ENT-05, 06, 10)
create or replace function public.ent_proteger_entretien() returns trigger language plpgsql security definer set search_path = public as $$
declare c jsonb;
begin
  if old.statut in ('signe','non_realise_depart') then raise exception 'Entretien figé.'; end if;
  if new.campagne_id <> old.campagne_id or new.id_evalue <> old.id_evalue then raise exception 'Entretien : identité non modifiable.'; end if;
  if new.statut <> old.statut and not (
       (old.statut = 'brouillon' and new.statut in ('en_cours','non_realise_depart'))
    or (old.statut = 'en_cours' and new.statut in ('soumis','non_realise_depart'))
    or (old.statut = 'soumis' and new.statut in ('signe','non_realise_depart'))) then
    raise exception 'Transition de statut interdite.';
  end if;
  if old.statut = 'soumis' and (new.bilan_evaluateur, new.evaluation_globale, new.actions_formation)
       is distinct from (old.bilan_evaluateur, old.evaluation_globale, old.actions_formation) then
    raise exception 'Évaluations figées après la soumission.';
  end if;
  if old.vu_le is not null and (new.bilan_evalue, new.souhait_mobilite, new.souhait_formation, new.souhait_evolution,
       new.commentaire_evalue, new.accord_evalue, new.vu_le) is distinct from
       (old.bilan_evalue, old.souhait_mobilite, old.souhait_formation, old.souhait_evolution, old.commentaire_evalue, old.accord_evalue, old.vu_le) then
    raise exception 'Prise de connaissance faite : sections de la personne évaluée figées.';
  end if;
  if new.statut = 'soumis' and old.statut <> 'soumis' then
    c := public.ent_controler_soumission(new.id);
    if not (c->>'ok')::boolean then raise exception 'Soumission refusée (%).', c->>'code'; end if;
  end if;
  return new;
end $$;
create trigger entretiens_proteges before update on public.entretiens
  for each row execute function public.ent_proteger_entretien();

-- Compétences et objectifs : contenu modifiable seulement tant que l'entretien est Brouillon ou En cours
create or replace function public.ent_proteger_competences() returns trigger language plpgsql security definer set search_path = public as $$
declare st text; eid uuid;
begin
  eid := case when tg_op = 'DELETE' then old.entretien_id else new.entretien_id end;
  select statut into st from public.entretiens where id = eid;
  if st not in ('brouillon','en_cours') then raise exception 'Contenu figé (%).', st; end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;
create or replace function public.ent_proteger_objectifs() returns trigger language plpgsql security definer set search_path = public as $$
declare st text; eid uuid;
begin
  eid := case when tg_op = 'DELETE' then old.entretien_id else new.entretien_id end;
  select statut into st from public.entretiens where id = eid;
  if tg_op = 'UPDATE' and (new.rang, new.intitule, new.indicateur, new.echeance, new.poids, new.entretien_id)
         is not distinct from (old.rang, old.intitule, old.indicateur, old.echeance, old.poids, old.entretien_id) then
    -- suivi seulement (statut, commentaire) : permis après la signature, et seulement après (RG-ENT-15)
    if (new.statut_suivi, new.commentaire_suivi) is distinct from (old.statut_suivi, old.commentaire_suivi) and st <> 'signe' then
      raise exception 'Suivi possible après la signature seulement.';
    end if;
    return new;
  end if;
  if st not in ('brouillon','en_cours') then raise exception 'Contenu figé (%).', st; end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;
create trigger entretien_competences_protegees before insert or update or delete on public.entretien_competences
  for each row execute function public.ent_proteger_competences();
create trigger entretien_objectifs_proteges before insert or update or delete on public.entretien_objectifs
  for each row execute function public.ent_proteger_objectifs();

-- -----------------------------------------------------------------------------
-- Fonctions (security definer, clé de service uniquement)
-- -----------------------------------------------------------------------------
create or replace function public.ent_journaliser(
  p_evenement text, p_auteur integer, p_libelle text, p_campagne uuid, p_entretien uuid,
  p_ancienne text default null, p_nouvelle text default null, p_detail text default null
) returns void language sql security definer set search_path = public as $$
  insert into public.journal_entretiens (evenement, auteur_id, auteur_libelle, campagne_id, entretien_id, ancienne_valeur, nouvelle_valeur, detail)
  values (p_evenement, p_auteur, p_libelle, p_campagne, p_entretien, left(p_ancienne, 60), left(p_nouvelle, 60), left(p_detail, 120));
$$;

create or replace function public.ent_tracer(p_evenement text, p_auteur integer, p_libelle text, p_entretien uuid, p_detail text)
returns void language sql security definer set search_path = public as $$
  select public.ent_journaliser(p_evenement, p_auteur, p_libelle, null, p_entretien, null, null, p_detail);
$$;

create or replace function public.ent_est_rh(p_id integer) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.collaborateurs c where c.id_collaborateur = p_id and c.profil_acces = 'RH_ADMIN'
                 and public.est_actif(c.date_embauche, c.date_fin_contrat))
$$;

-- RG-ENT-01 : créer une campagne (RH_ADMIN seul)
create or replace function public.ent_creer_campagne(p_v jsonb, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare d1 date; d2 date; nid uuid; ptype text := coalesce(p_v->>'population_type', 'tous'); pval text := nullif(p_v->>'population_valeur', '');
begin
  if not public.ent_est_rh(p_auteur) then return jsonb_build_object('ok', false, 'code', 'ENT_RESERVE_RH'); end if;
  if p_v->>'nom' is null or btrim(p_v->>'nom') = '' then return jsonb_build_object('ok', false, 'code', 'ENT_NOM_VIDE'); end if;
  if char_length(btrim(p_v->>'nom')) > 100 then return jsonb_build_object('ok', false, 'code', 'ENT_NOM_LONG'); end if;
  if exists (select 1 from public.campagnes_entretien where lower(btrim(nom)) = lower(btrim(p_v->>'nom'))) then
    return jsonb_build_object('ok', false, 'code', 'ENT_NOM_PRIS');
  end if;
  if p_v->>'type_campagne' is null or p_v->>'type_campagne' not in ('annuel','parcours','mi_annee') then
    return jsonb_build_object('ok', false, 'code', 'ENT_TYPE');
  end if;
  begin
    d1 := (p_v->>'date_debut')::date; d2 := (p_v->>'date_cloture')::date;
  exception when others then return jsonb_build_object('ok', false, 'code', 'ENT_DATES');
  end;
  if d1 is null or d2 is null then return jsonb_build_object('ok', false, 'code', 'ENT_DATES'); end if;
  if d2 <= d1 then return jsonb_build_object('ok', false, 'code', 'ENT_CLOTURE_AVANT_DEBUT'); end if;
  if ptype not in ('tous','service','contrat') or (ptype = 'tous' and pval is not null)
     or (ptype = 'service' and (pval is null or pval not in ('RH','IT','COMPTA','VENTES','LOG','MKT','JUR','DIR','ACHAT')))
     or (ptype = 'contrat' and (pval is null or pval not in ('CDI','CDD','Alternance','Stage','Freelance'))) then
    return jsonb_build_object('ok', false, 'code', 'ENT_POPULATION');
  end if;
  insert into public.campagnes_entretien (nom, type_campagne, date_debut, date_cloture, population_type, population_valeur, cree_par)
  values (btrim(p_v->>'nom'), p_v->>'type_campagne', d1, d2, ptype, pval, p_auteur) returning id into nid;
  perform public.ent_journaliser('campagne_creee', p_auteur, p_libelle, nid, null, null, null, p_v->>'type_campagne');
  return jsonb_build_object('ok', true, 'id', nid);
end $$;

-- RG-ENT-02, 03, 04 : lancer. p_evaluateurs = { "id évalué": id évaluateur } calculé par le serveur (règle du valideur d'absence).
create or replace function public.ent_lancer_campagne(p_id uuid, p_evaluateurs jsonb, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.campagnes_entretien; p record; ev integer; n integer := 0; eid uuid;
begin
  if not public.ent_est_rh(p_auteur) then return jsonb_build_object('ok', false, 'code', 'ENT_RESERVE_RH'); end if;
  select * into c from public.campagnes_entretien where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  if c.statut = 'lancee' then return jsonb_build_object('ok', false, 'code', 'ENT_DEJA_LANCEE'); end if;
  -- 1re passe : tout contrôler avant d'écrire
  for p in select id_collaborateur from public.collaborateurs
            where public.est_actif(date_embauche, date_fin_contrat) and type_contrat not in ('Freelance','Stage')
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
            where public.est_actif(date_embauche, date_fin_contrat) and type_contrat not in ('Freelance','Stage')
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

-- RG-ENT-05, 06, 07 : enregistrer. Le rôle (évaluateur ou évalué) est déduit de l'AUTEUR, jamais d'un paramètre.
create or replace function public.ent_enregistrer(p_id uuid, p_auteur integer, p_libelle text, p_v jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens; typ text; role text; k text; o jsonb; i integer := 0; v text; nb integer; comp jsonb; note integer;
  cles_evaluateur constant text[] := array['bilan_evaluateur','actions_formation','evaluation_globale','competences','objectifs'];
  cles_evalue constant text[] := array['bilan_evalue','souhait_mobilite','souhait_formation','souhait_evolution','commentaire_evalue','accord_evalue'];
  longueurs constant jsonb := '{"bilan_evaluateur":3000,"bilan_evalue":3000,"souhait_mobilite":1000,"souhait_formation":1000,"souhait_evolution":1000,"actions_formation":2000,"commentaire_evalue":2000}';
begin
  select e1.* into e from public.entretiens e1 where e1.id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  select type_campagne into typ from public.campagnes_entretien where id = e.campagne_id;
  role := case when p_auteur = e.id_evaluateur then 'evaluateur' when p_auteur = e.id_evalue then 'evalue' end;
  if role is null then return jsonb_build_object('ok', false, 'code', 'ENT_INTERDIT'); end if;
  if e.statut = 'signe' then return jsonb_build_object('ok', false, 'code', 'ENT_SIGNE'); end if;
  if e.statut = 'non_realise_depart' then return jsonb_build_object('ok', false, 'code', 'ENT_NON_REALISE'); end if;
  if jsonb_typeof(p_v) <> 'object' then return jsonb_build_object('ok', false, 'code', 'ENT_HORS_SECTION'); end if;
  -- chacun écrit dans SES sections seulement (RG-ENT-06)
  for k in select jsonb_object_keys(p_v) loop
    if not (k = any(case when role = 'evaluateur' then cles_evaluateur else cles_evalue end)) then
      return jsonb_build_object('ok', false, 'code', 'ENT_HORS_SECTION');
    end if;
    if typ = 'parcours' and k in ('evaluation_globale','competences','objectifs') then
      return jsonb_build_object('ok', false, 'code', 'ENT_SECTION_ABSENTE');
    end if;
    if longueurs ? k and jsonb_typeof(p_v->k) = 'string' and char_length(p_v->>k) > (longueurs->>k)::integer then
      return jsonb_build_object('ok', false, 'code', 'ENT_TEXTE_LONG', 'champ', k);
    end if;
  end loop;
  if role = 'evaluateur' then
    if e.statut = 'soumis' then return jsonb_build_object('ok', false, 'code', 'ENT_FIGE'); end if;
  else
    if e.vu_le is not null then return jsonb_build_object('ok', false, 'code', 'ENT_FIGE'); end if;
    if (p_v ? 'commentaire_evalue' or p_v ? 'accord_evalue') and e.statut <> 'soumis' then
      return jsonb_build_object('ok', false, 'code', 'ENT_COMMENTAIRE_TROP_TOT');
    end if;
    if p_v ? 'accord_evalue' and jsonb_typeof(p_v->'accord_evalue') <> 'null' and p_v->>'accord_evalue' not in ('accord','desaccord') then
      return jsonb_build_object('ok', false, 'code', 'ENT_HORS_SECTION');
    end if;
  end if;
  -- notation 1 à 5 entiers (RG-ENT-07)
  if p_v ? 'evaluation_globale' and jsonb_typeof(p_v->'evaluation_globale') <> 'null' then
    if (p_v->>'evaluation_globale') !~ '^[1-5]$' then return jsonb_build_object('ok', false, 'code', 'ENT_NOTE_HORS_BORNES', 'valeur', p_v->>'evaluation_globale'); end if;
  end if;
  if p_v ? 'competences' then
    if jsonb_typeof(p_v->'competences') <> 'array' then return jsonb_build_object('ok', false, 'code', 'ENT_HORS_SECTION'); end if;
    for comp in select * from jsonb_array_elements(p_v->'competences') loop
      if jsonb_typeof(comp->'note') not in ('null') and comp->>'note' is not null and (comp->>'note') !~ '^[1-5]$' then
        return jsonb_build_object('ok', false, 'code', 'ENT_NOTE_HORS_BORNES', 'valeur', comp->>'note');
      end if;
      if char_length(coalesce(comp->>'commentaire', '')) > 1000 then return jsonb_build_object('ok', false, 'code', 'ENT_TEXTE_LONG', 'champ', 'commentaire'); end if;
      if not exists (select 1 from public.entretien_competences where entretien_id = p_id and rang = (comp->>'rang')::integer) then
        return jsonb_build_object('ok', false, 'code', 'ENT_HORS_SECTION');
      end if;
    end loop;
  end if;
  if p_v ? 'objectifs' then
    if jsonb_typeof(p_v->'objectifs') <> 'array' or jsonb_array_length(p_v->'objectifs') > 10 then
      return jsonb_build_object('ok', false, 'code', 'ENT_TROP_OBJECTIFS');
    end if;
    for o in select * from jsonb_array_elements(p_v->'objectifs') loop
      if btrim(coalesce(o->>'intitule', '')) = '' or char_length(o->>'intitule') > 200 or char_length(coalesce(o->>'indicateur', '')) > 200 then
        return jsonb_build_object('ok', false, 'code', 'ENT_OBJECTIF_INVALIDE');
      end if;
      if coalesce(o->>'poids', '0') !~ '^(100|[0-9]{1,2})$' then
        return jsonb_build_object('ok', false, 'code', 'ENT_POIDS_INVALIDE', 'valeur', o->>'poids');
      end if;
      begin perform nullif(o->>'echeance', '')::date; exception when others then return jsonb_build_object('ok', false, 'code', 'ENT_DATES'); end;
    end loop;
  end if;

  -- écriture
  if role = 'evaluateur' then
    update public.entretiens set
      bilan_evaluateur = case when p_v ? 'bilan_evaluateur' then p_v->>'bilan_evaluateur' else bilan_evaluateur end,
      actions_formation = case when p_v ? 'actions_formation' then p_v->>'actions_formation' else actions_formation end,
      evaluation_globale = case when p_v ? 'evaluation_globale' then (p_v->>'evaluation_globale')::smallint else evaluation_globale end
    where id = p_id;
    if p_v ? 'competences' then
      for comp in select * from jsonb_array_elements(p_v->'competences') loop
        update public.entretien_competences set note = nullif(comp->>'note', '')::smallint, commentaire = nullif(comp->>'commentaire', '')
         where entretien_id = p_id and rang = (comp->>'rang')::integer;
      end loop;
    end if;
    if p_v ? 'objectifs' then
      delete from public.entretien_objectifs where entretien_id = p_id;
      for o in select * from jsonb_array_elements(p_v->'objectifs') loop
        i := i + 1;
        insert into public.entretien_objectifs (entretien_id, rang, intitule, indicateur, echeance, poids)
        values (p_id, i, btrim(o->>'intitule'), nullif(o->>'indicateur', ''), nullif(o->>'echeance', '')::date, coalesce(nullif(o->>'poids', ''), '0')::smallint);
      end loop;
    end if;
  else
    update public.entretiens set
      bilan_evalue = case when p_v ? 'bilan_evalue' then p_v->>'bilan_evalue' else bilan_evalue end,
      souhait_mobilite = case when p_v ? 'souhait_mobilite' then p_v->>'souhait_mobilite' else souhait_mobilite end,
      souhait_formation = case when p_v ? 'souhait_formation' then p_v->>'souhait_formation' else souhait_formation end,
      souhait_evolution = case when p_v ? 'souhait_evolution' then p_v->>'souhait_evolution' else souhait_evolution end,
      commentaire_evalue = case when p_v ? 'commentaire_evalue' then p_v->>'commentaire_evalue' else commentaire_evalue end,
      accord_evalue = case when p_v ? 'accord_evalue' then p_v->>'accord_evalue' else accord_evalue end
    where id = p_id;
  end if;
  if e.statut = 'brouillon' then update public.entretiens set statut = 'en_cours' where id = p_id; end if;   -- première saisie
  update public.entretiens set modifie_le = now() where id = p_id;
  perform public.ent_journaliser('entretien_enregistre', p_auteur, p_libelle, e.campagne_id, p_id, null, null, role);
  return jsonb_build_object('ok', true, 'statut', (select statut from public.entretiens where id = p_id));
end $$;

-- RG-ENT-08, 09 : soumettre (évaluateur seul)
create or replace function public.ent_soumettre(p_id uuid, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens; c jsonb;
begin
  select * into e from public.entretiens where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  if p_auteur <> e.id_evaluateur then return jsonb_build_object('ok', false, 'code', 'ENT_PAS_EVALUATEUR'); end if;
  if e.statut = 'brouillon' then return jsonb_build_object('ok', false, 'code', 'ENT_RIEN_SAISI'); end if;
  if e.statut <> 'en_cours' then return jsonb_build_object('ok', false, 'code', 'ENT_TRANSITION'); end if;
  c := public.ent_controler_soumission(p_id);
  if not (c->>'ok')::boolean then return c; end if;
  update public.entretiens set statut = 'soumis', soumis_le = now(), modifie_le = now() where id = p_id;
  perform public.ent_journaliser('soumis', p_auteur, p_libelle, e.campagne_id, p_id, 'en_cours', 'soumis');
  return jsonb_build_object('ok', true);
end $$;

-- « Vu et pris connaissance » (la personne évaluée seule) : n'exprime pas un accord (RG-ENT-09)
create or replace function public.ent_prendre_connaissance(p_id uuid, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens;
begin
  select * into e from public.entretiens where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  if p_auteur <> e.id_evalue then return jsonb_build_object('ok', false, 'code', 'ENT_PAS_EVALUE'); end if;
  if e.statut <> 'soumis' then return jsonb_build_object('ok', false, 'code', 'ENT_TRANSITION'); end if;
  if e.vu_le is not null then return jsonb_build_object('ok', false, 'code', 'ENT_DEJA_VU'); end if;
  update public.entretiens set vu_le = now(), modifie_le = now() where id = p_id;
  perform public.ent_journaliser('vu', p_auteur, p_libelle, e.campagne_id, p_id);
  return jsonb_build_object('ok', true);
end $$;

-- « Finalisé » (l'évaluateur seul, APRÈS la prise de connaissance) : Signé
create or replace function public.ent_finaliser(p_id uuid, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens;
begin
  select * into e from public.entretiens where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  if p_auteur <> e.id_evaluateur then return jsonb_build_object('ok', false, 'code', 'ENT_PAS_EVALUATEUR'); end if;
  if e.statut <> 'soumis' then return jsonb_build_object('ok', false, 'code', 'ENT_TRANSITION'); end if;
  if e.vu_le is null then return jsonb_build_object('ok', false, 'code', 'ENT_PRISE_CONNAISSANCE_REQUISE'); end if;
  update public.entretiens set statut = 'signe', finalise_le = now(), modifie_le = now() where id = p_id;
  perform public.ent_journaliser('finalise', p_auteur, p_libelle, e.campagne_id, p_id, 'soumis', 'signe');
  return jsonb_build_object('ok', true);
end $$;

-- RG-ENT-15 + C1 : seuls l'évalué et l'évaluateur de l'entretien d'origine mettent à jour statut et commentaire.
-- Les objectifs suivis sont ceux du DERNIER entretien annuel Signé de la personne.
create or replace function public.ent_maj_objectif(p_objectif uuid, p_statut text, p_commentaire text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ob public.entretien_objectifs; e public.entretiens; camp public.campagnes_entretien; dernier uuid;
begin
  select * into ob from public.entretien_objectifs where id = p_objectif for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  select * into e from public.entretiens where id = ob.entretien_id;
  select * into camp from public.campagnes_entretien where id = e.campagne_id;
  if p_auteur not in (e.id_evalue, e.id_evaluateur) then return jsonb_build_object('ok', false, 'code', 'ENT_INTERDIT'); end if;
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

-- RG-ENT-18 + C2 + C4 : potentiel (RH_ADMIN seul, jamais le sien) ; ancienne et nouvelle valeur au journal
create or replace function public.ent_saisir_potentiel(p_collab integer, p_valeur integer, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ancien smallint;
begin
  if not public.ent_est_rh(p_auteur) then return jsonb_build_object('ok', false, 'code', 'ENT_RESERVE_RH'); end if;
  if p_collab = p_auteur then return jsonb_build_object('ok', false, 'code', 'ENT_PROPRE_POTENTIEL'); end if;
  if p_valeur is null or p_valeur < 1 or p_valeur > 3 then return jsonb_build_object('ok', false, 'code', 'ENT_POTENTIEL_BORNES'); end if;
  if not exists (select 1 from public.collaborateurs where id_collaborateur = p_collab and public.est_actif(date_embauche, date_fin_contrat)) then
    return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE');
  end if;
  select valeur into ancien from public.potentiels where id_collaborateur = p_collab;
  insert into public.potentiels (id_collaborateur, valeur, saisi_par, saisi_par_libelle, saisi_le)
  values (p_collab, p_valeur, p_auteur, p_libelle, now())
  on conflict (id_collaborateur) do update set valeur = excluded.valeur, saisi_par = excluded.saisi_par,
     saisi_par_libelle = excluded.saisi_par_libelle, saisi_le = excluded.saisi_le;
  perform public.ent_journaliser('potentiel_saisi', p_auteur, p_libelle, null, null, ancien::text, p_valeur::text, 'collaborateur ' || p_collab);
  return jsonb_build_object('ok', true);
end $$;

-- RG-ENT-14 : recalcul de l'évaluateur et passage en « Non réalisé — départ » (p_evaluateurs calculé par le serveur)
create or replace function public.ent_synchroniser(p_evaluateurs jsonb, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e record; nv integer; nbe integer := 0; nbd integer := 0;
begin
  for e in select en.id, en.campagne_id, en.id_evalue, en.id_evaluateur from public.entretiens en
            where en.statut in ('brouillon','en_cours','soumis') for update loop
    if not exists (select 1 from public.collaborateurs c where c.id_collaborateur = e.id_evalue and public.est_actif(c.date_embauche, c.date_fin_contrat)) then
      update public.entretiens set statut = 'non_realise_depart', modifie_le = now() where id = e.id;
      perform public.ent_journaliser('non_realise_depart', p_auteur, p_libelle, e.campagne_id, e.id);
      nbd := nbd + 1;
      continue;
    end if;
    nv := nullif(p_evaluateurs->>(e.id_evalue::text), '')::integer;
    if nv is not null and nv <> e.id_evaluateur and nv <> e.id_evalue and exists (
         select 1 from public.collaborateurs m where m.id_collaborateur = nv and m.profil_acces in ('MANAGER','RH_ADMIN')) then
      update public.entretiens set id_evaluateur = nv, modifie_le = now() where id = e.id;
      insert into public.changements_evaluateur (entretien_id, ancien, nouveau, motif) values (e.id, e.id_evaluateur, nv, 'recalcul');
      perform public.ent_journaliser('evaluateur_recalcule', p_auteur, p_libelle, e.campagne_id, e.id, e.id_evaluateur::text, nv::text);
      nbe := nbe + 1;
    end if;
  end loop;
  return jsonb_build_object('ok', true, 'evaluateurs', nbe, 'departs', nbd);
end $$;

-- -----------------------------------------------------------------------------
-- RLS : toutes les tables, aucune écriture directe
-- -----------------------------------------------------------------------------
alter table public.campagnes_entretien   enable row level security;
alter table public.entretiens            enable row level security;
alter table public.entretien_competences enable row level security;
alter table public.entretien_objectifs   enable row level security;
alter table public.historique_objectifs  enable row level security;
alter table public.potentiels            enable row level security;
alter table public.changements_evaluateur enable row level security;
alter table public.journal_entretiens    enable row level security;

create policy campagnes_lecture_rh on public.campagnes_entretien for select to authenticated using (public.est_rh_admin_actif());
create policy entretiens_lecture_rh on public.entretiens for select to authenticated using (public.est_rh_admin_actif());
create policy entretiens_lecture_evaluateur on public.entretiens for select to authenticated using (id_evaluateur = public.moi_actif());
create policy competences_lecture_rh on public.entretien_competences for select to authenticated using (public.est_rh_admin_actif());
create policy competences_lecture_evaluateur on public.entretien_competences for select to authenticated
  using (exists (select 1 from public.entretiens e where e.id = entretien_id and e.id_evaluateur = public.moi_actif()));
create policy objectifs_lecture_rh on public.entretien_objectifs for select to authenticated using (public.est_rh_admin_actif());
create policy objectifs_lecture_evaluateur on public.entretien_objectifs for select to authenticated
  using (exists (select 1 from public.entretiens e where e.id = entretien_id and e.id_evaluateur = public.moi_actif()));
create policy historique_objectifs_lecture_rh on public.historique_objectifs for select to authenticated using (public.est_rh_admin_actif());
create policy potentiels_lecture_rh on public.potentiels for select to authenticated
  using (public.est_rh_admin_actif() and id_collaborateur <> public.moi_actif());                   -- C2 : jamais le sien
create policy changements_lecture_rh on public.changements_evaluateur for select to authenticated using (public.est_rh_admin_actif());
create policy journal_entretiens_lecture_rh on public.journal_entretiens for select to authenticated using (public.est_rh_admin_actif());

revoke all on public.campagnes_entretien, public.entretiens, public.entretien_competences, public.entretien_objectifs,
  public.historique_objectifs, public.potentiels, public.changements_evaluateur, public.journal_entretiens from anon;
revoke insert, update, delete on public.campagnes_entretien, public.entretiens, public.entretien_competences, public.entretien_objectifs,
  public.historique_objectifs, public.potentiels, public.changements_evaluateur, public.journal_entretiens from authenticated;

-- Fonctions sensibles : le serveur seul (clé de service), jamais public, anon ni authenticated
revoke all on function public.ent_interdire_suppression() from public, anon, authenticated;
revoke all on function public.ent_proteger_entretien() from public, anon, authenticated;
revoke all on function public.ent_proteger_competences() from public, anon, authenticated;
revoke all on function public.ent_proteger_objectifs() from public, anon, authenticated;
revoke all on function public.ent_controler_soumission(uuid) from public, anon, authenticated;
revoke all on function public.ent_journaliser(text, integer, text, uuid, uuid, text, text, text) from public, anon, authenticated;
revoke all on function public.ent_tracer(text, integer, text, uuid, text) from public, anon, authenticated;
revoke all on function public.ent_est_rh(integer) from public, anon, authenticated;
revoke all on function public.ent_creer_campagne(jsonb, integer, text) from public, anon, authenticated;
revoke all on function public.ent_lancer_campagne(uuid, jsonb, integer, text) from public, anon, authenticated;
revoke all on function public.ent_enregistrer(uuid, integer, text, jsonb) from public, anon, authenticated;
revoke all on function public.ent_soumettre(uuid, integer, text) from public, anon, authenticated;
revoke all on function public.ent_prendre_connaissance(uuid, integer, text) from public, anon, authenticated;
revoke all on function public.ent_finaliser(uuid, integer, text) from public, anon, authenticated;
revoke all on function public.ent_maj_objectif(uuid, text, text, integer, text) from public, anon, authenticated;
revoke all on function public.ent_saisir_potentiel(integer, integer, integer, text) from public, anon, authenticated;
revoke all on function public.ent_synchroniser(jsonb, integer, text) from public, anon, authenticated;
grant execute on function public.ent_journaliser(text, integer, text, uuid, uuid, text, text, text) to service_role;
grant execute on function public.ent_tracer(text, integer, text, uuid, text) to service_role;
grant execute on function public.ent_creer_campagne(jsonb, integer, text) to service_role;
grant execute on function public.ent_lancer_campagne(uuid, jsonb, integer, text) to service_role;
grant execute on function public.ent_enregistrer(uuid, integer, text, jsonb) to service_role;
grant execute on function public.ent_soumettre(uuid, integer, text) to service_role;
grant execute on function public.ent_prendre_connaissance(uuid, integer, text) to service_role;
grant execute on function public.ent_finaliser(uuid, integer, text) to service_role;
grant execute on function public.ent_maj_objectif(uuid, text, text, integer, text) to service_role;
grant execute on function public.ent_saisir_potentiel(integer, integer, integer, text) to service_role;
grant execute on function public.ent_synchroniser(jsonb, integer, text) to service_role;
