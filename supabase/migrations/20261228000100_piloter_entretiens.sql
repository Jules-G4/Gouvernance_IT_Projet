-- Lot « Piloter les entretiens en cours » (D-672, RG-ENT-89 à 91) : réaffecter l'évaluateur (RH seule), reprendre la main (évaluateur,
-- seulement avant « Vu et pris connaissance »), rappel de signature (un par entretien et par jour).
-- Écritures sensibles = une fonction SQL (statut ou évaluateur + trace en une opération), réservée à service_role.
-- Le journal général ne reçoit JAMAIS le commentaire (matrice 11.14, PIL-05) : il reste dans les tables dédiées ci-dessous.

create table if not exists public.entretien_reaffectations (
  id            bigint generated always as identity primary key,
  entretien_id  uuid not null references public.entretiens(id),
  ancien_id     integer not null,
  nouveau_id    integer not null,
  motif         text not null check (motif in ('manager_parti','manager_absent','reorganisation','erreur_affectation')),
  commentaire   text check (commentaire is null or char_length(commentaire) <= 200),
  auteur_id     integer not null,
  auteur_libelle text not null,
  cree_le       timestamptz not null default now(),
  check (motif <> 'erreur_affectation' or (commentaire is not null and char_length(btrim(commentaire)) >= 1))
);
create index if not exists entretien_reaffectations_entretien on public.entretien_reaffectations (entretien_id, cree_le desc);

-- Signaux destinés à la personne évaluée : message de réouverture (RG-ENT-90) et rappel de signature (RG-ENT-91). Texte fixe côté application.
create table if not exists public.entretien_signaux (
  id            bigint generated always as identity primary key,
  entretien_id  uuid not null references public.entretiens(id),
  type          text not null check (type in ('reprise','rappel_signature')),
  jour          date not null default ((now() at time zone 'Europe/Paris')::date),
  motif         text check (motif is null or motif in ('erreur_saisie','information_manquante','demande_evalue')),
  commentaire   text check (commentaire is null or char_length(commentaire) <= 200),
  auteur_id     integer not null,
  cree_le       timestamptz not null default now()
);
create unique index if not exists entretien_signaux_rappel_jour on public.entretien_signaux (entretien_id, jour) where type = 'rappel_signature';
create index if not exists entretien_signaux_entretien on public.entretien_signaux (entretien_id, type, cree_le desc);

alter table public.entretien_reaffectations enable row level security;
alter table public.entretien_signaux enable row level security;
revoke all on public.entretien_reaffectations from anon, authenticated;
revoke all on public.entretien_signaux from anon, authenticated;

-- Journal : nouveaux événements
do $$
declare def text;
begin
  select pg_get_constraintdef(oid) into def from pg_constraint where conname = 'journal_entretiens_evenement_check' and conrelid = 'public.journal_entretiens'::regclass;
  if def is not null and def not like '%entretien_reaffecte%' then
    execute 'alter table public.journal_entretiens drop constraint journal_entretiens_evenement_check';
    execute 'alter table public.journal_entretiens add constraint journal_entretiens_evenement_check ' ||
      replace(def, '''acces_refuse''', '''acces_refuse'', ''entretien_reaffecte'', ''entretien_repris'', ''entretien_rappele''');
  end if;
end $$;

-- Garde-fou des transitions (reprise de la migration 20261124000001) : ajoute le seul retour en arrière permis, Soumis sans « Vu » vers En cours.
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
    or (old.statut = 'soumis' and new.statut in ('signe','non_realise_depart'))
    -- RG-ENT-90 : retour à « En cours » seulement par ent_reprendre_main, et seulement sans « Vu » (CDC §8.3)
    or (old.statut = 'soumis' and new.statut = 'en_cours' and old.vu_le is null and coalesce(current_setting('app.reprise_main', true), '') = 'oui')) then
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

