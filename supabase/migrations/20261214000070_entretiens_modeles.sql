-- =============================================================================
-- Module C, E-01a : modèles de formulaire par famille de postes (RG-ENT-33 à 38, D-430)
-- Socle CDC intouchable ; bloc métier (compétences métier, objectifs types) copié FIGÉ dans chaque entretien au lancement.
-- Écritures par fonctions security definer (clé de service) ; RLS : lecture RH_ADMIN ; aucune écriture directe.
-- =============================================================================
create table if not exists public.modeles_formulaire (
  id            uuid primary key default gen_random_uuid(),
  nom           text not null check (char_length(btrim(nom)) between 1 and 100),
  famille       text not null check (famille in ('RH','IT','COMPTA','VENTES','LOG','MKT','JUR','DIR','ACHAT','GENERIQUE')),
  type_campagne text not null check (type_campagne in ('annuel','mi_annee','parcours')),
  actif         boolean not null default true,
  cree_par      integer,
  cree_le       timestamptz not null default now(),
  modifie_le    timestamptz not null default now()
);
create unique index if not exists modeles_formulaire_nom_unique on public.modeles_formulaire (lower(btrim(nom)), famille, type_campagne);

create table if not exists public.modele_competences (
  modele_id uuid not null references public.modeles_formulaire(id),
  rang      smallint not null check (rang between 1 and 8),
  libelle   text not null check (char_length(libelle) between 1 and 100),
  primary key (modele_id, rang)
);
create table if not exists public.modele_objectifs (
  modele_id  uuid not null references public.modeles_formulaire(id),
  rang       smallint not null check (rang between 1 and 12),
  intitule   text not null check (char_length(intitule) between 1 and 200),
  indicateur text check (char_length(indicateur) <= 200),
  primary key (modele_id, rang)
);
-- Quel modèle a servi à quelle campagne lancée (un modèle présent ici n'est plus modifiable, RG-ENT-34)
create table if not exists public.campagne_modeles (
  campagne_id uuid not null references public.campagnes_entretien(id),
  famille     text not null,
  modele_id   uuid not null references public.modeles_formulaire(id),
  primary key (campagne_id, famille)
);
-- Copie figée des objectifs types proposés à l'évaluateur d'un entretien (RG-ENT-35, 37)
create table if not exists public.entretien_objectifs_types (
  entretien_id uuid not null references public.entretiens(id),
  rang         smallint not null check (rang between 1 and 12),
  intitule     text not null check (char_length(intitule) between 1 and 200),
  indicateur   text check (char_length(indicateur) <= 200),
  primary key (entretien_id, rang)
);

alter table public.modeles_formulaire        enable row level security;
alter table public.modele_competences        enable row level security;
alter table public.modele_objectifs          enable row level security;
alter table public.campagne_modeles          enable row level security;
alter table public.entretien_objectifs_types enable row level security;
drop policy if exists modeles_lecture_rh on public.modeles_formulaire;
create policy modeles_lecture_rh on public.modeles_formulaire for select to authenticated using (public.est_rh_admin_actif());
drop policy if exists modele_competences_lecture_rh on public.modele_competences;
create policy modele_competences_lecture_rh on public.modele_competences for select to authenticated using (public.est_rh_admin_actif());
drop policy if exists modele_objectifs_lecture_rh on public.modele_objectifs;
create policy modele_objectifs_lecture_rh on public.modele_objectifs for select to authenticated using (public.est_rh_admin_actif());
drop policy if exists campagne_modeles_lecture_rh on public.campagne_modeles;
create policy campagne_modeles_lecture_rh on public.campagne_modeles for select to authenticated using (public.est_rh_admin_actif());
drop policy if exists objectifs_types_lecture_rh on public.entretien_objectifs_types;
create policy objectifs_types_lecture_rh on public.entretien_objectifs_types for select to authenticated using (public.est_rh_admin_actif());
drop policy if exists objectifs_types_lecture_evaluateur on public.entretien_objectifs_types;
create policy objectifs_types_lecture_evaluateur on public.entretien_objectifs_types for select to authenticated
  using (exists (select 1 from public.entretiens e where e.id = entretien_id and e.id_evaluateur = public.moi_actif()));
revoke all on public.modeles_formulaire, public.modele_competences, public.modele_objectifs, public.campagne_modeles, public.entretien_objectifs_types from anon;
revoke insert, update, delete on public.modeles_formulaire, public.modele_competences, public.modele_objectifs, public.campagne_modeles, public.entretien_objectifs_types from authenticated;

-- Journal : événements des modèles
alter table public.journal_entretiens drop constraint if exists journal_entretiens_evenement_check;
alter table public.journal_entretiens add constraint journal_entretiens_evenement_check check (evenement in (
  'campagne_creee','campagne_lancee','entretien_enregistre','soumis','vu','finalise','objectif_maj',
  'potentiel_saisi','evaluateur_recalcule','non_realise_depart','export_pdf','acces_refuse',
  'campagne_modifiee','campagne_supprimee','campagne_annulee','potentiel_lot','relance_evaluateurs',
  'modele_cree','modele_modifie','modele_duplique','modele_active','modele_desactive'));

-- Un modèle est « utilisé » dès qu'une campagne lancée l'a retenu
create or replace function public.ent_modele_utilise(p_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.campagne_modeles where modele_id = p_id)
$$;

-- RG-ENT-33, 34 : créer (p_id null) ou modifier un modèle ; p_v = { nom, famille, type_campagne, competences: [texte], objectifs: [{intitule, indicateur}] }
create or replace function public.ent_modele_enregistrer(p_id uuid, p_v jsonb, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare nid uuid := p_id; x jsonb; i integer := 0; v_nom text; fam text; typ text; m public.modeles_formulaire;
begin
  if not public.ent_est_rh(p_auteur) then return jsonb_build_object('ok', false, 'code', 'ENT_RESERVE_RH'); end if;
  v_nom := btrim(coalesce(p_v->>'nom', '')); fam := p_v->>'famille'; typ := p_v->>'type_campagne';
  if char_length(v_nom) not between 1 and 100 then return jsonb_build_object('ok', false, 'code', 'ENT_MODELE_NOM'); end if;
  if fam is null or fam not in ('RH','IT','COMPTA','VENTES','LOG','MKT','JUR','DIR','ACHAT','GENERIQUE') then return jsonb_build_object('ok', false, 'code', 'ENT_MODELE_FAMILLE'); end if;
  if typ is null or typ not in ('annuel','mi_annee','parcours') then return jsonb_build_object('ok', false, 'code', 'ENT_TYPE'); end if;
  if jsonb_typeof(coalesce(p_v->'competences', '[]'::jsonb)) <> 'array' or jsonb_array_length(coalesce(p_v->'competences', '[]'::jsonb)) > 8 then
    return jsonb_build_object('ok', false, 'code', 'ENT_MODELE_COMPETENCES'); end if;
  for x in select * from jsonb_array_elements(coalesce(p_v->'competences', '[]'::jsonb)) loop
    if jsonb_typeof(x) <> 'string' or char_length(btrim(x #>> '{}')) not between 1 and 100 then return jsonb_build_object('ok', false, 'code', 'ENT_MODELE_COMPETENCES'); end if;
  end loop;
  if jsonb_typeof(coalesce(p_v->'objectifs', '[]'::jsonb)) <> 'array' or jsonb_array_length(coalesce(p_v->'objectifs', '[]'::jsonb)) > 12 then
    return jsonb_build_object('ok', false, 'code', 'ENT_MODELE_OBJECTIFS'); end if;
  for x in select * from jsonb_array_elements(coalesce(p_v->'objectifs', '[]'::jsonb)) loop
    if jsonb_typeof(x) <> 'object' or char_length(btrim(coalesce(x->>'intitule', ''))) not between 1 and 200 or char_length(coalesce(x->>'indicateur', '')) > 200 then
      return jsonb_build_object('ok', false, 'code', 'ENT_MODELE_OBJECTIFS'); end if;
  end loop;
  if p_id is not null then
    select * into m from public.modeles_formulaire where id = p_id for update;
    if not found then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
    if public.ent_modele_utilise(p_id) then return jsonb_build_object('ok', false, 'code', 'ENT_MODELE_UTILISE'); end if;
  end if;
  begin
    if p_id is null then
      insert into public.modeles_formulaire (nom, famille, type_campagne, cree_par) values (v_nom, fam, typ, p_auteur) returning id into nid;
    else
      update public.modeles_formulaire m2 set nom = v_nom, famille = fam, type_campagne = typ, modifie_le = now() where m2.id = p_id;
    end if;
  exception when unique_violation then
    return jsonb_build_object('ok', false, 'code', 'ENT_MODELE_NOM_PRIS');
  end;
  delete from public.modele_competences where modele_id = nid;
  delete from public.modele_objectifs where modele_id = nid;
  i := 0;
  for x in select * from jsonb_array_elements(coalesce(p_v->'competences', '[]'::jsonb)) loop
    i := i + 1; insert into public.modele_competences (modele_id, rang, libelle) values (nid, i, btrim(x #>> '{}'));
  end loop;
  i := 0;
  for x in select * from jsonb_array_elements(coalesce(p_v->'objectifs', '[]'::jsonb)) loop
    i := i + 1; insert into public.modele_objectifs (modele_id, rang, intitule, indicateur)
    values (nid, i, btrim(x->>'intitule'), nullif(btrim(coalesce(x->>'indicateur', '')), ''));
  end loop;
  perform public.ent_journaliser(case when p_id is null then 'modele_cree' else 'modele_modifie' end, p_auteur, p_libelle, null, null, null, v_nom, 'modele ' || nid::text);
  return jsonb_build_object('ok', true, 'id', nid);
end $$;

-- Dupliquer : copie INACTIVE nommée « Nom (copie) » (RG-ENT-34)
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
  insert into public.modele_objectifs (modele_id, rang, intitule, indicateur) select nid, rang, intitule, indicateur from public.modele_objectifs where modele_id = p_id;
  perform public.ent_journaliser('modele_duplique', p_auteur, p_libelle, null, null, left(m.nom, 60), left(n, 60), 'modele ' || nid::text);
  return jsonb_build_object('ok', true, 'id', nid);
end $$;

-- Activer ou désactiver (autorisé même si le modèle est utilisé : le contenu ne change pas)
create or replace function public.ent_modele_basculer(p_id uuid, p_actif boolean, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare m public.modeles_formulaire;
begin
  if not public.ent_est_rh(p_auteur) then return jsonb_build_object('ok', false, 'code', 'ENT_RESERVE_RH'); end if;
  select * into m from public.modeles_formulaire where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  if m.actif <> p_actif then
    update public.modeles_formulaire set actif = p_actif, modifie_le = now() where id = p_id;
    perform public.ent_journaliser(case when p_actif then 'modele_active' else 'modele_desactive' end, p_auteur, p_libelle, null, null, null, left(m.nom, 60), 'modele ' || p_id::text);
  end if;
  return jsonb_build_object('ok', true);
end $$;

-- RG-ENT-35 : lancer une campagne annuelle avec attribution des modèles. p_modeles = { famille: id du modèle } calculé par le serveur.
-- Pour un autre type de campagne, rien ne change (lancement existant).
create or replace function public.ent_lancer_avec_modeles(p_id uuid, p_evaluateurs jsonb, p_modeles jsonb, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.campagnes_entretien; p record; fam text; mid uuid; r jsonb; e record; mc record; gen uuid;
begin
  if not public.ent_est_rh(p_auteur) then return jsonb_build_object('ok', false, 'code', 'ENT_RESERVE_RH'); end if;
  select * into c from public.campagnes_entretien where id = p_id;
  if not found then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  if c.type_campagne <> 'annuel' or c.statut = 'lancee' then return public.ent_lancer_campagne(p_id, p_evaluateurs, p_auteur, p_libelle); end if;
  gen := nullif(p_modeles->>'GENERIQUE', '')::uuid;
  for p in select distinct code_service from public.collaborateurs
            where public.est_actif(date_embauche, date_fin_contrat) and type_contrat not in ('Freelance','Stage')
              and (c.population_type = 'tous' or (c.population_type = 'service' and code_service = c.population_valeur)
                   or (c.population_type = 'contrat' and type_contrat = c.population_valeur)) loop
    fam := case when p.code_service in ('RH','IT','COMPTA','VENTES','LOG','MKT','JUR','DIR','ACHAT') then p.code_service else 'GENERIQUE' end;
    mid := coalesce(nullif(p_modeles->>fam, '')::uuid, gen);
    if mid is null or not exists (select 1 from public.modeles_formulaire where id = mid and actif and type_campagne = 'annuel') then
      return jsonb_build_object('ok', false, 'code', 'ENT_MODELE_MANQUANT', 'valeur', fam);
    end if;
  end loop;
  r := public.ent_lancer_campagne(p_id, p_evaluateurs, p_auteur, p_libelle);
  if (r->>'ok') is distinct from 'true' then return r; end if;
  for e in select en.id as eid, co.code_service from public.entretiens en join public.collaborateurs co on co.id_collaborateur = en.id_evalue where en.campagne_id = p_id loop
    fam := case when e.code_service in ('RH','IT','COMPTA','VENTES','LOG','MKT','JUR','DIR','ACHAT') then e.code_service else 'GENERIQUE' end;
    mid := nullif(p_modeles->>fam, '')::uuid;
    if mid is null then fam := 'GENERIQUE'; mid := gen; end if;
    insert into public.campagne_modeles (campagne_id, famille, modele_id) values (p_id, fam, mid) on conflict do nothing;
    insert into public.entretien_objectifs_types (entretien_id, rang, intitule, indicateur)
      select e.eid, rang, intitule, indicateur from public.modele_objectifs where modele_id = mid;
    for mc in select libelle from public.modele_competences where modele_id = mid order by rang loop
      exit when (select count(*) from public.entretien_competences where entretien_id = e.eid) >= 20;
      if not exists (select 1 from public.entretien_competences where entretien_id = e.eid and lower(competence) = lower(mc.libelle)) then
        insert into public.entretien_competences (entretien_id, rang, competence)
        values (e.eid, (select coalesce(max(rang), 0) + 1 from public.entretien_competences where entretien_id = e.eid), left(mc.libelle, 100));
      end if;
    end loop;
  end loop;
  return r;
end $$;

-- La suppression d'une campagne (jamais commencée) retire aussi ses copies de modèle (reprise de la fonction de 20261124000001)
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
  delete from public.entretien_objectifs_types where entretien_id in (select id from public.entretiens where campagne_id = p_id);
  delete from public.campagne_modeles where campagne_id = p_id;
  delete from public.entretien_competences where entretien_id in (select id from public.entretiens where campagne_id = p_id);
  delete from public.entretien_objectifs where entretien_id in (select id from public.entretiens where campagne_id = p_id);
  delete from public.entretiens where campagne_id = p_id;
  delete from public.relances_evaluateurs where campagne_id = p_id;
  delete from public.campagnes_entretien where id = p_id;
  perform set_config('app.suppression_campagne', '', true);
  perform public.ent_journaliser('campagne_supprimee', p_auteur, p_libelle, p_id, null, c.nom, (cnt->>'total'));
  return jsonb_build_object('ok', true, 'entretiens', (cnt->>'total')::integer);
end $$;

revoke all on function public.ent_modele_utilise(uuid) from public, anon, authenticated;
revoke all on function public.ent_modele_enregistrer(uuid, jsonb, integer, text) from public, anon, authenticated;
revoke all on function public.ent_modele_dupliquer(uuid, integer, text) from public, anon, authenticated;
revoke all on function public.ent_modele_basculer(uuid, boolean, integer, text) from public, anon, authenticated;
revoke all on function public.ent_lancer_avec_modeles(uuid, jsonb, jsonb, integer, text) from public, anon, authenticated;
grant execute on function public.ent_modele_utilise(uuid) to service_role;
grant execute on function public.ent_modele_enregistrer(uuid, jsonb, integer, text) to service_role;
grant execute on function public.ent_modele_dupliquer(uuid, integer, text) to service_role;
grant execute on function public.ent_modele_basculer(uuid, boolean, integer, text) to service_role;
grant execute on function public.ent_lancer_avec_modeles(uuid, jsonb, jsonb, integer, text) to service_role;

-- Modèles de départ (une famille par service + Générique), type annuel. Propositions rh-metier à relire par l'équipe.
do $$
declare d record; mid uuid;
begin
  for d in select * from (values
    ('RH', 'Modèle RH', array['Connaissance du droit social','Conduite d''entretiens de recrutement','Confidentialité des données RH'],
      array['Taux de postes pourvus|Postes pourvus / postes ouverts sur l''année','Délai moyen de recrutement|Jours entre l''ouverture et l''acceptation de l''offre','Taux de période d''essai validée|Embauches confirmées / embauches de la période']),
    ('IT', 'Modèle IT', array['Maîtrise technique','Résolution d''incidents','Documentation'],
      array['Tickets résolus dans les délais|Tickets résolus dans le délai convenu / tickets reçus','Disponibilité des applications|Pourcentage de temps de disponibilité mesuré','Projets livrés à la date prévue|Projets livrés à la date / projets prévus']),
    ('COMPTA', 'Modèle Comptabilité', array['Rigueur comptable','Maîtrise des outils de comptabilité','Respect des échéances légales'],
      array['Délai de clôture mensuelle|Jours ouvrés entre la fin du mois et la clôture','Taux d''erreurs de saisie|Écritures corrigées / écritures saisies','Délai de paiement fournisseurs|Délai moyen en jours entre facture et paiement']),
    ('VENTES', 'Modèle Ventes', array['Négociation commerciale','Connaissance des produits','Suivi de la relation client'],
      array['Chiffre d''affaires réalisé|Chiffre d''affaires réalisé / objectif du vendeur','Nouveaux clients|Nombre de nouveaux clients signés','Taux de transformation|Affaires gagnées / propositions remises']),
    ('LOG', 'Modèle Logistique', array['Sécurité au travail','Organisation des flux','Maîtrise des outils de gestion de stock'],
      array['Livraisons à l''heure|Livraisons à l''heure / livraisons totales','Erreurs de préparation|Commandes avec erreur / commandes préparées','Situations dangereuses remontées et traitées|Remontées traitées dans le délai / remontées reçues']),
    ('MKT', 'Modèle Marketing', array['Créativité','Analyse des performances','Gestion de projet'],
      array['Leads qualifiés générés|Nombre de leads acceptés par les ventes','Taux de conversion des campagnes|Conversions / contacts touchés','Respect du budget marketing|Dépenses réelles / budget alloué']),
    ('JUR', 'Modèle Juridique', array['Connaissance juridique','Rédaction des contrats','Conseil aux équipes'],
      array['Délai de réponse aux demandes|Délai moyen en jours ouvrés','Contrats revus dans les délais|Contrats revus dans le délai / contrats reçus','Dossiers de litige clôturés|Dossiers clôturés / dossiers ouverts']),
    ('ACHAT', 'Modèle Achats', array['Négociation fournisseurs','Analyse des coûts','Connaissance du marché'],
      array['Économies réalisées|Économies mesurées / montant des achats','Respect des délais de commande|Commandes passées dans le délai / commandes demandées','Fournisseurs évalués|Fournisseurs évalués / fournisseurs actifs']),
    ('DIR', 'Modèle Direction', array['Vision stratégique','Pilotage d''équipe','Décision et arbitrage'],
      array['Atteinte du budget de la direction|Résultat réalisé / budget','Projets stratégiques livrés|Projets livrés à la date / projets prévus','Rétention des talents clés|Talents clés encore présents / talents clés au début de l''année']),
    ('GENERIQUE', 'Modèle Générique', array['Qualité du travail','Autonomie','Esprit d''équipe'],
      array['Qualité du travail livré|Retours positifs des clients internes ou externes','Respect des délais|Tâches livrées dans le délai / tâches confiées','Contribution à la vie d''équipe|Participation aux projets et aux rituels d''équipe'])
  ) as t(famille, nom, comps, objs) loop
    insert into public.modeles_formulaire (nom, famille, type_campagne) values (d.nom, d.famille, 'annuel')
      on conflict (lower(btrim(nom)), famille, type_campagne) do nothing returning id into mid;
    if mid is not null then
      insert into public.modele_competences (modele_id, rang, libelle) select mid, (u.o)::smallint, u.t from unnest(d.comps) with ordinality as u(t, o);
      insert into public.modele_objectifs (modele_id, rang, intitule, indicateur)
        select mid, (u.o)::smallint, split_part(u.t, '|', 1), split_part(u.t, '|', 2) from unnest(d.objs) with ordinality as u(t, o);
    end if;
    mid := null;
  end loop;
end $$;
