-- D-204 : questions personnalisées par offre (jusqu'à 5, réponse à choisir ou à rédiger, obligatoires ou non) et réponses des candidats.
-- Les réponses sont des données du candidat : elles suivent la candidature (suppression en cascade, effacement partiel d'un candidat intégré, purge à 2 ans).
-- Elles ne servent jamais au calcul de correspondance (RG-REC-27). RLS activée, aucun accès direct : fonctions SQL appelées par le serveur.
create table if not exists public.offre_questions (
  id           uuid primary key default gen_random_uuid(),
  offre_id     uuid not null references public.offres_emploi(id) on delete cascade,
  rang         smallint not null check (rang between 1 and 5),
  libelle      text not null check (char_length(libelle) between 1 and 200),
  genre        text not null check (genre in ('choix','texte')),
  options      jsonb not null default '[]'::jsonb check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) <= 6),
  obligatoire  boolean not null default false,
  unique (offre_id, rang)
);
alter table public.offre_questions enable row level security;

create table if not exists public.reponses_candidature (
  id              uuid primary key default gen_random_uuid(),
  candidature_id  uuid not null references public.candidatures(id) on delete cascade,
  rang            smallint not null check (rang between 1 and 5),
  question        text not null check (char_length(question) between 1 and 200),
  reponse         text not null check (char_length(reponse) between 1 and 1000),
  unique (candidature_id, rang)
);
alter table public.reponses_candidature enable row level security;

