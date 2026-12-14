-- D-420 (RG-REC-151) : fourchette de salaire d'une offre (brut mensuel, interne : jamais publiée), saisie par le RH.
-- Fichier IDEMPOTENT, NON destructif. Les tables et fonctions d'approbation de salaire (migration 31) restent en base, sans usage (aucune suppression de données).

alter table public.offres_emploi add column if not exists salaire_min numeric(10,2) check (salaire_min is null or (salaire_min > 0 and salaire_min <= 1000000));
alter table public.offres_emploi add column if not exists salaire_max numeric(10,2) check (salaire_max is null or (salaire_max > 0 and salaire_max <= 1000000));
alter table public.offres_emploi drop constraint if exists offres_emploi_fourchette_ordre;
alter table public.offres_emploi add constraint offres_emploi_fourchette_ordre check (salaire_min is null or salaire_max is null or salaire_min <= salaire_max);

create or replace function public.rec_enregistrer_fourchette_offre(p_offre uuid, p_min numeric, p_max numeric, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.offres_emploi;
begin
  select * into o from public.offres_emploi where id = p_offre for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if (p_min is not null and (p_min <= 0 or p_min > 1000000)) or (p_max is not null and (p_max <= 0 or p_max > 1000000))
     or (p_min is not null and p_max is not null and p_min > p_max) then
    return jsonb_build_object('ok', false, 'code', 'REC_FOURCHETTE_VALEUR');
  end if;
  update public.offres_emploi set salaire_min = round(p_min, 2), salaire_max = round(p_max, 2) where id = p_offre;
  -- journal : seulement le fait de la modification (aucune donnée de candidat)
  perform public.rec_journaliser('offre_modifiee', p_auteur, p_libelle, p_offre, null, coalesce(o.salaire_min::text, '') || '-' || coalesce(o.salaire_max::text, ''), coalesce(round(p_min, 2)::text, '') || '-' || coalesce(round(p_max, 2)::text, ''));
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_enregistrer_fourchette_offre(uuid, numeric, numeric, integer, text) from public, anon, authenticated;
grant execute on function public.rec_enregistrer_fourchette_offre(uuid, numeric, numeric, integer, text) to service_role;
