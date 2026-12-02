-- D-200 : modèles de grille d'entretien (questions préenregistrées, un champ de réponse par question), partagés par le service RH.
-- Un modèle peut être lié à UN type de contrat (alternance, CDI…) : la grille de l'entretien le propose alors d'office ; sinon le modèle favori.
-- Aucun score (RG-REC-27). RLS activée, aucun accès direct : fonctions SQL appelées par le serveur après contrôle du rôle RH.
create table public.modeles_grille (
  id            uuid primary key default gen_random_uuid(),
  nom           text not null check (char_length(nom) between 1 and 80),
  type_contrat  text check (type_contrat is null or type_contrat in ('CDI','CDD','Alternance','Stage','Freelance')),
  questions     jsonb not null default '[]'::jsonb check (jsonb_typeof(questions) = 'array' and jsonb_array_length(questions) <= 8),
  favori        boolean not null default false,
  modifie_le    timestamptz not null default now(),
  modifie_par   integer
);
alter table public.modeles_grille enable row level security;
create unique index modeles_grille_nom_uq on public.modeles_grille (lower(nom));
create unique index modeles_grille_favori_uq on public.modeles_grille ((true)) where favori;
create unique index modeles_grille_contrat_uq on public.modeles_grille (type_contrat) where type_contrat is not null;

insert into public.modeles_grille (nom, type_contrat, questions, favori) values
 ('Entretien général', null, '["Parlez-moi de votre parcours en quelques minutes.","Qu''est-ce qui vous attire dans ce poste ?","Quelle réalisation professionnelle vous rend le plus fier(e) ?","Comment travaillez-vous en équipe ?","Quelles sont vos disponibilités et vos attentes ?"]'::jsonb, true),
 ('Grille CDI', 'CDI', '["Pourquoi souhaitez-vous rejoindre l''entreprise sur un poste durable ?","Décrivez une mission proche de ce poste que vous avez menée.","Comment organisez-vous vos priorités sur plusieurs dossiers ?","Où vous voyez-vous évoluer dans deux à trois ans ?","Quelles sont vos attentes (préavis, rémunération, conditions) ?"]'::jsonb, false),
 ('Grille CDD', 'CDD', '["Quelle mission temporaire avez-vous déjà menée ?","Quelle est votre disponibilité pour démarrer ?","Comment vous adaptez-vous vite à une nouvelle équipe ?","Qu''attendez-vous de cette mission ?"]'::jsonb, false),
 ('Grille alternance', 'Alternance', '["Quelle formation préparez-vous et quel rythme d''alternance ?","Pourquoi avoir choisi l''alternance ?","Quelles missions aimeriez-vous découvrir pendant l''année ?","Comment organisez-vous le travail entre l''école et l''entreprise ?","Quels sont vos projets après le diplôme ?"]'::jsonb, false),
 ('Grille stage', 'Stage', '["Quel est l''objectif de votre stage et sa durée ?","Quels cours ou projets sont liés à ce poste ?","Quelles missions aimeriez-vous mener ?","Quelles sont vos dates et vos contraintes ?"]'::jsonb, false);

