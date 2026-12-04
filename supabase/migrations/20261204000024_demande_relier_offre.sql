-- D-252 : relier une demande acceptée à une offre existante (demande acceptée avant D-249, ou offre créée à la main). Fichier IDEMPOTENT.
-- Une offre ne vient que d'une seule demande ; seules les offres Brouillon ou Publiée se relient. Trace : événement existant 'demande_acceptee' (détail « reliée à une offre existante »).
create unique index if not exists demandes_recrutement_offre_unique on public.demandes_recrutement (offre_id) where offre_id is not null;

create or replace function public.rec_demande_relier(p_id uuid, p_offre uuid, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare d public.demandes_recrutement; o public.offres_emploi;
begin
  select * into d from public.demandes_recrutement where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if d.statut <> 'acceptee' or d.offre_id is not null then return jsonb_build_object('ok', false, 'code', 'REC_DEMANDE_DEJA_RELIEE'); end if;
  select * into o from public.offres_emploi where id = p_offre;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if o.statut not in ('brouillon', 'publiee') or exists (select 1 from public.demandes_recrutement where offre_id = p_offre) then
    return jsonb_build_object('ok', false, 'code', 'REC_OFFRE_NON_RELIABLE');
  end if;
  update public.demandes_recrutement set offre_id = p_offre where id = p_id;
  perform public.rec_journaliser('demande_acceptee', p_auteur, p_libelle, p_offre, null, 'acceptee', 'acceptee', 'reliée à une offre existante');
  return jsonb_build_object('ok', true, 'offre_id', p_offre);
end $$;
revoke all on function public.rec_demande_relier(uuid, uuid, integer, text) from public, anon, authenticated;
grant execute on function public.rec_demande_relier(uuid, uuid, integer, text) to service_role;
