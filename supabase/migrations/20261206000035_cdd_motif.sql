-- D-327 (RG-REC-139) : motif légal, dates et précision d'un CDD. Fichier IDEMPOTENT.
-- Le manager les saisit dans sa demande ; ils sont copiés sur l'offre à l'acceptation (ou à la liaison), le RH les complète.
-- Table SÉPARÉE de offres_emploi : aucune requête publique (carrières, candidats) ne peut les exposer. RLS fermée : accès par fonctions SQL (service_role).
create table if not exists public.cdd_informations (
  id         uuid primary key default gen_random_uuid(),
  demande_id uuid unique references public.demandes_recrutement(id) on delete cascade,
  offre_id   uuid unique references public.offres_emploi(id) on delete cascade,
  motif      text not null check (motif in ('REMPL_ABSENCE','REMPL_TEMPS_PARTIEL','REMPL_SUSPENSION','REMPL_DEPART_SUPPRESSION','ATTENTE_CDI',
                'ACCROISSEMENT','SAISONNIER','USAGE','REMPL_NON_SALARIE','REMPL_EXPLOITANT_AGRICOLE','OBJET_DEFINI','INSERTION','FORMATION')),
  date_debut date not null,
  date_fin   date,
  precision  text check (precision is null or char_length(precision) <= 255),
  modifie_le timestamptz not null default now(),
  check ((demande_id is null) <> (offre_id is null)),
  check (date_fin is null or date_fin >= date_debut)
);
alter table public.cdd_informations enable row level security;

create or replace function public.rec_demande_creer_cdd(p_manager integer, p_libelle text, p_v jsonb, p_cdd jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r jsonb;
begin
  r := public.rec_demande_creer(p_manager, p_libelle, p_v);
  if (r->>'ok')::boolean then
    insert into public.cdd_informations (demande_id, motif, date_debut, date_fin, precision)
    values ((r->>'id')::uuid, p_cdd->>'motif', (p_cdd->>'date_debut')::date, nullif(p_cdd->>'date_fin','')::date, nullif(btrim(p_cdd->>'precision'),''));
  end if;
  return r;
end $$;

-- Écriture par le RH sur l'offre (la vérification de propriété est faite côté serveur applicatif, comme pour rec_enregistrer_offre).
create or replace function public.rec_cdd_offre_ecrire(p_offre uuid, p_auteur integer, p_libelle text, p_cdd jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.offres_emploi;
begin
  select * into o from public.offres_emploi where id = p_offre for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if o.type_contrat is distinct from 'CDD' then return jsonb_build_object('ok', false, 'code', 'REC_CDD_CONTRAT'); end if;
  insert into public.cdd_informations (offre_id, motif, date_debut, date_fin, precision)
  values (p_offre, p_cdd->>'motif', (p_cdd->>'date_debut')::date, nullif(p_cdd->>'date_fin','')::date, nullif(btrim(p_cdd->>'precision'),''))
  on conflict (offre_id) do update set motif = excluded.motif, date_debut = excluded.date_debut, date_fin = excluded.date_fin,
    precision = excluded.precision, modifie_le = now();
  perform public.rec_journaliser('offre_modifiee', p_auteur, p_libelle, p_offre, null, null, null, 'cdd');
  return jsonb_build_object('ok', true);
end $$;

-- Copie de la demande vers l'offre dès qu'elles sont reliées (acceptation D-249 ou liaison D-252) : atomique, sans passer par l'application.
create or replace function public.rec_cdd_copier_vers_offre() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.offre_id is not null and new.offre_id is distinct from old.offre_id then
    insert into public.cdd_informations (offre_id, motif, date_debut, date_fin, precision)
    select new.offre_id, c.motif, c.date_debut, c.date_fin, c.precision from public.cdd_informations c where c.demande_id = new.id
    on conflict (offre_id) do nothing;
  end if;
  return new;
end $$;
drop trigger if exists cdd_copier_vers_offre on public.demandes_recrutement;
create trigger cdd_copier_vers_offre after update of offre_id on public.demandes_recrutement
  for each row execute function public.rec_cdd_copier_vers_offre();

revoke all on function public.rec_demande_creer_cdd(integer, text, jsonb, jsonb) from public, anon, authenticated;
revoke all on function public.rec_cdd_offre_ecrire(uuid, integer, text, jsonb) from public, anon, authenticated;
revoke all on function public.rec_cdd_copier_vers_offre() from public, anon, authenticated;
grant execute on function public.rec_demande_creer_cdd(integer, text, jsonb, jsonb) to service_role;
grant execute on function public.rec_cdd_offre_ecrire(uuid, integer, text, jsonb) to service_role;
grant execute on function public.rec_cdd_copier_vers_offre() to service_role;
