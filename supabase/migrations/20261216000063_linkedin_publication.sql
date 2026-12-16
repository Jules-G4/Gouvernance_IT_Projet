-- D-570 (RG-REC-170 à 175) : publication automatique d'un post LinkedIn à la publication d'une offre.
-- Liaison unique au compte LinkedIn de Jules (jeton chiffré côté serveur, jamais lisible par le navigateur) + statut du post par offre.
-- Fichier IDEMPOTENT, NON destructif.
create table if not exists public.liaison_linkedin (
  id            smallint primary key check (id = 1),
  jeton_chiffre text        not null,
  auteur_urn    text        not null,
  expire_le     timestamptz not null,
  connecte_par  integer,
  connecte_le   timestamptz not null default now()
);
alter table public.liaison_linkedin enable row level security;
revoke all on public.liaison_linkedin from public, anon, authenticated; -- aucune politique : service_role uniquement

alter table public.offres_emploi add column if not exists linkedin_statut text;
alter table public.offres_emploi add column if not exists linkedin_post_urn text;
alter table public.offres_emploi add column if not exists linkedin_maj_le timestamptz;
alter table public.offres_emploi add column if not exists linkedin_erreur text;
alter table public.offres_emploi drop constraint if exists offres_emploi_linkedin_statut_check;
alter table public.offres_emploi add constraint offres_emploi_linkedin_statut_check
  check (linkedin_statut is null or linkedin_statut in ('en_cours', 'publie', 'echec'));

-- Réservation atomique : un seul post par offre (pas de doublon, même en double clic). Une réservation « en cours » de plus de 5 minutes est considérée abandonnée.
create or replace function public.rec_linkedin_reserver(p_offre uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  update public.offres_emploi set linkedin_statut = 'en_cours', linkedin_maj_le = now(), linkedin_erreur = null
   where id = p_offre and statut = 'publiee' and canaux_diffusion @> array['linkedin']::text[]
     and (linkedin_statut is null or linkedin_statut = 'echec' or (linkedin_statut = 'en_cours' and linkedin_maj_le < now() - interval '5 minutes'));
  get diagnostics n = row_count;
  return jsonb_build_object('ok', n = 1);
end $$;

create or replace function public.rec_linkedin_resultat(p_offre uuid, p_publie boolean, p_post_urn text, p_erreur text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  update public.offres_emploi
     set linkedin_statut = case when p_publie then 'publie' else 'echec' end,
         linkedin_post_urn = case when p_publie then p_post_urn else linkedin_post_urn end,
         linkedin_erreur = case when p_publie then null else left(coalesce(p_erreur, 'inconnue'), 60) end,
         linkedin_maj_le = now()
   where id = p_offre and linkedin_statut = 'en_cours';
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.rec_linkedin_reserver(uuid) from public, anon, authenticated;
revoke all on function public.rec_linkedin_resultat(uuid, boolean, text, text) from public, anon, authenticated;
grant execute on function public.rec_linkedin_reserver(uuid) to service_role;
grant execute on function public.rec_linkedin_resultat(uuid, boolean, text, text) to service_role;
