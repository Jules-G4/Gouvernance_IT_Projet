-- D-645 : numéro lisible et immuable des offres (OFF-AAAA-NNNN) et des candidatures (CAN-AAAA-NNNN).
-- Migration ADDITIVE et idempotente : aucune donnée supprimée. Le numéro est généré par la base (compteur par type et par année,
-- incrément atomique donc sûr en concurrence), rétro-rempli dans l'ordre de création, unique et non modifiable.
-- Le numéro ne contient aucune donnée personnelle.

-- 1. Compteurs (un par type et par année). Table interne : aucune lecture ni écriture côté navigateur.
create table if not exists public.compteurs_numero (
  type text not null check (type in ('OFF','CAN')),
  annee integer not null check (annee between 2000 and 2999),
  derniere_valeur integer not null default 0 check (derniere_valeur >= 0),
  primary key (type, annee)
);
alter table public.compteurs_numero enable row level security;
revoke all on public.compteurs_numero from anon, authenticated;

-- 2. Prochain numéro : insertion ou incrément atomique du compteur, puis mise en forme (4 chiffres minimum).
create or replace function public.prochain_numero(p_type text, p_annee integer)
returns text language plpgsql security definer set search_path = public as $$
declare v integer;
begin
  insert into public.compteurs_numero (type, annee, derniere_valeur) values (p_type, p_annee, 1)
  on conflict (type, annee) do update set derniere_valeur = public.compteurs_numero.derniere_valeur + 1
  returning derniere_valeur into v;
  return p_type || '-' || p_annee || '-' || lpad(v::text, 4, '0');
end $$;
revoke all on function public.prochain_numero(text, integer) from public, anon, authenticated;

-- 3. Colonnes (nullables le temps du rétro-remplissage).
alter table public.offres_emploi add column if not exists numero text;
alter table public.candidatures add column if not exists numero text;

-- 4. Déclencheurs : numéro attribué à l'insertion, jamais modifiable ensuite.
create or replace function public.numero_attribuer_offre() returns trigger language plpgsql as $$
begin
  new.numero := public.prochain_numero('OFF', extract(year from coalesce(new.cree_le, now()))::integer);
  return new;
end $$;
create or replace function public.numero_attribuer_candidature() returns trigger language plpgsql as $$
begin
  new.numero := public.prochain_numero('CAN', extract(year from coalesce(new.cree_le, now()))::integer);
  return new;
end $$;
create or replace function public.numero_immuable() returns trigger language plpgsql as $$
begin
  if new.numero is distinct from old.numero and old.numero is not null then
    raise exception 'Le numéro est immuable' using errcode = 'P0001';
  end if;
  return new;
end $$;

drop trigger if exists rec_numero_offre on public.offres_emploi;
create trigger rec_numero_offre before insert on public.offres_emploi for each row execute function public.numero_attribuer_offre();
drop trigger if exists rec_numero_candidature on public.candidatures;
create trigger rec_numero_candidature before insert on public.candidatures for each row execute function public.numero_attribuer_candidature();
drop trigger if exists rec_numero_offre_immuable on public.offres_emploi;
create trigger rec_numero_offre_immuable before update on public.offres_emploi for each row execute function public.numero_immuable();
drop trigger if exists rec_numero_candidature_immuable on public.candidatures;
create trigger rec_numero_candidature_immuable before update on public.candidatures for each row execute function public.numero_immuable();

-- 4 bis. Protection des offres : l'attribution d'un numéro VIDE (rétro-remplissage) est le seul changement admis sur une offre figée ; le reste est inchangé.
create or replace function public.rec_proteger_offre()
returns trigger language plpgsql as $$
begin
  if old.numero is null and new.numero is not null and (to_jsonb(new) - 'numero') = (to_jsonb(old) - 'numero') then return new; end if;
  if old.statut in ('pourvue','annulee') then
    if new.statut = 'publiee' and current_setting('jules.rouverture', true) = '1' then return new; end if;
    raise exception 'Offre figée.';
  end if;
  if old.statut = 'publiee' and new.statut = 'brouillon' then raise exception 'Dépublication interdite.'; end if;
  if old.date_publication is not null and new.date_publication is distinct from old.date_publication then
    raise exception 'Date de publication non modifiable.';
  end if;
  return new;
end $$;

-- 5. Rétro-remplissage dans l'ordre de création (seulement les lignes sans numéro : rejouable sans effet).
do $$
declare r record;
begin
  for r in select id, cree_le from public.offres_emploi where numero is null order by cree_le, id loop
    update public.offres_emploi set numero = public.prochain_numero('OFF', extract(year from r.cree_le)::integer) where id = r.id;
  end loop;
  for r in select id, cree_le from public.candidatures where numero is null order by cree_le, id loop
    update public.candidatures set numero = public.prochain_numero('CAN', extract(year from r.cree_le)::integer) where id = r.id;
  end loop;
end $$;

-- 6. Contraintes : obligatoire, unique, format.
alter table public.offres_emploi alter column numero set not null;
alter table public.candidatures alter column numero set not null;
create unique index if not exists offres_emploi_numero_uniq on public.offres_emploi (numero);
create unique index if not exists candidatures_numero_uniq on public.candidatures (numero);
do $$ begin
  alter table public.offres_emploi add constraint offres_emploi_numero_format check (numero ~ '^OFF-[0-9]{4}-[0-9]{4,}$');
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.candidatures add constraint candidatures_numero_format check (numero ~ '^CAN-[0-9]{4}-[0-9]{4,}$');
exception when duplicate_object then null; end $$;
