-- =============================================================================
-- Module C : campagnes modifiables, supprimables ou annulables, potentiel en lot, relance en masse
-- Règles : docs/regles/module-c-entretiens.md (RG-ENT-21 à 26) ; droits et corrections : docs/rgpd/module-c-et-assistant.md
-- (section « Campagnes modifiables, lots et tableau non positionnés », CT-ENT-26 à 43) ; décisions D-097 et D-098.
--
-- Pourquoi une migration (indispensable) :
--  * états de campagne : « Annulée » (et le motif en liste fermée) n'existait pas ; statut « Annulé » des entretiens ;
--  * suppression d'une campagne sans entretien commencé : les verrous de suppression l'interdisaient toujours ;
--  * journal : nouveaux événements, identifiant de lot (la trace du potentiel en lot ne contient JAMAIS la valeur, D-098) ;
--  * jeton de confirmation à usage unique du lot (rejeu refusé) et relances des évaluateurs (une par évaluateur et par jour).
-- Principes inchangés : RLS sur chaque nouvelle table, aucune écriture directe, fonctions sensibles réservées à la clé de service.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Campagnes : état « Annulée », motif en liste fermée (RG-ENT-22, avis RGPD point 1)
-- -----------------------------------------------------------------------------
alter table public.campagnes_entretien
  add column if not exists annulee_le timestamptz,
  add column if not exists annulee_par integer,
  add column if not exists motif_annulation text,
  add column if not exists complement_annulation text;

-- les règles de contrôle d'origine (état, cohérence « lancée ») sont remplacées sous le MÊME nom
do $$
declare k record;
begin
  for k in select conname, pg_get_constraintdef(oid) as def from pg_constraint
            where conrelid = 'public.campagnes_entretien'::regclass and contype = 'c' loop
    if k.def like '%creee%' then
      execute format('alter table public.campagnes_entretien drop constraint %I', k.conname);
      execute format('alter table public.campagnes_entretien add constraint %I check (statut in (''creee'',''lancee'',''annulee''))', k.conname);
    elsif k.def like '%lancee_le IS NOT NULL%' then
      execute format('alter table public.campagnes_entretien drop constraint %I', k.conname);
      execute format('alter table public.campagnes_entretien add constraint %I check ((statut in (''lancee'',''annulee'')) = (lancee_le is not null))', k.conname);
    end if;
  end loop;
end $$;

-- rejouable : les contraintes sont supprimées avant d'être recréées
alter table public.campagnes_entretien
  drop constraint if exists campagnes_entretien_annulation_check,
  drop constraint if exists campagnes_entretien_motif_check,
  drop constraint if exists campagnes_entretien_complement_check;
alter table public.campagnes_entretien
  add constraint campagnes_entretien_annulation_check check (
    (statut = 'annulee') = (annulee_le is not null and motif_annulation is not null)
    and (statut = 'annulee' or (annulee_le is null and annulee_par is null and motif_annulation is null and complement_annulation is null))),
  add constraint campagnes_entretien_motif_check check (
    motif_annulation is null or motif_annulation in ('creee_par_erreur','changement_calendrier','reorganisation','autre')),
  add constraint campagnes_entretien_complement_check check (complement_annulation is null or char_length(complement_annulation) <= 200);

-- Une campagne annulée est figée (irréversible, S-ENT-15) : aucune modification, même avec la clé de service
create or replace function public.ent_proteger_campagne() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.statut = 'annulee' then raise exception 'Campagne annulée : plus aucune modification.'; end if;
  if new.statut = 'annulee' and old.statut <> 'lancee' then raise exception 'Seule une campagne lancée peut être annulée.'; end if;
  return new;
end $$;
drop trigger if exists campagnes_entretien_protegees on public.campagnes_entretien;
create trigger campagnes_entretien_protegees before update on public.campagnes_entretien
  for each row execute function public.ent_proteger_campagne();

-- -----------------------------------------------------------------------------
-- 2. Entretiens : statut « Annulé » (lecture seule). On garde l'état d'avant pour ne rien dévoiler (RG-ENT-06).
-- -----------------------------------------------------------------------------
alter table public.entretiens add column if not exists statut_avant_annulation text
  check (statut_avant_annulation in ('brouillon','en_cours','soumis'));