create or replace function public.rec_enregistrer_modele(p_id uuid, p_nom text, p_type_contrat text, p_questions jsonb, p_favori boolean, p_auteur integer)
returns jsonb language plpgsql security definer set search_path = public as $$
declare x jsonb; nouveau uuid;
begin
  if char_length(coalesce(trim(p_nom),'')) not between 1 and 80 then return jsonb_build_object('ok', false, 'code', 'REC_MODELE_VALEUR'); end if;
  if p_type_contrat is not null and p_type_contrat not in ('CDI','CDD','Alternance','Stage','Freelance') then return jsonb_build_object('ok', false, 'code', 'REC_MODELE_VALEUR'); end if;
  if p_questions is null or jsonb_typeof(p_questions) <> 'array' or jsonb_array_length(p_questions) not between 1 and 8 then return jsonb_build_object('ok', false, 'code', 'REC_MODELE_VALEUR'); end if;
  for x in select * from jsonb_array_elements(p_questions) loop
    if jsonb_typeof(x) <> 'string' or char_length(trim(x #>> '{}')) not between 1 and 100 then return jsonb_build_object('ok', false, 'code', 'REC_MODELE_VALEUR'); end if;
  end loop;
  if p_id is not null and not exists (select 1 from public.modeles_grille where id = p_id) then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if exists (select 1 from public.modeles_grille where lower(nom) = lower(trim(p_nom)) and id is distinct from p_id) then return jsonb_build_object('ok', false, 'code', 'REC_MODELE_NOM'); end if;
  if p_type_contrat is not null and exists (select 1 from public.modeles_grille where type_contrat = p_type_contrat and id is distinct from p_id) then return jsonb_build_object('ok', false, 'code', 'REC_MODELE_CONTRAT'); end if;
  if coalesce(p_favori, false) then update public.modeles_grille set favori = false where favori and id is distinct from p_id; end if;
  if p_id is null then
    insert into public.modeles_grille (nom, type_contrat, questions, favori, modifie_par) values (trim(p_nom), p_type_contrat, p_questions, coalesce(p_favori, false), p_auteur) returning id into nouveau;
  else
    -- le favori ne se retire pas en le décochant : on choisit un autre favori
    update public.modeles_grille set nom = trim(p_nom), type_contrat = p_type_contrat, questions = p_questions, favori = (favori or coalesce(p_favori, false)), modifie_le = now(), modifie_par = p_auteur where id = p_id;
    nouveau := p_id;
  end if;
  return jsonb_build_object('ok', true, 'id', nouveau);
end $$;
revoke all on function public.rec_enregistrer_modele(uuid, text, text, jsonb, boolean, integer) from public, anon, authenticated;
grant execute on function public.rec_enregistrer_modele(uuid, text, text, jsonb, boolean, integer) to service_role;

create or replace function public.rec_supprimer_modele(p_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare m public.modeles_grille;
begin
  select * into m from public.modeles_grille where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if m.favori then return jsonb_build_object('ok', false, 'code', 'REC_MODELE_FAVORI'); end if;
  delete from public.modeles_grille where id = p_id;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_supprimer_modele(uuid) from public, anon, authenticated;
grant execute on function public.rec_supprimer_modele(uuid) to service_role;

-- Grille d'entretien : un critère est une « question » (réponse libre, appréciation facultative) ou une « compétence » (appréciation obligatoire pour terminer).
-- Les grilles déjà enregistrées (sans type) gardent l'ancienne règle : appréciation obligatoire.
create or replace function public.rec_enregistrer_grille(p_entretien uuid, p_criteres jsonb, p_questions text, p_synthese text, p_terminer boolean, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens_recrutement; c public.candidatures; g public.grilles_entretien; x jsonb;
begin
  select * into e from public.entretiens_recrutement where id = p_entretien for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  select * into c from public.candidatures where id = e.candidature_id;
  if c.colonne in ('Intégré','Refusé') then return jsonb_build_object('ok', false, 'code', 'REC_CARTE_FERMEE'); end if;
  if e.statut = 'annule' then return jsonb_build_object('ok', false, 'code', 'REC_TRANSITION_ENTRETIEN'); end if;
  select * into g from public.grilles_entretien where entretien_id = p_entretien;
  if found and g.terminee_le is not null then return jsonb_build_object('ok', false, 'code', 'REC_GRILLE_TERMINEE'); end if;
  if p_criteres is null or jsonb_typeof(p_criteres) <> 'array' or jsonb_array_length(p_criteres) > 12 then return jsonb_build_object('ok', false, 'code', 'REC_GRILLE_VALEUR'); end if;
  for x in select * from jsonb_array_elements(p_criteres) loop
    if jsonb_typeof(x) <> 'object' or char_length(coalesce(x->>'libelle','')) not between 1 and 100
       or char_length(coalesce(x->>'note','')) > 1000
       or coalesce(x->>'type','') not in ('', 'question', 'competence')
       or coalesce(x->>'appreciation','') not in ('', 'a_approfondir', 'satisfaisant', 'tres_satisfaisant') then
      return jsonb_build_object('ok', false, 'code', 'REC_GRILLE_VALEUR');
    end if;
  end loop;
  if char_length(coalesce(p_questions,'')) > 2000 or char_length(coalesce(p_synthese,'')) > 2000 then return jsonb_build_object('ok', false, 'code', 'REC_GRILLE_VALEUR'); end if;
  if p_terminer then
    if jsonb_array_length(p_criteres) = 0
       or exists (select 1 from jsonb_array_elements(p_criteres) y where coalesce(y->>'type','') <> 'question' and coalesce(y->>'appreciation','') = '') then
      return jsonb_build_object('ok', false, 'code', 'REC_GRILLE_INCOMPLETE');
    end if;
    if e.debut > now() then return jsonb_build_object('ok', false, 'code', 'REC_PAS_COMMENCE'); end if;
  end if;
  insert into public.grilles_entretien (entretien_id, criteres, questions, synthese, modifie_par, terminee_le, terminee_par)
  values (p_entretien, p_criteres, nullif(p_questions,''), nullif(p_synthese,''), p_auteur, case when p_terminer then now() end, case when p_terminer then p_auteur end)
  on conflict (entretien_id) do update set criteres = excluded.criteres, questions = excluded.questions, synthese = excluded.synthese,
    modifie_le = now(), modifie_par = p_auteur, terminee_le = excluded.terminee_le, terminee_par = excluded.terminee_par;
  perform public.rec_journaliser(case when p_terminer then 'grille_terminee' else 'grille_enregistree' end, p_auteur, p_libelle, c.offre_id, c.id);
  if p_terminer and e.statut = 'planifie' then
    update public.entretiens_recrutement set statut = 'realise' where id = p_entretien;
    perform public.rec_journaliser('entretien_realise', p_auteur, p_libelle, c.offre_id, c.id, 'planifie', 'realise', 'grille terminée');
  end if;
  return jsonb_build_object('ok', true, 'terminee', p_terminer);
end $$;
revoke all on function public.rec_enregistrer_grille(uuid, jsonb, text, text, boolean, integer, text) from public, anon, authenticated;
grant execute on function public.rec_enregistrer_grille(uuid, jsonb, text, text, boolean, integer, text) to service_role;
