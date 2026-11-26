-- Recrutement, lot C : purge des candidatures refusées au terme de la conservation (RG-REC-56).
-- Principe : une candidature refusée est conservée 24 mois après son refus, puis ANONYMISÉE (identité, contacts, compétences, CV,
-- notes) ; la trace du parcours (historique, journal) reste, sans donnée de personne. La suppression de la ligne est interdite
-- par la base (immuabilité de l'historique) : l'anonymisation est la purge réelle.

-- 1. Date de fin de conservation, fixée automatiquement au refus (ou à la clôture de l'offre)
alter table public.candidatures add column if not exists fin_conservation date;
alter table public.candidatures add column if not exists purgee_le timestamptz;

create or replace function public.rec_fixer_fin_conservation() returns trigger language plpgsql as $$
begin
  if new.colonne = 'Refusé' and new.fin_conservation is null then
    new.fin_conservation := ((coalesce(new.refuse_le, now()) at time zone 'Europe/Paris')::date + interval '24 months')::date;
  end if;
  return new;
end $$;
create trigger candidatures_fin_conservation before insert or update on public.candidatures
  for each row execute function public.rec_fixer_fin_conservation();

-- Les cartes déjà refusées reçoivent leur date (sans modifier aucune autre donnée)
update public.candidatures set fin_conservation = ((coalesce(refuse_le, now()) at time zone 'Europe/Paris')::date + interval '24 months')::date
 where colonne = 'Refusé' and fin_conservation is null;

-- 2. La carte protégée accepte l'anonymisation pendant une purge, et seulement pendant une purge
create or replace function public.rec_proteger_candidature() returns trigger language plpgsql as $$
begin
  if coalesce(current_setting('app.purge_recrutement', true), '') = 'on' then return new; end if;
  if old.colonne in ('Intégré','Refusé') and new.colonne <> old.colonne then raise exception 'Colonne finale.'; end if;
  if old.colonne in ('Intégré','Refusé') and (new.nom, new.prenom, new.email, new.source, new.date_candidature)
       is distinct from (old.nom, old.prenom, old.email, old.source, old.date_candidature) then
    raise exception 'Carte en lecture seule.';
  end if;
  return new;
end $$;

-- 3. Les notes sont supprimées pendant une purge, et seulement pendant une purge (le reste de l'immuabilité est inchangé)
create or replace function public.notes_immuables_sauf_purge() returns trigger language plpgsql as $$
begin
  if tg_op = 'DELETE' and coalesce(current_setting('app.purge_recrutement', true), '') = 'on' then return old; end if;
  raise exception 'Historique non modifiable (%).', tg_table_name;
end $$;
revoke all on function public.notes_immuables_sauf_purge() from public, anon, authenticated;
revoke all on function public.rec_fixer_fin_conservation() from public, anon, authenticated;
grant execute on function public.rec_fixer_fin_conservation() to service_role;
drop trigger if exists notes_candidature_immuables on public.notes_candidature;
create trigger notes_candidature_immuables before update or delete on public.notes_candidature
  for each row execute function public.notes_immuables_sauf_purge();

-- 4. Journal : nouvel événement « purge » et « proposition » (liste de 20261129000001 reprise)
alter table public.journal_recrutement drop constraint if exists journal_recrutement_evenement_check;
alter table public.journal_recrutement add constraint journal_recrutement_evenement_check check (evenement in (
  'offre_creee','offre_modifiee','offre_publiee','offre_annulee','offre_reaffectee','candidature_creee',
  'mouvement','refus','cloture_auto','note_ajoutee','entretien_planifie','entretien_realise','entretien_annule',
  'integre','tache_cochee','tache_decochee','arrivee_corrigee','collaborateur_cree','export_pdf','cv_modifie','acces_refuse',
  'proposition','purge'));

-- 5. Liste des cartes à purger au jour donné : refusées, conservation échue, pas liées au vivier
create or replace function public.rec_candidatures_a_purger(p_jour date) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'cv_chemin', c.cv_chemin) order by c.id), '[]'::jsonb)
    from public.candidatures c
   where c.colonne = 'Refusé' and c.fin_conservation < p_jour and c.purgee_le is null
     and not exists (select 1 from public.vivier_fiches f where f.carte_origine_id = c.id)
     and not exists (select 1 from public.vivier_reactivations r where r.carte_id = c.id)
$$;
revoke all on function public.rec_candidatures_a_purger(date) from public, anon, authenticated;
grant execute on function public.rec_candidatures_a_purger(date) to service_role;

-- 6. Purge d'une carte : refus si la conservation n'est pas échue, si le CV n'est pas supprimé du stockage, ou si la carte est liée au vivier
create or replace function public.rec_purger_candidature(p_id uuid, p_cv_supprime boolean, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.candidatures;
begin
  select * into c from public.candidatures where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if c.colonne <> 'Refusé' or c.fin_conservation is null or c.fin_conservation >= public.date_du_jour_paris() then
    return jsonb_build_object('ok', false, 'code', 'REC_PAS_ECHUE');
  end if;
  if c.purgee_le is not null then return jsonb_build_object('ok', true, 'deja', true); end if;
  if c.cv_chemin is not null and not coalesce(p_cv_supprime, false) then
    return jsonb_build_object('ok', false, 'code', 'REC_CV_NON_SUPPRIME');
  end if;
  if exists (select 1 from public.vivier_fiches f where f.carte_origine_id = p_id)
     or exists (select 1 from public.vivier_reactivations r where r.carte_id = p_id) then
    return jsonb_build_object('ok', false, 'code', 'REC_EN_VIVIER');
  end if;
  perform set_config('app.purge_recrutement', 'on', true);
  delete from public.notes_candidature where candidature_id = p_id;
  update public.candidatures set
    nom = 'Supprimé', prenom = 'Supprimé',
    email = 'purge-' || left(replace(p_id::text, '-', ''), 16) || '@purge.invalid',
    telephone = null, competences = '{}',
    cv_type = null, cv_chemin = null, cv_nom = null, cv_lien = null,
    purgee_le = now()
  where id = p_id;
  perform set_config('app.purge_recrutement', 'off', true);
  perform public.rec_journaliser('purge', p_auteur, p_libelle, c.offre_id, p_id, 'Refusé', 'Anonymisée', 'conservation de 24 mois échue');
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_purger_candidature(uuid, boolean, integer, text) from public, anon, authenticated;
grant execute on function public.rec_purger_candidature(uuid, boolean, integer, text) to service_role;