create or replace function public.rec_definir_questions(p_offre uuid, p_questions jsonb, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.offres_emploi; x jsonb; i integer := 0; opt jsonb;
begin
  select * into o from public.offres_emploi where id = p_offre for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if o.statut not in ('brouillon','publiee') then return jsonb_build_object('ok', false, 'code', 'REC_OFFRE_FERMEE'); end if;
  if p_questions is null or jsonb_typeof(p_questions) <> 'array' or jsonb_array_length(p_questions) > 5 then return jsonb_build_object('ok', false, 'code', 'REC_QUESTION_VALEUR'); end if;
  for x in select * from jsonb_array_elements(p_questions) loop
    if jsonb_typeof(x) <> 'object' or char_length(coalesce(trim(x->>'libelle'),'')) not between 1 and 200 or coalesce(x->>'genre','') not in ('choix','texte') then
      return jsonb_build_object('ok', false, 'code', 'REC_QUESTION_VALEUR');
    end if;
    if x->>'genre' = 'choix' then
      opt := coalesce(x->'options', '[]'::jsonb);
      if jsonb_typeof(opt) <> 'array' or jsonb_array_length(opt) not between 2 and 6
         or exists (select 1 from jsonb_array_elements(opt) e where jsonb_typeof(e) <> 'string' or char_length(trim(e #>> '{}')) not between 1 and 80) then
        return jsonb_build_object('ok', false, 'code', 'REC_QUESTION_VALEUR');
      end if;
    end if;
  end loop;
  delete from public.offre_questions where offre_id = p_offre;
  for x in select * from jsonb_array_elements(p_questions) loop
    i := i + 1;
    insert into public.offre_questions (offre_id, rang, libelle, genre, options, obligatoire)
    values (p_offre, i, trim(x->>'libelle'), x->>'genre',
            case when x->>'genre' = 'choix' then (select jsonb_agg(trim(e #>> '{}')) from jsonb_array_elements(x->'options') e) else '[]'::jsonb end,
            coalesce((x->>'obligatoire')::boolean, false));
  end loop;
  perform public.rec_journaliser('offre_modifiee', p_auteur, p_libelle, p_offre, null, null, null, 'questions');
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_definir_questions(uuid, jsonb, integer, text) from public, anon, authenticated;
grant execute on function public.rec_definir_questions(uuid, jsonb, integer, text) to service_role;

-- Réponses d'une candidature : revérifiées contre les questions de l'offre (obligatoires, choix dans la liste, 1 000 caractères au plus) ; le libellé de la question est recopié.
create or replace function public.rec_enregistrer_reponses(p_carte uuid, p_reponses jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.candidatures; q public.offre_questions; r text;
begin
  select * into c from public.candidatures where id = p_carte for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if p_reponses is null or jsonb_typeof(p_reponses) <> 'object' then return jsonb_build_object('ok', false, 'code', 'REC_REPONSE_VALEUR'); end if;
  delete from public.reponses_candidature where candidature_id = p_carte;
  for q in select * from public.offre_questions where offre_id = c.offre_id order by rang loop
    r := trim(coalesce(p_reponses ->> q.rang::text, ''));
    if r = '' then
      if q.obligatoire then return jsonb_build_object('ok', false, 'code', 'REC_REPONSE_MANQUANTE', 'rang', q.rang); end if;
      continue;
    end if;
    if char_length(r) > 1000 then return jsonb_build_object('ok', false, 'code', 'REC_REPONSE_VALEUR', 'rang', q.rang); end if;
    if q.genre = 'choix' and not exists (select 1 from jsonb_array_elements_text(q.options) o where o = r) then
      return jsonb_build_object('ok', false, 'code', 'REC_REPONSE_VALEUR', 'rang', q.rang);
    end if;
    insert into public.reponses_candidature (candidature_id, rang, question, reponse) values (p_carte, q.rang, q.libelle, r);
  end loop;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_enregistrer_reponses(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.rec_enregistrer_reponses(uuid, jsonb) to service_role;

-- Une offre dupliquée garde ses questions
create or replace function public.rec_dupliquer_offre(p_id uuid, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.offres_emploi; nouveau uuid;
begin
  select * into o from public.offres_emploi where id = p_id;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  insert into public.offres_emploi (intitule, code_service, type_contrat, niveau_classification, description, profil_recherche, competences, poste_reference, id_manager, date_cloture, cree_par)
  values (left(o.intitule, 90) || ' (copie)', o.code_service, o.type_contrat, o.niveau_classification, o.description, o.profil_recherche, o.competences, o.poste_reference, o.id_manager, null, p_auteur)
  returning id into nouveau;
  insert into public.offre_questions (offre_id, rang, libelle, genre, options, obligatoire)
  select nouveau, rang, libelle, genre, options, obligatoire from public.offre_questions where offre_id = p_id;
  perform public.rec_journaliser('offre_dupliquee', p_auteur, p_libelle, nouveau, null, null, null, 'copie de ' || p_id::text);
  return jsonb_build_object('ok', true, 'id', nouveau);
end $$;
revoke all on function public.rec_dupliquer_offre(uuid, integer, text) from public, anon, authenticated;
grant execute on function public.rec_dupliquer_offre(uuid, integer, text) to service_role;

-- Effacement et purge : les réponses suivent la candidature (effacement partiel d'un candidat intégré compris)
create or replace function public.car_supprimer(p_carte uuid, p_motif text, p_fichier text, p_jour date, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.candidatures; qui text := coalesce(p_libelle, 'Système (site carrière)'); v_evt text; v_mois date;
begin
  if p_motif not in ('expiration','inactivite','effacement') or p_fichier not in ('oui','non','sans_cv') then
    return jsonb_build_object('ok', false, 'code', 'CAR_ERREUR');
  end if;
  select * into c from public.candidatures where id = p_carte for update;
  if not found or c.source <> 'Site carrière' then return jsonb_build_object('ok', false, 'code', 'CAR_INTROUVABLE'); end if;
  v_evt := case when p_motif = 'effacement' then 'effacement_carriere' else 'purge_carriere' end;
  if p_fichier = 'non' then
    perform public.rec_journaliser('purge_carriere_echec', p_auteur, qui, c.offre_id, p_carte, null, null, 'fichier non supprime ; reessai');
    return jsonb_build_object('ok', false, 'code', 'CAR_FICHIER');
  end if;
  perform set_config('jules.purge_carriere', 'on', true);
  if c.colonne = 'Intégré' then
    update public.candidatures set cv_type = null, cv_chemin = null, cv_nom = null, message_candidat = null where id = p_carte;
    delete from public.notes_candidature where candidature_id = p_carte;
    delete from public.reponses_candidature where candidature_id = p_carte;
    perform public.rec_journaliser(v_evt, p_auteur, qui, c.offre_id, p_carte, null, null, left('partiel : CV, message, notes ; fichier ' || p_fichier, 120));
    return jsonb_build_object('ok', true, 'partiel', true);
  end if;
  if exists (select 1 from public.vivier_fiches where carte_origine_id = p_carte)
     or exists (select 1 from public.vivier_reactivations where carte_id = p_carte) then
    return jsonb_build_object('ok', false, 'code', 'CAR_VIVIER');
  end if;
  v_mois := date_trunc('month', c.date_candidature)::date;
  delete from public.entretiens_recrutement where candidature_id = p_carte;
  delete from public.notes_candidature where candidature_id = p_carte;
  delete from public.reponses_candidature where candidature_id = p_carte;
  delete from public.historique_candidature where candidature_id = p_carte;
  delete from public.carriere_consultations where candidature_id = p_carte;
  delete from public.candidatures where id = p_carte;
  insert into public.carriere_traces_anonymes (offre_id, source, mois, colonne, nombre) values (c.offre_id, 'Site carrière', v_mois, c.colonne, 1)
  on conflict (offre_id, source, mois, colonne) do update set nombre = public.carriere_traces_anonymes.nombre + 1;
  perform public.rec_journaliser(v_evt, p_auteur, qui, c.offre_id, p_carte, null, null, left('fiche oui ; fichier ' || p_fichier || ' ; motif ' || p_motif, 120));
  return jsonb_build_object('ok', true, 'partiel', false);
end $$;
revoke all on function public.car_supprimer(uuid, text, text, date, integer, text) from public, anon, authenticated;
grant execute on function public.car_supprimer(uuid, text, text, date, integer, text) to service_role;