alter table public.entretiens drop constraint if exists entretiens_statut_check;
alter table public.entretiens drop constraint if exists entretiens_annule_check;
alter table public.entretiens add constraint entretiens_statut_check
  check (statut in ('brouillon','en_cours','soumis','signe','non_realise_depart','annule'));
alter table public.entretiens add constraint entretiens_annule_check
  check ((statut = 'annule') = (statut_avant_annulation is not null));

create or replace function public.ent_proteger_entretien() returns trigger language plpgsql security definer set search_path = public as $$
declare c jsonb;
begin
  if old.statut in ('signe','non_realise_depart','annule') then raise exception 'Entretien figé.'; end if;
  if new.campagne_id <> old.campagne_id or new.id_evalue <> old.id_evalue then raise exception 'Entretien : identité non modifiable.'; end if;
  if new.statut = 'annule' then
    -- annulation de campagne : seul changement permis, et seulement si la campagne est bien annulée ; le contenu ne bouge pas
    if new.statut_avant_annulation is distinct from old.statut
       or not exists (select 1 from public.campagnes_entretien k where k.id = new.campagne_id and k.statut = 'annulee') then
      raise exception 'Annulation d''entretien refusée.';
    end if;
    return new;
  end if;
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

-- -----------------------------------------------------------------------------
-- 3. Suppression : permise SEULEMENT par la fonction ent_supprimer_campagne, pour des entretiens encore en Brouillon
-- -----------------------------------------------------------------------------
create or replace function public.ent_controler_suppression() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if coalesce(current_setting('app.suppression_campagne', true), '') <> 'oui' then raise exception 'Suppression interdite (%).', tg_table_name; end if;
  if tg_table_name = 'entretiens' and old.statut <> 'brouillon' then raise exception 'Suppression interdite : entretien commencé.'; end if;
  if tg_table_name = 'campagnes_entretien' and exists (select 1 from public.entretiens e where e.campagne_id = old.id) then
    raise exception 'Suppression interdite : la campagne a des entretiens.';
  end if;
  return old;
end $$;
drop trigger if exists campagnes_entretien_sans_suppression on public.campagnes_entretien;
create trigger campagnes_entretien_sans_suppression before delete on public.campagnes_entretien
  for each row execute function public.ent_controler_suppression();
drop trigger if exists entretiens_sans_suppression on public.entretiens;
create trigger entretiens_sans_suppression before delete on public.entretiens
  for each row execute function public.ent_controler_suppression();

-- -----------------------------------------------------------------------------
-- 4. Journal : nouveaux événements, identifiant de lot ; jamais la valeur d'un potentiel en lot, jamais le texte libre du motif
-- -----------------------------------------------------------------------------
alter table public.journal_entretiens drop constraint if exists journal_entretiens_evenement_check;
alter table public.journal_entretiens add constraint journal_entretiens_evenement_check check (evenement in (
  'campagne_creee','campagne_lancee','entretien_enregistre','soumis','vu','finalise','objectif_maj',
  'potentiel_saisi','evaluateur_recalcule','non_realise_depart','export_pdf','acces_refuse',
  'campagne_modifiee','campagne_supprimee','campagne_annulee','potentiel_lot','relance_evaluateurs'));
alter table public.journal_entretiens add column if not exists lot_id uuid;

-- Un RH_ADMIN ne lit jamais, dans le journal, ce qui concerne SON propre potentiel (C2), saisie simple ou en lot
drop policy if exists journal_entretiens_lecture_rh on public.journal_entretiens;
create policy journal_entretiens_lecture_rh on public.journal_entretiens for select to authenticated
  using (public.est_rh_admin_actif()
         and not (evenement in ('potentiel_saisi','potentiel_lot') and detail = 'collaborateur ' || public.moi_actif()::text));

-- -----------------------------------------------------------------------------
-- 5. Jeton de confirmation du lot (usage unique) et relances des évaluateurs
-- -----------------------------------------------------------------------------
create table if not exists public.lots_potentiel (
  jeton      uuid primary key default gen_random_uuid(),
  auteur_id  integer not null,
  empreinte  text not null check (char_length(empreinte) = 64),
  nb_lignes  smallint not null check (nb_lignes between 1 and 50),
  cree_le    timestamptz not null default now(),
  expire_le  timestamptz not null,
  utilise_le timestamptz
);

