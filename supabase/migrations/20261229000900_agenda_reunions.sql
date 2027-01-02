-- D-693 (RG-CAL-06 à 13, 18) : réunions, invitations et salles de l'agenda commun. Fichier IDEMPOTENT. Aucune table d'un autre module n'est modifiée.
-- RLS sans policy : aucun accès direct ; écritures par les fonctions ci-dessous, appelées par le serveur après relecture de la session.

create table if not exists public.agenda_salles (
  nom text primary key check (char_length(nom) between 1 and 60)
);
alter table public.agenda_salles enable row level security;
insert into public.agenda_salles (nom) values ('Salle Atlas'), ('Salle Boréale'), ('Salle Cyprès'), ('Salle Dune') on conflict do nothing;

create table if not exists public.agenda_reunions (
  id              uuid primary key default gen_random_uuid(),
  organisateur_id integer not null,
  titre           text not null check (char_length(titre) between 1 and 100),
  jour            date not null,
  debut           time not null,
  fin             time not null check (fin > debut),
  salle           text references public.agenda_salles(nom),
  autre_lieu      text check (autre_lieu is null or char_length(autre_lieu) <= 100),
  description     text check (description is null or char_length(description) <= 255),
  annulee_le      timestamptz,
  cree_le         timestamptz not null default now(),
  modifie_le      timestamptz not null default now(),
  check (salle is null or autre_lieu is null)
);
alter table public.agenda_reunions enable row level security;
create index if not exists agenda_reunions_org_idx on public.agenda_reunions (organisateur_id, jour);
create index if not exists agenda_reunions_salle_idx on public.agenda_reunions (salle, jour);

create table if not exists public.agenda_invitations (
  reunion_id       uuid not null references public.agenda_reunions(id) on delete cascade,
  collaborateur_id integer not null,
  reponse          text not null default 'en_attente' check (reponse in ('en_attente','acceptee','refusee')),
  repondu_le       timestamptz,
  primary key (reunion_id, collaborateur_id)
);
alter table public.agenda_invitations enable row level security;
create index if not exists agenda_invitations_personne_idx on public.agenda_invitations (collaborateur_id);

-- Journal (RG-CAL-18) : jamais de titre, de description, de lieu ni de nom.
create table if not exists public.agenda_journal (
  id         bigint generated always as identity primary key,
  reunion_id uuid not null,
  evenement  text not null check (evenement in ('creee','modifiee','annulee','repondue')),
  auteur_id  integer not null,
  le         timestamptz not null default now()
);
alter table public.agenda_journal enable row level security;

create or replace function public.agenda_enregistrer(p_id uuid, p_organisateur integer, p_titre text, p_jour date, p_debut time, p_fin time,
  p_salle text, p_autre text, p_description text, p_invites integer[])
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  r public.agenda_reunions;
  invites integer[] := coalesce((select array_agg(distinct x) from unnest(p_invites) x where x is not null and x <> p_organisateur), '{}');
  maintenant timestamp := now() at time zone 'Europe/Paris';
  bouge boolean := false;
  nid uuid := p_id;
