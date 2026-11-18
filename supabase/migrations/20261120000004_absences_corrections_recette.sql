-- =============================================================================
-- Absences : corrections de la recette locale (ANO-A-06, D-070)
-- Le journal des « tentatives refusées » ne doit pas pouvoir être rempli à volonté par un compte connecté :
--  * l'identifiant de demande n'est écrit que s'il existe réellement (un identifiant inventé n'entre pas dans le journal) ;
--  * au plus 20 tentatives par personne et par heure sont écrites (les suivantes sont refusées sans trace, le refus lui-même
--    reste appliqué par le service) ;
--  * le texte de la raison reste une courte phrase fixe du code (jamais une saisie libre), coupée à 120 caractères.
-- Nouvelle migration : la fonction d'origine est remplacée (create or replace), aucune migration appliquée n'est modifiée.
-- =============================================================================
create or replace function public.tracer_tentative_absence(
  p_auteur integer, p_auteur_libelle text, p_demande uuid, p_raison text
) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_demande uuid := null;
begin
  if (select count(*) from public.journal_absences
       where evenement = 'tentative_refusee' and auteur_id = p_auteur and cree_le > now() - interval '1 hour') >= 20 then
    return;
  end if;
  if p_demande is not null and exists (select 1 from public.demandes_absence where id = p_demande) then
    v_demande := p_demande;
  end if;
  insert into public.journal_absences (evenement, auteur_id, auteur_libelle, demande_id, detail)
  values ('tentative_refusee', p_auteur, p_auteur_libelle, v_demande, left(p_raison, 120));
end $$;

revoke all on function public.tracer_tentative_absence(integer, text, uuid, text) from public, anon, authenticated;
grant execute on function public.tracer_tentative_absence(integer, text, uuid, text) to service_role;