create table if not exists public.relances_evaluateurs (
  id            bigint generated always as identity primary key,
  campagne_id   uuid not null references public.campagnes_entretien(id),
  id_evaluateur integer not null,
  jour          date not null,
  nombre        smallint not null check (nombre between 1 and 5000),   -- un NOMBRE d'entretiens, jamais un nom (RG-ENT-26)
  cree_par      integer not null,
  cree_le       timestamptz not null default now(),
  unique (campagne_id, id_evaluateur, jour)                           -- une relance par évaluateur et par jour
);
create index if not exists relances_evaluateurs_idx on public.relances_evaluateurs (id_evaluateur, jour);

alter table public.lots_potentiel        enable row level security;
alter table public.relances_evaluateurs  enable row level security;
-- lots_potentiel : aucune politique, donc aucun accès direct. Relances : lues par l'évaluateur concerné et par le RH_ADMIN.
drop policy if exists relances_lecture_evaluateur on public.relances_evaluateurs;
create policy relances_lecture_evaluateur on public.relances_evaluateurs for select to authenticated using (id_evaluateur = public.moi_actif());
drop policy if exists relances_lecture_rh on public.relances_evaluateurs;
create policy relances_lecture_rh on public.relances_evaluateurs for select to authenticated using (public.est_rh_admin_actif());
revoke all on public.lots_potentiel, public.relances_evaluateurs from anon;
revoke insert, update, delete on public.lots_potentiel, public.relances_evaluateurs from authenticated;

-- -----------------------------------------------------------------------------
-- 6. Fonctions (security definer, clé de service uniquement)
-- -----------------------------------------------------------------------------

