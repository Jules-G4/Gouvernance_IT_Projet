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
