-- Recrutement, lot H : questions de présélection (RG-REC-64 et 65).
-- Une réponse éliminatoire n'est JAMAIS un refus automatique (RG-REC-27) : elle est signalée au recruteur, qui décide.

create table if not exists public.questions_preselection (
  id            uuid primary key default gen_random_uuid(),
  offre_id      uuid not null references public.offres_emploi(id),
  libelle       text not null check (char_length(libelle) between 1 and 200),
  eliminatoire  boolean not null default false,
  ordre         integer not null check (ordre between 1 and 20),
  unique (offre_id, ordre)
);
create table if not exists public.reponses_preselection (
  id             bigint generated always as identity primary key,
  candidature_id uuid not null references public.candidatures(id),
  question_id    uuid not null references public.questions_preselection(id),
  reponse        boolean not null,
  cree_le        timestamptz not null default now(),
  unique (candidature_id, question_id)
);
alter table public.questions_preselection enable row level security;
alter table public.reponses_preselection enable row level security;
revoke all on public.questions_preselection from public, anon, authenticated;
revoke all on public.reponses_preselection from public, anon, authenticated;
grant select, insert, update, delete on public.questions_preselection to service_role;
grant select, insert on public.reponses_preselection to service_role;
create trigger reponses_preselection_immuables before update or delete on public.reponses_preselection
  for each row execute function public.interdire_modification();