-- RG-ENT-02 : ne jamais lancer une campagne annulée (même corps que la version d'origine, une ligne ajoutée)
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

-- Nombres rappelés par la confirmation (RG-ENT-22) : calculés ICI, jamais crus sur la requête du navigateur
create or replace function public.ent_compter_campagne(p_id uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'total', count(*),
    'commences', count(*) filter (where statut <> 'brouillon'),
    'signes', count(*) filter (where statut = 'signe'))
  from public.entretiens where campagne_id = p_id
$$;

-- RG-ENT-21 : modifier une campagne (RH_ADMIN). Brouillon : tout. Lancée : nom et clôture seulement. Annulée : rien.
create or replace function public.ent_modifier_campagne(p_id uuid, p_v jsonb, p_jour date, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.campagnes_entretien; lancee boolean; n_nom text; n_type text; n_d1 date; n_d2 date; n_pt text; n_pv text; nb integer := 0; rouverte boolean := false;
begin
  if not public.ent_est_rh(p_auteur) then return jsonb_build_object('ok', false, 'code', 'ENT_RESERVE_RH'); end if;
  select * into c from public.campagnes_entretien where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  if c.statut = 'annulee' then return jsonb_build_object('ok', false, 'code', 'ENT_ANNULEE'); end if;
  lancee := c.statut = 'lancee';
  n_nom := c.nom; n_type := c.type_campagne; n_d1 := c.date_debut; n_d2 := c.date_cloture; n_pt := c.population_type; n_pv := c.population_valeur;
  if p_v ? 'nom' then
    n_nom := btrim(coalesce(p_v->>'nom', ''));
    if n_nom = '' then return jsonb_build_object('ok', false, 'code', 'ENT_NOM_VIDE'); end if;
    if char_length(n_nom) > 100 then return jsonb_build_object('ok', false, 'code', 'ENT_NOM_LONG'); end if;
    if exists (select 1 from public.campagnes_entretien k where k.id <> p_id and lower(btrim(k.nom)) = lower(n_nom)) then
      return jsonb_build_object('ok', false, 'code', 'ENT_NOM_PRIS');
    end if;
  end if;
  begin
    if p_v ? 'date_debut' then n_d1 := (p_v->>'date_debut')::date; end if;
    if p_v ? 'date_cloture' then n_d2 := (p_v->>'date_cloture')::date; end if;
  exception when others then return jsonb_build_object('ok', false, 'code', 'ENT_DATES');
  end;
  if n_d1 is null or n_d2 is null then return jsonb_build_object('ok', false, 'code', 'ENT_DATES'); end if;
  if p_v ? 'type_campagne' then n_type := p_v->>'type_campagne'; end if;
  if p_v ? 'population_type' then n_pt := coalesce(p_v->>'population_type', 'tous'); n_pv := nullif(p_v->>'population_valeur', ''); end if;
  -- une campagne lancée ne change ni de début, ni de type, ni de population (population figée, S-ENT-13)
  if lancee and (n_d1 <> c.date_debut or n_type <> c.type_campagne or n_pt <> c.population_type or n_pv is distinct from c.population_valeur) then
    return jsonb_build_object('ok', false, 'code', 'ENT_MODIF_INTERDITE');
  end if;
  if n_type not in ('annuel','parcours','mi_annee') then return jsonb_build_object('ok', false, 'code', 'ENT_TYPE'); end if;
  if n_d2 <= n_d1 then return jsonb_build_object('ok', false, 'code', 'ENT_CLOTURE_AVANT_DEBUT'); end if;
  if n_pt not in ('tous','service','contrat') or (n_pt = 'tous' and n_pv is not null)
     or (n_pt = 'service' and (n_pv is null or n_pv not in ('RH','IT','COMPTA','VENTES','LOG','MKT','JUR','DIR','ACHAT')))
     or (n_pt = 'contrat' and (n_pv is null or n_pv not in ('CDI','CDD','Alternance','Stage','Freelance'))) then
    return jsonb_build_object('ok', false, 'code', 'ENT_POPULATION');
  end if;
  -- clôture d'une campagne lancée : jamais ramenée avant le jour ; repousser une campagne clôturée à une date future la rouvre
  if lancee and n_d2 <> c.date_cloture and n_d2 < p_jour then return jsonb_build_object('ok', false, 'code', 'ENT_CLOTURE_PASSEE'); end if;
  rouverte := lancee and c.date_cloture < p_jour and n_d2 >= p_jour;
  update public.campagnes_entretien set nom = n_nom, type_campagne = n_type, date_debut = n_d1, date_cloture = n_d2,
         population_type = n_pt, population_valeur = n_pv where id = p_id;
  if n_nom <> c.nom then perform public.ent_journaliser('campagne_modifiee', p_auteur, p_libelle, p_id, null, c.nom, n_nom, 'nom'); nb := nb + 1; end if;
  if n_type <> c.type_campagne then perform public.ent_journaliser('campagne_modifiee', p_auteur, p_libelle, p_id, null, c.type_campagne, n_type, 'type'); nb := nb + 1; end if;
  if n_d1 <> c.date_debut then perform public.ent_journaliser('campagne_modifiee', p_auteur, p_libelle, p_id, null, c.date_debut::text, n_d1::text, 'debut'); nb := nb + 1; end if;
  if n_d2 <> c.date_cloture then perform public.ent_journaliser('campagne_modifiee', p_auteur, p_libelle, p_id, null, c.date_cloture::text, n_d2::text, 'cloture'); nb := nb + 1; end if;
  if n_pt <> c.population_type or n_pv is distinct from c.population_valeur then
    perform public.ent_journaliser('campagne_modifiee', p_auteur, p_libelle, p_id, null,
      c.population_type || coalesce(':' || c.population_valeur, ''), n_pt || coalesce(':' || n_pv, ''), 'population'); nb := nb + 1;
  end if;
  return jsonb_build_object('ok', true, 'modifications', nb, 'rouverte', rouverte);
end $$;

-- RG-ENT-22 : suppression définitive, seulement si AUCUN entretien n'est commencé ; confirmation recalculée
create or replace function public.ent_supprimer_campagne(p_id uuid, p_confirmation jsonb, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.campagnes_entretien; cnt jsonb; conf boolean := false;
begin
  if not public.ent_est_rh(p_auteur) then return jsonb_build_object('ok', false, 'code', 'ENT_RESERVE_RH'); end if;
  select * into c from public.campagnes_entretien where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  if c.statut = 'annulee' then return jsonb_build_object('ok', false, 'code', 'ENT_ANNULEE'); end if;
  cnt := public.ent_compter_campagne(p_id);
  if (cnt->>'commences')::integer > 0 or exists (
       select 1 from public.changements_evaluateur ch join public.entretiens e on e.id = ch.entretien_id where e.campagne_id = p_id) then
    return jsonb_build_object('ok', false, 'code', 'ENT_COMMENCE');
  end if;
  begin conf := coalesce(p_confirmation is not null and (p_confirmation->>'total')::integer = (cnt->>'total')::integer
                and (p_confirmation->>'commences')::integer = (cnt->>'commences')::integer
                and (p_confirmation->>'signes')::integer = (cnt->>'signes')::integer, false);
  exception when others then conf := false; end;
  if not conf then return jsonb_build_object('ok', false, 'code', 'ENT_CONFIRMATION'); end if;
  perform set_config('app.suppression_campagne', 'oui', true);
  delete from public.entretien_competences where entretien_id in (select id from public.entretiens where campagne_id = p_id);
  delete from public.entretien_objectifs where entretien_id in (select id from public.entretiens where campagne_id = p_id);
  delete from public.entretiens where campagne_id = p_id;
  delete from public.relances_evaluateurs where campagne_id = p_id;
  delete from public.campagnes_entretien where id = p_id;
  perform set_config('app.suppression_campagne', '', true);
  perform public.ent_journaliser('campagne_supprimee', p_auteur, p_libelle, p_id, null, c.nom, (cnt->>'total'));
  return jsonb_build_object('ok', true, 'entretiens', (cnt->>'total')::integer);
end $$;

-- RG-ENT-22 : annulation (irréversible). Signés intacts ; Brouillon, En cours, Soumis passent « Annulé » (lecture seule). Aucune notification.
create or replace function public.ent_annuler_campagne(p_id uuid, p_motif text, p_complement text, p_confirmation jsonb, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.campagnes_entretien; cnt jsonb; conf boolean := false; compl text := nullif(btrim(coalesce(p_complement, '')), ''); nb integer;
begin
  if not public.ent_est_rh(p_auteur) then return jsonb_build_object('ok', false, 'code', 'ENT_RESERVE_RH'); end if;
  select * into c from public.campagnes_entretien where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  if c.statut = 'annulee' then return jsonb_build_object('ok', false, 'code', 'ENT_ANNULEE'); end if;
  if c.statut <> 'lancee' then return jsonb_build_object('ok', false, 'code', 'ENT_NON_LANCEE'); end if;
  if p_motif is null or p_motif not in ('creee_par_erreur','changement_calendrier','reorganisation','autre') then
    return jsonb_build_object('ok', false, 'code', 'ENT_MOTIF');
  end if;
  if compl is not null and char_length(compl) > 200 then return jsonb_build_object('ok', false, 'code', 'ENT_COMPLEMENT_LONG'); end if;
  cnt := public.ent_compter_campagne(p_id);
  begin conf := coalesce(p_confirmation is not null and (p_confirmation->>'total')::integer = (cnt->>'total')::integer
                and (p_confirmation->>'commences')::integer = (cnt->>'commences')::integer
                and (p_confirmation->>'signes')::integer = (cnt->>'signes')::integer, false);
  exception when others then conf := false; end;
  if not conf then return jsonb_build_object('ok', false, 'code', 'ENT_CONFIRMATION'); end if;
  update public.campagnes_entretien set statut = 'annulee', annulee_le = now(), annulee_par = p_auteur,
         motif_annulation = p_motif, complement_annulation = compl where id = p_id;
  update public.entretiens set statut_avant_annulation = statut, statut = 'annule', modifie_le = now()
   where campagne_id = p_id and statut in ('brouillon','en_cours','soumis');
  get diagnostics nb = row_count;
  -- le journal garde le CODE du motif, jamais le complément en texte libre
  perform public.ent_journaliser('campagne_annulee', p_auteur, p_libelle, p_id, null, null, nb::text, p_motif);
  return jsonb_build_object('ok', true, 'annules', nb, 'signes', (cnt->>'signes')::integer);
end $$;

-- RG-ENT-23 : jeton de confirmation du lot, lié au récapitulatif (empreinte calculée par le serveur), valable 15 minutes, usage unique
create or replace function public.ent_preparer_lot(p_empreinte text, p_nb integer, p_auteur integer)
returns jsonb language plpgsql security definer set search_path = public as $$
declare j uuid;
begin
  if not public.ent_est_rh(p_auteur) then return jsonb_build_object('ok', false, 'code', 'ENT_RESERVE_RH'); end if;
  if p_nb is null or p_nb < 1 or p_nb > 50 then return jsonb_build_object('ok', false, 'code', 'ENT_LOT_TAILLE'); end if;
  if p_empreinte is null or char_length(p_empreinte) <> 64 then return jsonb_build_object('ok', false, 'code', 'ENT_LOT_JETON'); end if;
  delete from public.lots_potentiel where cree_le < now() - interval '2 days';
  insert into public.lots_potentiel (auteur_id, empreinte, nb_lignes, expire_le) values (p_auteur, p_empreinte, p_nb, now() + interval '15 minutes')
  returning jeton into j;
  return jsonb_build_object('ok', true, 'jeton', j);
end $$;

-- RG-ENT-23 : enregistrement du lot. Chaque ligne est jugée seule ; la trace ne contient JAMAIS la valeur (D-098, avis RGPD point 2).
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
      elsif typ in ('Freelance','Stage') then code := 'ENT_NON_EVALUABLE';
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

-- RG-ENT-24 : relance des évaluateurs en retard (une par évaluateur et par jour). Les nombres sont calculés ICI.
create or replace function public.ent_relancer_evaluateurs(p_campagne uuid, p_jour date, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.campagnes_entretien; r record; n_env integer := 0; n_deja integer := 0; ajoute integer;
begin
  if not public.ent_est_rh(p_auteur) then return jsonb_build_object('ok', false, 'code', 'ENT_RESERVE_RH'); end if;
  select * into c from public.campagnes_entretien where id = p_campagne for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  if c.statut <> 'lancee' then return jsonb_build_object('ok', false, 'code', 'ENT_RELANCE_IMPOSSIBLE'); end if;
  if c.date_cloture >= p_jour then return jsonb_build_object('ok', false, 'code', 'ENT_PAS_EN_RETARD'); end if;
  for r in select e.id_evaluateur as ev, count(*) as nb from public.entretiens e
            join public.collaborateurs m on m.id_collaborateur = e.id_evaluateur and public.est_actif(m.date_embauche, m.date_fin_contrat)
            where e.campagne_id = p_campagne and e.statut in ('brouillon','en_cours','soumis')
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

-- -----------------------------------------------------------------------------
-- 7. Droits : le serveur seul (clé de service), jamais public, anon ni authenticated
-- -----------------------------------------------------------------------------
revoke all on function public.ent_proteger_campagne() from public, anon, authenticated;
revoke all on function public.ent_controler_suppression() from public, anon, authenticated;
revoke all on function public.ent_lancer_campagne(uuid, jsonb, integer, text) from public, anon, authenticated;
revoke all on function public.ent_compter_campagne(uuid) from public, anon, authenticated;
revoke all on function public.ent_modifier_campagne(uuid, jsonb, date, integer, text) from public, anon, authenticated;
revoke all on function public.ent_supprimer_campagne(uuid, jsonb, integer, text) from public, anon, authenticated;
revoke all on function public.ent_annuler_campagne(uuid, text, text, jsonb, integer, text) from public, anon, authenticated;
revoke all on function public.ent_preparer_lot(text, integer, integer) from public, anon, authenticated;
revoke all on function public.ent_saisir_potentiel_lot(uuid, text, jsonb, integer, text) from public, anon, authenticated;
revoke all on function public.ent_relancer_evaluateurs(uuid, date, integer, text) from public, anon, authenticated;
grant execute on function public.ent_lancer_campagne(uuid, jsonb, integer, text) to service_role;
grant execute on function public.ent_compter_campagne(uuid) to service_role;
grant execute on function public.ent_modifier_campagne(uuid, jsonb, date, integer, text) to service_role;
grant execute on function public.ent_supprimer_campagne(uuid, jsonb, integer, text) to service_role;
grant execute on function public.ent_annuler_campagne(uuid, text, text, jsonb, integer, text) to service_role;
grant execute on function public.ent_preparer_lot(text, integer, integer) to service_role;
grant execute on function public.ent_saisir_potentiel_lot(uuid, text, jsonb, integer, text) to service_role;
grant execute on function public.ent_relancer_evaluateurs(uuid, date, integer, text) to service_role;
