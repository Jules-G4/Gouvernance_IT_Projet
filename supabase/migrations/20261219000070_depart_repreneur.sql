-- D-682 (RG-OFF-09) : passation bloquante. Un repreneur doit être désigné avant de pouvoir cocher « Dossiers et missions transmis ». IDEMPOTENT.
alter table public.departs add column if not exists repreneur_id integer references public.collaborateurs(id_collaborateur);

create or replace function public.rec_depart_repreneur(p_collaborateur integer, p_repreneur integer, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare d public.departs;
begin
  select * into d from public.departs where id_collaborateur = p_collaborateur for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if d.statut <> 'en_cours' then return jsonb_build_object('ok', false, 'code', 'REC_DEPART_CLOS'); end if;
  if p_repreneur is null or p_repreneur = p_collaborateur or not exists (select 1 from public.collaborateurs where id_collaborateur = p_repreneur) then return jsonb_build_object('ok', false, 'code', 'REC_REPRENEUR_INVALIDE'); end if;
  update public.departs set repreneur_id = p_repreneur where id_collaborateur = p_collaborateur;
  perform public.rec_journaliser('depart_tache', p_auteur, p_libelle, null, null, null, 'repreneur', 'repreneur');
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.rec_depart_cocher(p_collaborateur integer, p_code text, p_fait boolean, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare d public.departs;
begin
  select * into d from public.departs where id_collaborateur = p_collaborateur for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if d.statut <> 'en_cours' then return jsonb_build_object('ok', false, 'code', 'REC_DEPART_CLOS'); end if;
  if p_fait and p_code = 'transmission' and d.repreneur_id is null then return jsonb_build_object('ok', false, 'code', 'REC_REPRENEUR'); end if;
  if p_fait then insert into public.departs_taches (id_collaborateur, code, fait_par) values (p_collaborateur, p_code, p_auteur) on conflict do nothing;
  else delete from public.departs_taches where id_collaborateur = p_collaborateur and code = p_code; end if;
  perform public.rec_journaliser('depart_tache', p_auteur, p_libelle, null, null, null, case when p_fait then 'fait' else 'a_faire' end, p_code);
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.rec_depart_repreneur(integer, integer, integer, text) from public, anon, authenticated;
grant execute on function public.rec_depart_repreneur(integer, integer, integer, text) to service_role;