begin
  if not exists (select 1 from public.collaborateurs where id_collaborateur = p_organisateur and public.est_actif(date_embauche, date_fin_contrat)) then
    return jsonb_build_object('ok', false, 'code', 'AGENDA_INTROUVABLE');
  end if;
  if p_id is not null then
    select * into r from public.agenda_reunions where id = p_id and organisateur_id = p_organisateur for update;
    if not found then return jsonb_build_object('ok', false, 'code', 'AGENDA_INTROUVABLE'); end if;
    if r.annulee_le is not null then return jsonb_build_object('ok', false, 'code', 'AGENDA_ANNULEE'); end if;
    if r.jour + r.debut <= maintenant then return jsonb_build_object('ok', false, 'code', 'AGENDA_COMMENCEE'); end if;
    bouge := r.jour <> p_jour or r.debut <> p_debut or r.fin <> p_fin;
  end if;
  if char_length(coalesce(trim(p_titre), '')) not between 1 and 100 then return jsonb_build_object('ok', false, 'code', 'AGENDA_TITRE'); end if;
  if p_jour is null or p_debut is null or p_fin is null or p_jour > date '2027-12-31' or p_jour + p_debut <= maintenant then
    return jsonb_build_object('ok', false, 'code', 'AGENDA_DATE');
  end if;
  if p_fin <= p_debut or extract(epoch from p_debut)::numeric % 900 <> 0 or extract(epoch from p_fin)::numeric % 900 <> 0 then
    return jsonb_build_object('ok', false, 'code', 'AGENDA_HORAIRE');
  end if;
  if (p_salle is not null and p_autre is not null) or char_length(coalesce(p_autre, '')) > 100 or char_length(coalesce(p_description, '')) > 255
     or (p_salle is not null and not exists (select 1 from public.agenda_salles where nom = p_salle)) then
    return jsonb_build_object('ok', false, 'code', 'AGENDA_VALEUR');
  end if;
  if cardinality(invites) > 30 then return jsonb_build_object('ok', false, 'code', 'AGENDA_TROP'); end if;
  -- seules les personnes AJOUTÉES doivent être actives : un invité parti ne bloque pas la modification
  if exists (select 1 from unnest(invites) x
              where not exists (select 1 from public.agenda_invitations i where i.reunion_id = p_id and i.collaborateur_id = x)
                and not exists (select 1 from public.collaborateurs c where c.id_collaborateur = x and public.est_actif(c.date_embauche, c.date_fin_contrat))) then
    return jsonb_build_object('ok', false, 'code', 'AGENDA_INVITE');
  end if;
  if p_salle is not null then
    perform pg_advisory_xact_lock(hashtext('agenda:' || p_salle || ':' || p_jour::text));
    if exists (select 1 from public.agenda_reunions x where x.salle = p_salle and x.jour = p_jour and x.annulee_le is null
                 and x.id is distinct from p_id and x.debut < p_fin and p_debut < x.fin) then
      return jsonb_build_object('ok', false, 'code', 'AGENDA_SALLE_OCCUPEE');
    end if;
  end if;
  if p_id is null then
    delete from public.agenda_reunions where jour < (maintenant::date - interval '12 months');
    delete from public.agenda_journal where le < now() - interval '12 months';
    insert into public.agenda_reunions (organisateur_id, titre, jour, debut, fin, salle, autre_lieu, description)
      values (p_organisateur, trim(p_titre), p_jour, p_debut, p_fin, p_salle, nullif(trim(p_autre), ''), nullif(trim(p_description), ''))
      returning id into nid;
  else
    update public.agenda_reunions set titre = trim(p_titre), jour = p_jour, debut = p_debut, fin = p_fin, salle = p_salle,
      autre_lieu = nullif(trim(p_autre), ''), description = nullif(trim(p_description), ''), modifie_le = now() where id = p_id;
    delete from public.agenda_invitations where reunion_id = p_id and not (collaborateur_id = any(invites));
    if bouge then update public.agenda_invitations set reponse = 'en_attente', repondu_le = null where reunion_id = p_id; end if;
  end if;
  insert into public.agenda_invitations (reunion_id, collaborateur_id) select nid, x from unnest(invites) x on conflict do nothing;
  insert into public.agenda_journal (reunion_id, evenement, auteur_id) values (nid, case when p_id is null then 'creee' else 'modifiee' end, p_organisateur);
  return jsonb_build_object('ok', true, 'id', nid);
end $$;

create or replace function public.agenda_annuler(p_id uuid, p_auteur integer)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r public.agenda_reunions;
begin
  select * into r from public.agenda_reunions where id = p_id and organisateur_id = p_auteur for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'AGENDA_INTROUVABLE'); end if;
  if r.annulee_le is not null then return jsonb_build_object('ok', false, 'code', 'AGENDA_ANNULEE'); end if;
  if r.jour + r.debut <= now() at time zone 'Europe/Paris' then return jsonb_build_object('ok', false, 'code', 'AGENDA_COMMENCEE'); end if;
  update public.agenda_reunions set annulee_le = now(), modifie_le = now() where id = p_id;
  insert into public.agenda_journal (reunion_id, evenement, auteur_id) values (p_id, 'annulee', p_auteur);
  return jsonb_build_object('ok', true, 'id', p_id);
end $$;

create or replace function public.agenda_repondre(p_id uuid, p_auteur integer, p_reponse text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r public.agenda_reunions;
begin
  select x.* into r from public.agenda_reunions x join public.agenda_invitations i on i.reunion_id = x.id
   where x.id = p_id and i.collaborateur_id = p_auteur for update of x;
  if not found or p_reponse not in ('acceptee','refusee') then return jsonb_build_object('ok', false, 'code', 'AGENDA_INTROUVABLE'); end if;
  if r.annulee_le is not null then return jsonb_build_object('ok', false, 'code', 'AGENDA_ANNULEE'); end if;
  if r.jour + r.debut <= now() at time zone 'Europe/Paris' then return jsonb_build_object('ok', false, 'code', 'AGENDA_COMMENCEE'); end if;
  update public.agenda_invitations set reponse = p_reponse, repondu_le = now() where reunion_id = p_id and collaborateur_id = p_auteur;
  insert into public.agenda_journal (reunion_id, evenement, auteur_id) values (p_id, 'repondue', p_auteur);
  return jsonb_build_object('ok', true, 'id', p_id);
end $$;

revoke all on function public.agenda_enregistrer(uuid, integer, text, date, time, time, text, text, text, integer[]) from public, anon, authenticated;
grant execute on function public.agenda_enregistrer(uuid, integer, text, date, time, time, text, text, text, integer[]) to service_role;
revoke all on function public.agenda_annuler(uuid, integer) from public, anon, authenticated;
grant execute on function public.agenda_annuler(uuid, integer) to service_role;
revoke all on function public.agenda_repondre(uuid, integer, text) from public, anon, authenticated;
grant execute on function public.agenda_repondre(uuid, integer, text) to service_role;