-- RG-ENT-89 : réaffecter l'évaluateur. `p_attendu` = l'évaluateur que la RH a vu à l'écran (concurrence : le second appel échoue).
create or replace function public.ent_reaffecter(p_id uuid, p_nouveau integer, p_motif text, p_commentaire text, p_attendu integer, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens; com text := nullif(btrim(coalesce(p_commentaire, '')), '');
begin
  if not public.ent_est_rh(p_auteur) then return jsonb_build_object('ok', false, 'code', 'ENT_RESERVE_RH'); end if;
  select * into e from public.entretiens where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  if e.statut not in ('brouillon','en_cours','soumis') then return jsonb_build_object('ok', false, 'code', 'ENT_REAFFECTATION_STATUT'); end if;
  if e.id_evaluateur is distinct from p_attendu then return jsonb_build_object('ok', false, 'code', 'ENT_EVALUATEUR_CHANGE'); end if;
  if p_motif is null or p_motif not in ('manager_parti','manager_absent','reorganisation','erreur_affectation') then
    return jsonb_build_object('ok', false, 'code', 'ENT_MOTIF_INVALIDE');
  end if;
  if com is not null and char_length(com) > 200 then return jsonb_build_object('ok', false, 'code', 'ENT_COMMENTAIRE_BORNES'); end if;
  if p_motif = 'erreur_affectation' and com is null then return jsonb_build_object('ok', false, 'code', 'ENT_COMMENTAIRE_BORNES'); end if;
  if p_nouveau is null or p_nouveau = e.id_evalue then return jsonb_build_object('ok', false, 'code', 'ENT_EVALUATEUR_INVALIDE'); end if;   -- RG-ENT-26 : jamais la personne évaluée
  if p_nouveau = e.id_evaluateur then return jsonb_build_object('ok', false, 'code', 'ENT_EVALUATEUR_INVALIDE'); end if;
  if not exists (select 1 from public.collaborateurs c where c.id_collaborateur = p_nouveau and c.profil_acces in ('MANAGER','RH_ADMIN')
                 and public.est_actif(c.date_embauche, c.date_fin_contrat)) then
    return jsonb_build_object('ok', false, 'code', 'ENT_EVALUATEUR_INVALIDE');
  end if;
  update public.entretiens set id_evaluateur = p_nouveau, modifie_le = now() where id = p_id;
  insert into public.entretien_reaffectations (entretien_id, ancien_id, nouveau_id, motif, commentaire, auteur_id, auteur_libelle)
  values (p_id, e.id_evaluateur, p_nouveau, p_motif, com, p_auteur, p_libelle);
  -- journal général : jamais le commentaire
  perform public.ent_journaliser('entretien_reaffecte', p_auteur, p_libelle, e.campagne_id, p_id, null, null, 'évaluateur ' || e.id_evaluateur || ' vers ' || p_nouveau || ' ; ' || p_motif);
  return jsonb_build_object('ok', true);
end $$;

-- RG-ENT-90 : reprendre la main. Seulement par l'évaluateur, seulement Soumis SANS « Vu » (CDC §8.3 : la validation de la personne n'est jamais effacée).
create or replace function public.ent_reprendre_main(p_id uuid, p_motif text, p_commentaire text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens; com text := nullif(btrim(coalesce(p_commentaire, '')), '');
begin
  select * into e from public.entretiens where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  if p_auteur <> e.id_evaluateur then return jsonb_build_object('ok', false, 'code', 'ENT_PAS_EVALUATEUR'); end if;
  if e.statut <> 'soumis' then return jsonb_build_object('ok', false, 'code', 'ENT_TRANSITION'); end if;
  if e.vu_le is not null then return jsonb_build_object('ok', false, 'code', 'ENT_DEJA_VU'); end if;
  if p_motif is null or p_motif not in ('erreur_saisie','information_manquante','demande_evalue') then
    return jsonb_build_object('ok', false, 'code', 'ENT_MOTIF_INVALIDE');
  end if;
  if com is not null and char_length(com) > 200 then return jsonb_build_object('ok', false, 'code', 'ENT_COMMENTAIRE_BORNES'); end if;
  perform set_config('app.reprise_main', 'oui', true);
  update public.entretiens set statut = 'en_cours', soumis_le = null, modifie_le = now() where id = p_id;
  perform set_config('app.reprise_main', '', true);
  insert into public.entretien_signaux (entretien_id, type, motif, commentaire, auteur_id) values (p_id, 'reprise', p_motif, com, p_auteur);
  perform public.ent_journaliser('entretien_repris', p_auteur, p_libelle, e.campagne_id, p_id, 'soumis', 'en_cours', p_motif);
  return jsonb_build_object('ok', true);
end $$;

-- RG-ENT-91 : rappel de signature. Un par entretien et par jour (index unique) ; seulement Soumis sans « Vu ».
create or replace function public.ent_rappeler(p_id uuid, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens;
begin
  select * into e from public.entretiens where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  if p_auteur <> e.id_evaluateur then return jsonb_build_object('ok', false, 'code', 'ENT_PAS_EVALUATEUR'); end if;
  if e.statut <> 'soumis' or e.vu_le is not null then return jsonb_build_object('ok', false, 'code', 'ENT_TRANSITION'); end if;
  if not exists (select 1 from public.collaborateurs c where c.id_collaborateur = e.id_evalue and public.est_actif(c.date_embauche, c.date_fin_contrat)) then
    return jsonb_build_object('ok', false, 'code', 'ENT_TRANSITION');
  end if;
  if exists (select 1 from public.entretien_signaux where entretien_id = p_id and type = 'rappel_signature' and jour = (now() at time zone 'Europe/Paris')::date) then
    return jsonb_build_object('ok', false, 'code', 'ENT_DEJA_RAPPELE');
  end if;
  insert into public.entretien_signaux (entretien_id, type, auteur_id) values (p_id, 'rappel_signature', p_auteur);
  perform public.ent_journaliser('entretien_rappele', p_auteur, p_libelle, e.campagne_id, p_id, null, null, null);
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.ent_reaffecter(uuid, integer, text, text, integer, integer, text) from public, anon, authenticated;
revoke all on function public.ent_reprendre_main(uuid, text, text, integer, text) from public, anon, authenticated;
revoke all on function public.ent_rappeler(uuid, integer, text) from public, anon, authenticated;
grant execute on function public.ent_reaffecter(uuid, integer, text, text, integer, integer, text) to service_role;
grant execute on function public.ent_reprendre_main(uuid, text, text, integer, text) to service_role;
grant execute on function public.ent_rappeler(uuid, integer, text) to service_role;


-- RG-ENT-93 : enregistrement automatique. Reprise de ent_enregistrer (20261123000001) où le journal est sauté quand `app.sans_trace` vaut « oui ».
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
  -- RG-ENT-93 : l'enregistrement automatique ne laisse aucune trace par passage
  if coalesce(current_setting('app.sans_trace', true), '') <> 'oui' then
  perform public.ent_journaliser('entretien_enregistre', p_auteur, p_libelle, e.campagne_id, p_id, null, null, role);
  end if;
  return jsonb_build_object('ok', true, 'statut', (select statut from public.entretiens where id = p_id));
end $$;

-- Enregistrement automatique : seulement En cours (aucun changement de statut), version la plus récente gagne (`p_attendu` = date de dernière modification
-- vue par le navigateur, en texte pour garder les microsecondes), mêmes contrôles de rôle et de contenu que l'enregistrement manuel, aucune trace par passage.
create or replace function public.ent_enregistrer_auto(p_id uuid, p_auteur integer, p_libelle text, p_v jsonb, p_attendu text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens; r jsonb;
begin
  select * into e from public.entretiens where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  if p_auteur not in (e.id_evaluateur, e.id_evalue) then return jsonb_build_object('ok', false, 'code', 'ENT_INTERDIT'); end if;
  if e.statut <> 'en_cours' then return jsonb_build_object('ok', false, 'code', 'ENT_AUTO_STATUT'); end if;
  if p_attendu is null or e.modifie_le is distinct from p_attendu::timestamptz then return jsonb_build_object('ok', false, 'code', 'ENT_MODIFIE_AILLEURS'); end if;
  perform set_config('app.sans_trace', 'oui', true);
  r := public.ent_enregistrer(p_id, p_auteur, p_libelle, p_v);
  perform set_config('app.sans_trace', '', true);
  if (r->>'ok')::boolean then
    select modifie_le into e.modifie_le from public.entretiens where id = p_id;
    r := r || jsonb_build_object('modifie_le', e.modifie_le);
  end if;
  return r;
end $$;
revoke all on function public.ent_enregistrer_auto(uuid, integer, text, jsonb, text) from public, anon, authenticated;
grant execute on function public.ent_enregistrer_auto(uuid, integer, text, jsonb, text) to service_role;
