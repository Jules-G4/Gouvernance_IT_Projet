-- =============================================================================
-- Module C, E-03 : pistes retenues dans l'entretien (RG-ENT-55 à 57 ; D-445)
-- Le catalogue des dispositifs est en dur côté application ; seule la CHOIX est enregistré. Écriture par fonctions SQL (évalué ou évaluateur),
-- lecture par les personnes de l'entretien (RLS). Suivi (à lancer / en cours / fait) mis à jour par la personne évaluée. Idempotente.
-- =============================================================================
create table if not exists public.entretien_pistes (
  entretien_id uuid not null references public.entretiens(id),
  piste        text not null check (piste ~ '^[a-z_]{2,40}$'),
  retenue_par  integer not null,
  retenue_le   timestamptz not null default now(),
  suivi        text not null default 'a_lancer' check (suivi in ('a_lancer', 'en_cours', 'fait')),
  primary key (entretien_id, piste)
);
alter table public.entretien_pistes enable row level security;
drop policy if exists pistes_lecture_rh on public.entretien_pistes;
create policy pistes_lecture_rh on public.entretien_pistes for select to authenticated using (public.est_rh_admin_actif());
drop policy if exists pistes_lecture_parties on public.entretien_pistes;
create policy pistes_lecture_parties on public.entretien_pistes for select to authenticated
  using (exists (select 1 from public.entretiens e where e.id = entretien_id and (e.id_evaluateur = public.moi_actif() or e.id_evalue = public.moi_actif())));
revoke all on public.entretien_pistes from anon;
revoke insert, update, delete on public.entretien_pistes from authenticated;

create or replace function public.ent_piste_retenir(p_id uuid, p_auteur integer, p_libelle text, p_piste text, p_retenue boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens;
begin
  select * into e from public.entretiens where id = p_id for update;
  if not found or p_auteur not in (e.id_evalue, e.id_evaluateur) then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  if e.statut not in ('brouillon', 'en_cours', 'soumis') or e.vu_le is not null then return jsonb_build_object('ok', false, 'code', 'ENT_FIGE'); end if;
  if p_piste is null or p_piste !~ '^[a-z_]{2,40}$' then return jsonb_build_object('ok', false, 'code', 'ENT_PISTE'); end if;
  if p_retenue then
    insert into public.entretien_pistes (entretien_id, piste, retenue_par) values (p_id, p_piste, p_auteur) on conflict do nothing;
    if (select count(*) from public.entretien_pistes where entretien_id = p_id) > 8 then raise exception 'ENT_PISTES_MAX'; end if;
  else
    delete from public.entretien_pistes where entretien_id = p_id and piste = p_piste;
  end if;
  perform public.ent_tracer('entretien_enregistre', p_auteur, p_libelle, p_id, case when p_retenue then 'piste retenue' else 'piste retiree' end);
  return jsonb_build_object('ok', true);
exception when others then
  if sqlerrm = 'ENT_PISTES_MAX' then return jsonb_build_object('ok', false, 'code', 'ENT_PISTES_MAX'); end if;
  raise;
end $$;

create or replace function public.ent_piste_suivi(p_id uuid, p_auteur integer, p_piste text, p_suivi text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens;
begin
  select * into e from public.entretiens where id = p_id for update;
  if not found or e.id_evalue <> p_auteur then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  if p_suivi not in ('a_lancer', 'en_cours', 'fait') then return jsonb_build_object('ok', false, 'code', 'ENT_PISTE'); end if;
  update public.entretien_pistes set suivi = p_suivi where entretien_id = p_id and piste = p_piste;
  if not found then return jsonb_build_object('ok', false, 'code', 'ENT_PISTE'); end if;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.ent_piste_retenir(uuid, integer, text, text, boolean) from public, anon, authenticated;
revoke all on function public.ent_piste_suivi(uuid, integer, text, text) from public, anon, authenticated;
grant execute on function public.ent_piste_retenir(uuid, integer, text, text, boolean) to service_role;
grant execute on function public.ent_piste_suivi(uuid, integer, text, text) to service_role;
