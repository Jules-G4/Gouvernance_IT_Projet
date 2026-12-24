-- D-684 (RG-ONB-ACC-01 à 06) : mot du manager (saisi par le manager de l'offre, validé par le RH avant affichage à l'arrivant), choix du matériel et photo de profil par l'arrivant. IDEMPOTENT.
create table if not exists public.onboarding_accueil (
  onboarding_id uuid primary key references public.onboardings(id) on delete cascade,
  mot_manager text check (mot_manager is null or char_length(mot_manager) between 1 and 500),
  mot_statut text not null default 'brouillon' check (mot_statut in ('brouillon','valide')),
  mot_auteur integer,
  mot_valide_par integer,
  mot_valide_le timestamptz,
  materiel text check (materiel is null or materiel in ('windows','mac','indifferent')),
  photo_chemin text,
  photo_le timestamptz,
  maj_le timestamptz not null default now()
);
alter table public.onboarding_accueil enable row level security;
revoke all on public.onboarding_accueil from anon, authenticated;

create or replace function public.rec_accueil_mot_saisir(p_onboarding uuid, p_texte text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ctx record; t text := btrim(coalesce(p_texte, ''));
begin
  if char_length(t) < 1 or char_length(t) > 500 then return jsonb_build_object('ok', false, 'code', 'ONB_MOT_LONGUEUR'); end if;
  if not exists (select 1 from public.onboardings where id = p_onboarding) then return jsonb_build_object('ok', false, 'code', 'ONB_INTROUVABLE'); end if;
  -- toute modification repasse en brouillon : le RH revalide
  insert into public.onboarding_accueil (onboarding_id, mot_manager, mot_statut, mot_auteur) values (p_onboarding, t, 'brouillon', p_auteur)
    on conflict (onboarding_id) do update set mot_manager = excluded.mot_manager, mot_statut = 'brouillon', mot_auteur = excluded.mot_auteur, mot_valide_par = null, mot_valide_le = null, maj_le = now();
  select * into ctx from public.rec_arrivee_contexte(p_onboarding);
  perform public.rec_journaliser('tache_cochee', p_auteur, p_libelle, ctx.o_offre, ctx.o_carte, null, null, 'mot_manager:saisi');
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.rec_accueil_mot_valider(p_onboarding uuid, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ctx record; n integer;
begin
  update public.onboarding_accueil set mot_statut = 'valide', mot_valide_par = p_auteur, mot_valide_le = now(), maj_le = now() where onboarding_id = p_onboarding and mot_manager is not null;
  get diagnostics n = row_count;
  if n = 0 then return jsonb_build_object('ok', false, 'code', 'ONB_MOT_ABSENT'); end if;
  select * into ctx from public.rec_arrivee_contexte(p_onboarding);
  perform public.rec_journaliser('tache_cochee', p_auteur, p_libelle, ctx.o_offre, ctx.o_carte, null, null, 'mot_manager:valide');
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.rec_accueil_materiel(p_onboarding uuid, p_choix text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ctx record;
begin
  if p_choix is null or p_choix not in ('windows','mac','indifferent') then return jsonb_build_object('ok', false, 'code', 'ONB_MATERIEL_INVALIDE'); end if;
  if not exists (select 1 from public.onboardings where id = p_onboarding) then return jsonb_build_object('ok', false, 'code', 'ONB_INTROUVABLE'); end if;
  insert into public.onboarding_accueil (onboarding_id, materiel) values (p_onboarding, p_choix)
    on conflict (onboarding_id) do update set materiel = excluded.materiel, maj_le = now();
  select * into ctx from public.rec_arrivee_contexte(p_onboarding);
  perform public.rec_journaliser('tache_cochee', p_auteur, p_libelle, ctx.o_offre, ctx.o_carte, null, null, 'materiel:' || p_choix);
  return jsonb_build_object('ok', true);
end $$;

-- p_chemin null = retrait ; renvoie l'ancien chemin à supprimer du stockage
create or replace function public.rec_accueil_photo(p_onboarding uuid, p_chemin text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ancien text; ctx record;
begin
  if not exists (select 1 from public.onboardings where id = p_onboarding) then return jsonb_build_object('ok', false, 'code', 'ONB_INTROUVABLE'); end if;
  select photo_chemin into ancien from public.onboarding_accueil where onboarding_id = p_onboarding;
  insert into public.onboarding_accueil (onboarding_id, photo_chemin, photo_le) values (p_onboarding, p_chemin, case when p_chemin is null then null else now() end)
    on conflict (onboarding_id) do update set photo_chemin = excluded.photo_chemin, photo_le = excluded.photo_le, maj_le = now();
  select * into ctx from public.rec_arrivee_contexte(p_onboarding);
  perform public.rec_journaliser('tache_cochee', p_auteur, p_libelle, ctx.o_offre, ctx.o_carte, null, null, case when p_chemin is null then 'photo:retiree' else 'photo:deposee' end);
  return jsonb_build_object('ok', true, 'ancien', ancien);
end $$;

revoke all on function public.rec_accueil_mot_saisir(uuid, text, integer, text) from public, anon, authenticated;
revoke all on function public.rec_accueil_mot_valider(uuid, integer, text) from public, anon, authenticated;
revoke all on function public.rec_accueil_materiel(uuid, text, integer, text) from public, anon, authenticated;
revoke all on function public.rec_accueil_photo(uuid, text, integer, text) from public, anon, authenticated;
grant execute on function public.rec_accueil_mot_saisir(uuid, text, integer, text) to service_role;
grant execute on function public.rec_accueil_mot_valider(uuid, integer, text) to service_role;
grant execute on function public.rec_accueil_materiel(uuid, text, integer, text) to service_role;
grant execute on function public.rec_accueil_photo(uuid, text, integer, text) to service_role;
