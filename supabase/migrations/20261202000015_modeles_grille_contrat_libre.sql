-- D-209 : modèles de grille : le type de contrat se choisit librement. Attribuer « Alternance » à un modèle le retire au modèle qui l'avait (il reste disponible en choix manuel) ;
-- plus de refus « déjà lié à un autre modèle ». Les modèles de départ ne sont qu'un point de départ : la RH les modifie.
create or replace function public.rec_enregistrer_modele(p_id uuid, p_nom text, p_type_contrat text, p_questions jsonb, p_favori boolean, p_auteur integer)
returns jsonb language plpgsql security definer set search_path = public as $$
declare x jsonb; nouveau uuid; reaffecte text;
begin
  if char_length(coalesce(trim(p_nom),'')) not between 1 and 80 then return jsonb_build_object('ok', false, 'code', 'REC_MODELE_VALEUR'); end if;
  if p_type_contrat is not null and p_type_contrat not in ('CDI','CDD','Alternance','Stage','Freelance') then return jsonb_build_object('ok', false, 'code', 'REC_MODELE_VALEUR'); end if;
  if p_questions is null or jsonb_typeof(p_questions) <> 'array' or jsonb_array_length(p_questions) not between 1 and 8 then return jsonb_build_object('ok', false, 'code', 'REC_MODELE_VALEUR'); end if;
  for x in select * from jsonb_array_elements(p_questions) loop
    if jsonb_typeof(x) <> 'string' or char_length(trim(x #>> '{}')) not between 1 and 100 then return jsonb_build_object('ok', false, 'code', 'REC_MODELE_VALEUR'); end if;
  end loop;
  if p_id is not null and not exists (select 1 from public.modeles_grille where id = p_id) then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if exists (select 1 from public.modeles_grille where lower(nom) = lower(trim(p_nom)) and id is distinct from p_id) then return jsonb_build_object('ok', false, 'code', 'REC_MODELE_NOM'); end if;
  -- D-209 : un type de contrat n'a qu'un modèle proposé d'office ; l'attribuer à celui-ci le retire à l'autre (qui reste, en choix manuel) : la RH gère, rien n'est bloqué
  if p_type_contrat is not null then
    select nom into reaffecte from public.modeles_grille where type_contrat = p_type_contrat and id is distinct from p_id;
    update public.modeles_grille set type_contrat = null, modifie_le = now(), modifie_par = p_auteur where type_contrat = p_type_contrat and id is distinct from p_id;
  end if;
  if coalesce(p_favori, false) then update public.modeles_grille set favori = false where favori and id is distinct from p_id; end if;
  if p_id is null then
    insert into public.modeles_grille (nom, type_contrat, questions, favori, modifie_par) values (trim(p_nom), p_type_contrat, p_questions, coalesce(p_favori, false), p_auteur) returning id into nouveau;
  else
    -- le favori ne se retire pas en le décochant : on choisit un autre favori
    update public.modeles_grille set nom = trim(p_nom), type_contrat = p_type_contrat, questions = p_questions, favori = (favori or coalesce(p_favori, false)), modifie_le = now(), modifie_par = p_auteur where id = p_id;
    nouveau := p_id;
  end if;
  return jsonb_build_object('ok', true, 'id', nouveau, 'reaffecte', reaffecte);
end $$;
revoke all on function public.rec_enregistrer_modele(uuid, text, text, jsonb, boolean, integer) from public, anon, authenticated;
grant execute on function public.rec_enregistrer_modele(uuid, text, text, jsonb, boolean, integer) to service_role;