-- RH seul, offre en brouillon ou publiée sans réponse reçue : remplace la liste des questions (RG-REC-64)
create or replace function public.rec_definir_questions(p_offre uuid, p_questions jsonb, p_est_rh boolean, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.offres_emploi; q jsonb; n integer := 0;
begin
  if not coalesce(p_est_rh, false) then return jsonb_build_object('ok', false, 'code', 'REC_RESERVE_RH'); end if;
  select * into o from public.offres_emploi where id = p_offre for update;
  if not found or o.statut not in ('brouillon','publiee') then return jsonb_build_object('ok', false, 'code', 'REC_OFFRE_FERMEE'); end if;
  if jsonb_typeof(p_questions) <> 'array' or jsonb_array_length(p_questions) > 10 then return jsonb_build_object('ok', false, 'code', 'REC_QUESTIONS_INVALIDES'); end if;
  if exists (select 1 from public.reponses_preselection r join public.questions_preselection qp on qp.id = r.question_id where qp.offre_id = p_offre) then
    return jsonb_build_object('ok', false, 'code', 'REC_QUESTIONS_FIGEES');
  end if;
  -- Tout est contrôlé AVANT d'écrire : une liste invalide ne doit pas effacer l'ancienne
  if exists (select 1 from jsonb_array_elements(p_questions) v where char_length(btrim(coalesce(v->>'libelle', ''))) not between 1 and 200) then
    return jsonb_build_object('ok', false, 'code', 'REC_QUESTIONS_INVALIDES');
  end if;
  delete from public.questions_preselection where offre_id = p_offre;
  for q in select value from jsonb_array_elements(p_questions) loop
    n := n + 1;
    insert into public.questions_preselection (offre_id, libelle, eliminatoire, ordre)
    values (p_offre, btrim(q->>'libelle'), coalesce((q->>'eliminatoire')::boolean, false), n);
  end loop;
  perform public.rec_journaliser('offre_modifiee', p_auteur, p_libelle, p_offre, null, null, null, 'questions de présélection : ' || n);
  return jsonb_build_object('ok', true, 'nombre', n);
end $$;
revoke all on function public.rec_definir_questions(uuid, jsonb, boolean, integer, text) from public, anon, authenticated;
grant execute on function public.rec_definir_questions(uuid, jsonb, boolean, integer, text) to service_role;

-- Candidature publique avec ses réponses (RG-REC-64) : toutes les questions de l'offre doivent recevoir une réponse.
-- Remplace la fonction de 20261201000001 : elle renvoie aussi l'identifiant de la carte, pour le serveur seulement.
drop function if exists public.rec_candidater_publique(uuid, text, text, text, text, text, text, text, text, boolean);
create or replace function public.rec_candidater_publique(
  p_offre uuid, p_nom text, p_prenom text, p_email text, p_telephone text,
  p_cv_type text, p_cv_chemin text, p_cv_nom text, p_cv_lien text, p_accord_vivier boolean,
  p_reponses jsonb
) returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.offres_emploi; nouveau uuid; mail text := lower(btrim(coalesce(p_email, '')));
        q record; attendues integer; recues integer;
begin
  select * into o from public.offres_emploi where id = p_offre;
  if not found or o.statut <> 'publiee' or (o.date_cloture is not null and o.date_cloture < public.date_du_jour_paris()) then
    return jsonb_build_object('ok', false, 'code', 'REC_OFFRE_FERMEE');
  end if;
  if p_cv_type = 'pdf' then
    if p_cv_chemin is null or p_cv_lien is not null then return jsonb_build_object('ok', false, 'code', 'REC_CV_REQUIS'); end if;
  elsif p_cv_type = 'lien' then
    if p_cv_lien is null or p_cv_lien !~ '^https://' or char_length(p_cv_lien) > 255 or p_cv_chemin is not null then
      return jsonb_build_object('ok', false, 'code', 'REC_CV_REQUIS');
    end if;
  else
    return jsonb_build_object('ok', false, 'code', 'REC_CV_REQUIS');
  end if;
  if char_length(btrim(coalesce(p_nom, ''))) not between 1 and 100 or char_length(btrim(coalesce(p_prenom, ''))) not between 1 and 100 then
    return jsonb_build_object('ok', false, 'code', 'REC_IDENTITE_REQUISE');
  end if;
  if mail !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' or char_length(mail) > 255 then
    return jsonb_build_object('ok', false, 'code', 'REC_EMAIL_INVALIDE');
  end if;
  if p_telephone is not null and char_length(p_telephone) > 20 then
    return jsonb_build_object('ok', false, 'code', 'REC_TELEPHONE_INVALIDE');
  end if;
  select count(*) into attendues from public.questions_preselection where offre_id = p_offre;
  recues := (select count(*) from public.questions_preselection qp where qp.offre_id = p_offre
             and jsonb_typeof(p_reponses -> qp.id::text) = 'boolean');
  if recues <> attendues then return jsonb_build_object('ok', false, 'code', 'REC_REPONSES_INCOMPLETES'); end if;
  if exists (select 1 from public.candidatures where offre_id = p_offre and lower(email) = mail) then
    return jsonb_build_object('ok', false, 'code', 'REC_DOUBLON');
  end if;
  insert into public.candidatures (offre_id, nom, prenom, email, telephone, source, date_candidature,
    cv_type, cv_chemin, cv_nom, cv_lien, info_rgpd_le, accord_vivier_le)
  values (p_offre, btrim(p_nom), btrim(p_prenom), mail, nullif(btrim(coalesce(p_telephone, '')), ''), 'Autre', public.date_du_jour_paris(),
    p_cv_type, case when p_cv_type = 'pdf' then p_cv_chemin end, case when p_cv_type = 'pdf' then p_cv_nom end,
    case when p_cv_type = 'lien' then p_cv_lien end, now(), case when p_accord_vivier then now() end)
  returning id into nouveau;
  for q in select id from public.questions_preselection where offre_id = p_offre loop
    insert into public.reponses_preselection (candidature_id, question_id, reponse) values (nouveau, q.id, (p_reponses ->> q.id::text)::boolean);
  end loop;
  insert into public.historique_candidature (candidature_id, evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle)
  values (nouveau, 'creation', null, 'Nouveau', null, 'Candidature publique');
  perform public.rec_journaliser('candidature_creee', null, 'Candidature publique', o.id, nouveau, null, 'Nouveau', 'site public');
  return jsonb_build_object('ok', true, 'id', nouveau);
end $$;
revoke all on function public.rec_candidater_publique(uuid, text, text, text, text, text, text, text, text, boolean, jsonb) from public, anon, authenticated;
grant execute on function public.rec_candidater_publique(uuid, text, text, text, text, text, text, text, text, boolean, jsonb) to service_role;
