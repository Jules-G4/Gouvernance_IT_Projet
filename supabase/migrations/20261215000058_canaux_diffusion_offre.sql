-- D-490 (RG-REC-160) : canaux de diffusion d'une offre (site carrière toujours inclus). Information interne RH.
-- Fichier IDEMPOTENT, NON destructif.
alter table public.offres_emploi add column if not exists canaux_diffusion text[] not null default array['site_carriere']::text[];
alter table public.offres_emploi drop constraint if exists offres_emploi_canaux_check;
alter table public.offres_emploi add constraint offres_emploi_canaux_check
  check (canaux_diffusion @> array['site_carriere']::text[] and canaux_diffusion <@ array['site_carriere','linkedin','indeed','welcome_to_the_jungle','apec','france_travail','jobteaser','cooptation','autre']::text[]);

create or replace function public.rec_enregistrer_canaux_offre(p_offre uuid, p_canaux text[], p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.offres_emploi;
begin
  select * into o from public.offres_emploi where id = p_offre for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if not (p_canaux @> array['site_carriere']::text[] and p_canaux <@ array['site_carriere','linkedin','indeed','welcome_to_the_jungle','apec','france_travail','jobteaser','cooptation','autre']::text[]) then
    return jsonb_build_object('ok', false, 'code', 'REC_CANAUX_VALEUR');
  end if;
  update public.offres_emploi set canaux_diffusion = p_canaux where id = p_offre;
  perform public.rec_journaliser('offre_modifiee', p_auteur, p_libelle, p_offre, null, array_to_string(o.canaux_diffusion, ','), array_to_string(p_canaux, ','));
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_enregistrer_canaux_offre(uuid, text[], integer, text) from public, anon, authenticated;
grant execute on function public.rec_enregistrer_canaux_offre(uuid, text[], integer, text) to service_role;
