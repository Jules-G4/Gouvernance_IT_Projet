-- =============================================================================
-- D-341 (Jules agentique, jalon J2, cadrage validé D-340) : « Demander à la RH » depuis Jules.
-- Jules prépare la demande, le collaborateur la relit et l'envoie ; la RH la reçoit dans « Mes tâches » et répond elle-même (jamais Jules).
-- Données : catégorie (liste fermée), message écrit par la personne (1 000 caractères), page d'où elle écrit. Ni salaire, ni santé demandés.
-- Conservation : 12 mois après la demande (purge à chaque envoi). 5 demandes en cours au plus par personne.
-- Lecture et écriture par le serveur seulement (clé de service, après relecture de la session) : RLS active, aucun droit anon / authenticated.
-- =============================================================================
create table if not exists public.jules_demandes_rh (
  id                 uuid        primary key default gen_random_uuid(),
  auteur_id          integer     not null,
  auteur_libelle     text        not null check (char_length(auteur_libelle) between 1 and 200),
  categorie          text        not null check (categorie in ('absences', 'entretiens', 'recrutement', 'donnees', 'outil', 'autre')),
  message            text        not null check (char_length(message) between 10 and 1000),
  page               text        check (page is null or char_length(page) <= 120),
  statut             text        not null default 'envoyee' check (statut in ('envoyee', 'prise_en_charge', 'traitee')),
  cree_le            timestamptz not null default now(),
  maj_le             timestamptz not null default now(),
  traite_par         integer,
  traite_par_libelle text
);
create index if not exists jules_demandes_rh_auteur on public.jules_demandes_rh (auteur_id, cree_le desc);
create index if not exists jules_demandes_rh_statut on public.jules_demandes_rh (statut, cree_le);
alter table public.jules_demandes_rh enable row level security;
revoke all on public.jules_demandes_rh from anon, authenticated;

create or replace function public.jules_demander_rh(p_auteur integer, p_libelle text, p_categorie text, p_message text, p_page text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  delete from public.jules_demandes_rh where cree_le < now() - interval '12 months';
  if (select count(*) from public.jules_demandes_rh where auteur_id = p_auteur and statut <> 'traitee') >= 5 then
    return jsonb_build_object('ok', false, 'code', 'JULES_DEMANDE_LIMITE');
  end if;
  insert into public.jules_demandes_rh (auteur_id, auteur_libelle, categorie, message, page)
  values (p_auteur, p_libelle, p_categorie, trim(p_message), nullif(trim(coalesce(p_page, '')), ''))
  returning id into v_id;
  return jsonb_build_object('ok', true, 'id', v_id);
end $$;
revoke all on function public.jules_demander_rh(integer, text, text, text, text) from public, anon, authenticated;
grant execute on function public.jules_demander_rh(integer, text, text, text, text) to service_role;

-- La RH prend en charge puis clôt (envoyee -> prise_en_charge -> traitee, ou envoyee -> traitee) ; jamais sa propre demande.
create or replace function public.jules_traiter_demande_rh(p_id uuid, p_statut text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare x public.jules_demandes_rh;
begin
  select * into x from public.jules_demandes_rh where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'JULES_DEMANDE_INTROUVABLE'); end if;
  if x.auteur_id = p_auteur then return jsonb_build_object('ok', false, 'code', 'JULES_DEMANDE_SOI'); end if;
  if not ((x.statut = 'envoyee' and p_statut in ('prise_en_charge', 'traitee')) or (x.statut = 'prise_en_charge' and p_statut = 'traitee')) then
    return jsonb_build_object('ok', false, 'code', 'JULES_DEMANDE_ETAT');
  end if;
  update public.jules_demandes_rh set statut = p_statut, maj_le = now(), traite_par = p_auteur, traite_par_libelle = p_libelle where id = p_id;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.jules_traiter_demande_rh(uuid, text, integer, text) from public, anon, authenticated;
grant execute on function public.jules_traiter_demande_rh(uuid, text, integer, text) to service_role;
