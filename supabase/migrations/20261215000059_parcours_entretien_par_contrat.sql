-- D-491 (RG-REC-161 à 164) : parcours d'entretiens par offre, mémorisable par type de contrat.
-- Les colonnes du Kanban restent fixes (Nouveau, Présélectionné, Entretien planifié, Offre envoyée, Intégré, Refusé : non supprimables) ;
-- seul le nombre et le nom des entretiens dans « Entretien planifié » varient (1 à 5). Sans parcours enregistré : un seul entretien (comportement actuel).
-- Fichier IDEMPOTENT, NON destructif.
alter table public.offres_emploi add column if not exists etapes_entretien text[];
alter table public.offres_emploi drop constraint if exists offres_emploi_etapes_entretien_check;
alter table public.offres_emploi add constraint offres_emploi_etapes_entretien_check check (etapes_entretien is null or cardinality(etapes_entretien) between 1 and 5);
alter table public.candidatures add column if not exists etape_entretien smallint not null default 1 check (etape_entretien between 1 and 5);

create table if not exists public.parcours_contrat (
  type_contrat text primary key,
  etapes       text[] not null check (cardinality(etapes) between 1 and 5),
  modifie_par  integer,
  modifie_le   timestamptz not null default now()
);
alter table public.parcours_contrat enable row level security; -- aucune policy : lecture et écriture par le serveur uniquement (service_role)

-- Une candidature qui entre dans « Entretien planifié » repart au premier entretien du parcours.
create or replace function public.rec_etape_entretien_init() returns trigger language plpgsql as $$
begin
  if new.colonne = 'Entretien planifié' and old.colonne is distinct from new.colonne then new.etape_entretien := 1; end if;
  return new;
end $$;
revoke all on function public.rec_etape_entretien_init() from public, anon, authenticated;
grant execute on function public.rec_etape_entretien_init() to service_role;
drop trigger if exists rec_etape_entretien_init on public.candidatures;
create trigger rec_etape_entretien_init before update of colonne on public.candidatures for each row execute function public.rec_etape_entretien_init();

create or replace function public.rec_enregistrer_parcours_offre(p_offre uuid, p_etapes text[], p_memoriser boolean, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.offres_emploi; e text; n integer;
begin
  select * into o from public.offres_emploi where id = p_offre for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  n := coalesce(cardinality(p_etapes), 0);
  if n < 1 or n > 5 then return jsonb_build_object('ok', false, 'code', 'REC_PARCOURS_VALEUR'); end if;
  foreach e in array p_etapes loop
    if e is null or char_length(btrim(e)) < 1 or char_length(e) > 40 then return jsonb_build_object('ok', false, 'code', 'REC_PARCOURS_VALEUR'); end if;
  end loop;
  -- on ne retire pas un entretien où se trouvent des candidatures : elles doivent d'abord être déplacées
  if exists (select 1 from public.candidatures c where c.offre_id = p_offre and c.colonne = 'Entretien planifié' and c.etape_entretien > n) then
    return jsonb_build_object('ok', false, 'code', 'REC_PARCOURS_OCCUPE');
  end if;
  update public.offres_emploi set etapes_entretien = p_etapes where id = p_offre;
  if p_memoriser and o.type_contrat is not null then
    insert into public.parcours_contrat(type_contrat, etapes, modifie_par, modifie_le) values (o.type_contrat, p_etapes, p_auteur, now())
    on conflict (type_contrat) do update set etapes = excluded.etapes, modifie_par = excluded.modifie_par, modifie_le = now();
  end if;
  perform public.rec_journaliser('offre_modifiee', p_auteur, p_libelle, p_offre, null, array_to_string(coalesce(o.etapes_entretien, array['(défaut)']), ' > '), array_to_string(p_etapes, ' > '));
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_enregistrer_parcours_offre(uuid, text[], boolean, integer, text) from public, anon, authenticated;
grant execute on function public.rec_enregistrer_parcours_offre(uuid, text[], boolean, integer, text) to service_role;

-- Changement d'entretien d'une candidature déjà en « Entretien planifié » (RH, ou manager de l'offre : droit relu côté serveur)
create or replace function public.rec_changer_etape_entretien(p_carte uuid, p_etape integer, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.candidatures; o public.offres_emploi; n integer;
begin
  select * into c from public.candidatures where id = p_carte for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  select * into o from public.offres_emploi where id = c.offre_id;
  if o.statut <> 'publiee' then return jsonb_build_object('ok', false, 'code', 'REC_OFFRE_FERMEE'); end if;
  if c.colonne <> 'Entretien planifié' then return jsonb_build_object('ok', false, 'code', 'REC_ERREUR'); end if;
  n := coalesce(cardinality(o.etapes_entretien), 1);
  if p_etape is null or p_etape < 1 or p_etape > n then return jsonb_build_object('ok', false, 'code', 'REC_PARCOURS_VALEUR'); end if;
  update public.candidatures set etape_entretien = p_etape where id = p_carte;
  perform public.rec_journaliser('mouvement', p_auteur, p_libelle, c.offre_id, p_carte, 'entretien ' || c.etape_entretien, 'entretien ' || p_etape);
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_changer_etape_entretien(uuid, integer, integer, text) from public, anon, authenticated;
grant execute on function public.rec_changer_etape_entretien(uuid, integer, integer, text) to service_role;
