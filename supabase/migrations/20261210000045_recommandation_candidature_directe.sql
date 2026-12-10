-- D-397 : une recommandation crée directement une candidature (source « Recommandation »), sans étape d'acceptation par le RH.
-- Les anciennes recommandations en attente (rec_cooptations) restent traitables ; « Cooptation » reste une valeur valide pour l'historique.
alter table public.candidatures drop constraint if exists candidatures_source_check;
alter table public.candidatures add constraint candidatures_source_check
  check (source in ('LinkedIn','Indeed','Candidature spontanée','Cooptation','Recommandation','Autre','Vivier','Interne','Site carrière'));

create or replace function public.rec_recommander(p_offre uuid, p_prenom text, p_nom text, p_email text, p_message text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.offres_emploi; nouveau uuid;
begin
  select * into o from public.offres_emploi where id = p_offre for update;
  if not found or o.statut <> 'publiee' then return jsonb_build_object('ok', false, 'code', 'REC_COOPTATION_OFFRE'); end if;
  if exists (select 1 from public.candidatures where offre_id = p_offre and lower(email) = lower(p_email)) then
    return jsonb_build_object('ok', false, 'code', 'REC_COOPTATION_DOUBLON');
  end if;
  -- garde-fou : 5 recommandations par personne et par jour au plus (données d'un tiers)
  if (select count(*) from public.candidatures c join public.historique_candidature h on h.candidature_id = c.id and h.evenement = 'creation'
      where c.source = 'Recommandation' and c.cree_par = p_auteur and h.cree_le > now() - interval '1 day') >= 5 then
    return jsonb_build_object('ok', false, 'code', 'REC_COOPTATION_LIMITE');
  end if;
  insert into public.candidatures (offre_id, nom, prenom, email, source, date_candidature, competences, cree_par)
  values (p_offre, trim(p_nom), trim(p_prenom), trim(p_email), 'Recommandation', public.date_du_jour_paris(), '{}', p_auteur)
  returning id into nouveau;
  insert into public.historique_candidature (candidature_id, evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle, commentaire)
  values (nouveau, 'creation', null, 'Nouveau', p_auteur, p_libelle, left(nullif(trim(coalesce(p_message, '')), ''), 255));
  perform public.rec_journaliser('candidature_creee', p_auteur, p_libelle, p_offre, nouveau, null, null, 'Recommandation');
  return jsonb_build_object('ok', true, 'id', nouveau);
end $$;
revoke all on function public.rec_recommander(uuid, text, text, text, text, integer, text) from public, anon, authenticated;
grant execute on function public.rec_recommander(uuid, text, text, text, text, integer, text) to service_role;
