-- =============================================================================
-- Module C, E-07 : préparation du collaborateur par compétence (RG-ENT-67, D-457, D-460)
-- Écart assumé au CDC §8.2 : le collaborateur ne NOTE pas ; il indique « à l'aise » ou « à développer » par compétence, avec un commentaire facultatif.
-- Écriture par la seule personne ÉVALUÉE, tant que « Vu et pris connaissance » n'est pas fait. Jamais de note, jamais dans la 9-box (lecture seule pour le manager).
-- Idempotente : `if not exists`, `create or replace`.
-- =============================================================================
create table if not exists public.entretien_auto_eval (
  entretien_id uuid not null references public.entretiens(id),
  rang         smallint not null check (rang between 1 and 20),
  ressenti     text not null check (ressenti in ('a_laise','a_developper')),
  commentaire  text check (char_length(commentaire) <= 500),
  maj_le       timestamptz not null default now(),
  primary key (entretien_id, rang)
);
alter table public.entretien_auto_eval enable row level security;
-- Lecture RH et évaluateur seulement une fois l'entretien sorti du brouillon (« En cours » ou plus) ; l'évalué lit via le serveur.
drop policy if exists auto_eval_lecture_rh on public.entretien_auto_eval;
create policy auto_eval_lecture_rh on public.entretien_auto_eval for select to authenticated
  using (public.est_rh_admin_actif() and exists (select 1 from public.entretiens e where e.id = entretien_id and e.statut <> 'brouillon'));
drop policy if exists auto_eval_lecture_evaluateur on public.entretien_auto_eval;
create policy auto_eval_lecture_evaluateur on public.entretien_auto_eval for select to authenticated
  using (exists (select 1 from public.entretiens e where e.id = entretien_id and e.id_evaluateur = public.moi_actif() and e.statut <> 'brouillon'));
revoke all on public.entretien_auto_eval from anon;
revoke insert, update, delete on public.entretien_auto_eval from authenticated;

-- Enregistre la préparation de la personne évaluée (remplace l'ensemble). Le rôle est déduit de l'AUTEUR : seul l'évalué écrit.
create or replace function public.ent_auto_eval_enregistrer(p_id uuid, p_auteur integer, p_v jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens; x jsonb; r int; ress text; com text;
begin
  select * into e from public.entretiens where id = p_id for update;
  if not found or e.id_evalue <> p_auteur then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  if e.statut not in ('brouillon','en_cours','soumis') or e.vu_le is not null then return jsonb_build_object('ok', false, 'code', 'ENT_FIGE'); end if;
  if jsonb_typeof(p_v) <> 'array' then return jsonb_build_object('ok', false, 'code', 'ENT_AUTOEVAL_CHOIX'); end if;
  for x in select * from jsonb_array_elements(p_v) loop
    r := (x->>'rang')::int; ress := nullif(x->>'ressenti', ''); com := nullif(btrim(coalesce(x->>'commentaire', '')), '');
    if ress is not null and ress not in ('a_laise','a_developper') then return jsonb_build_object('ok', false, 'code', 'ENT_AUTOEVAL_CHOIX'); end if;
    if char_length(coalesce(com, '')) > 500 then return jsonb_build_object('ok', false, 'code', 'ENT_AUTOEVAL_LONG'); end if;
    if not exists (select 1 from public.entretien_competences c where c.entretien_id = p_id and c.rang = r) then return jsonb_build_object('ok', false, 'code', 'ENT_AUTOEVAL_CHOIX'); end if;
  end loop;
  delete from public.entretien_auto_eval where entretien_id = p_id;
  for x in select * from jsonb_array_elements(p_v) loop
    ress := nullif(x->>'ressenti', '');
    if ress is not null then
      insert into public.entretien_auto_eval (entretien_id, rang, ressenti, commentaire)
      values (p_id, (x->>'rang')::int, ress, nullif(btrim(coalesce(x->>'commentaire', '')), ''));
    end if;
  end loop;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.ent_auto_eval_enregistrer(uuid, integer, jsonb) from public, anon, authenticated;
grant execute on function public.ent_auto_eval_enregistrer(uuid, integer, jsonb) to service_role;
