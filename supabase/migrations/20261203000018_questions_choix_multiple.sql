-- D-218 : questions de l'offre : « choix multiples » en plus de « choix unique » et « réponse libre ». Fichier IDEMPOTENT.
--  * Une question « choix_multiple » a de 2 à 6 réponses possibles (comme « choix ») ; le candidat en coche une ou plusieurs.
--  * La réponse est enregistrée en texte : les réponses cochées séparées par un saut de ligne (aucune option ne contient de saut de ligne, ni n'est en double).
--  * Les réponses sont revérifiées ici contre les choix de l'offre ; elles ne servent jamais au calcul de correspondance (RG-REC-27).
alter table public.offre_questions drop constraint if exists offre_questions_genre_check;
alter table public.offre_questions add constraint offre_questions_genre_check check (genre in ('choix','choix_multiple','texte'));

create or replace function public.rec_definir_questions(p_offre uuid, p_questions jsonb, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.offres_emploi; x jsonb; i integer := 0; opt jsonb;
begin
  select * into o from public.offres_emploi where id = p_offre for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if o.statut not in ('brouillon','publiee') then return jsonb_build_object('ok', false, 'code', 'REC_OFFRE_FERMEE'); end if;
  if p_questions is null or jsonb_typeof(p_questions) <> 'array' or jsonb_array_length(p_questions) > 5 then return jsonb_build_object('ok', false, 'code', 'REC_QUESTION_VALEUR'); end if;
  for x in select * from jsonb_array_elements(p_questions) loop
    if jsonb_typeof(x) <> 'object' or char_length(coalesce(trim(x->>'libelle'),'')) not between 1 and 200 or coalesce(x->>'genre','') not in ('choix','choix_multiple','texte') then
      return jsonb_build_object('ok', false, 'code', 'REC_QUESTION_VALEUR');
    end if;
    if x->>'genre' in ('choix','choix_multiple') then
      opt := coalesce(x->'options', '[]'::jsonb);
      if jsonb_typeof(opt) <> 'array' or jsonb_array_length(opt) not between 2 and 6
         or exists (select 1 from jsonb_array_elements(opt) e where jsonb_typeof(e) <> 'string' or char_length(trim(e #>> '{}')) not between 1 and 80 or (e #>> '{}') like '%' || chr(10) || '%')
         or (select count(distinct trim(e #>> '{}')) from jsonb_array_elements(opt) e) <> jsonb_array_length(opt) then
        return jsonb_build_object('ok', false, 'code', 'REC_QUESTION_VALEUR');
      end if;
    end if;
  end loop;
  delete from public.offre_questions where offre_id = p_offre;
  for x in select * from jsonb_array_elements(p_questions) loop
    i := i + 1;
    insert into public.offre_questions (offre_id, rang, libelle, genre, options, obligatoire)
    values (p_offre, i, trim(x->>'libelle'), x->>'genre',
            case when x->>'genre' in ('choix','choix_multiple') then (select jsonb_agg(trim(e #>> '{}')) from jsonb_array_elements(x->'options') e) else '[]'::jsonb end,
            coalesce((x->>'obligatoire')::boolean, false));
  end loop;
  perform public.rec_journaliser('offre_modifiee', p_auteur, p_libelle, p_offre, null, null, null, 'questions');
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_definir_questions(uuid, jsonb, integer, text) from public, anon, authenticated;
grant execute on function public.rec_definir_questions(uuid, jsonb, integer, text) to service_role;

create or replace function public.rec_enregistrer_reponses(p_carte uuid, p_reponses jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.candidatures; q public.offre_questions; r text; choisies text[];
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
    if q.genre = 'choix_multiple' then
      choisies := string_to_array(r, chr(10));
      if exists (select 1 from unnest(choisies) x where not exists (select 1 from jsonb_array_elements_text(q.options) o where o = x))
         or (select count(distinct x) from unnest(choisies) x) <> cardinality(choisies) then
        return jsonb_build_object('ok', false, 'code', 'REC_REPONSE_VALEUR', 'rang', q.rang);
      end if;
    end if;
    insert into public.reponses_candidature (candidature_id, rang, question, reponse) values (p_carte, q.rang, q.libelle, r);
  end loop;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_enregistrer_reponses(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.rec_enregistrer_reponses(uuid, jsonb) to service_role;
