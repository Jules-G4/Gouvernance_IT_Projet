-- D-428 (RG-REC-139 bis) : salarié remplacé d'un CDD de remplacement (choisi dans une liste limitée à l'équipe du manager). Fichier IDEMPOTENT.
-- Stocké dans cdd_informations (table séparée, RLS fermée : jamais visible des candidats). Copié de la demande vers l'offre par le trigger existant.
alter table public.cdd_informations add column if not exists salarie_remplace integer references public.collaborateurs(id_collaborateur);

create or replace function public.rec_demande_creer_cdd(p_manager integer, p_libelle text, p_v jsonb, p_cdd jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r jsonb;
begin
  if p_cdd->>'motif' in ('REMPL_ABSENCE','REMPL_TEMPS_PARTIEL','REMPL_SUSPENSION') and nullif(p_cdd->>'salarie_remplace','') is null then
    return jsonb_build_object('ok', false, 'code', 'REC_CDD_SALARIE');
  end if;
  r := public.rec_demande_creer(p_manager, p_libelle, p_v);
  if (r->>'ok')::boolean then
    insert into public.cdd_informations (demande_id, motif, date_debut, date_fin, precision, salarie_remplace)
    values ((r->>'id')::uuid, p_cdd->>'motif', (p_cdd->>'date_debut')::date, nullif(p_cdd->>'date_fin','')::date, nullif(btrim(p_cdd->>'precision'),''), nullif(p_cdd->>'salarie_remplace','')::integer);
  end if;
  return r;
end $$;

create or replace function public.rec_cdd_offre_ecrire(p_offre uuid, p_auteur integer, p_libelle text, p_cdd jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.offres_emploi;
begin
  select * into o from public.offres_emploi where id = p_offre for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if o.type_contrat is distinct from 'CDD' then return jsonb_build_object('ok', false, 'code', 'REC_CDD_CONTRAT'); end if;
  if p_cdd->>'motif' in ('REMPL_ABSENCE','REMPL_TEMPS_PARTIEL','REMPL_SUSPENSION') and nullif(p_cdd->>'salarie_remplace','') is null then
    return jsonb_build_object('ok', false, 'code', 'REC_CDD_SALARIE');
  end if;
  insert into public.cdd_informations (offre_id, motif, date_debut, date_fin, precision, salarie_remplace)
  values (p_offre, p_cdd->>'motif', (p_cdd->>'date_debut')::date, nullif(p_cdd->>'date_fin','')::date, nullif(btrim(p_cdd->>'precision'),''), nullif(p_cdd->>'salarie_remplace','')::integer)
  on conflict (offre_id) do update set motif = excluded.motif, date_debut = excluded.date_debut, date_fin = excluded.date_fin,
    precision = excluded.precision, salarie_remplace = excluded.salarie_remplace, modifie_le = now();
  perform public.rec_journaliser('offre_modifiee', p_auteur, p_libelle, p_offre, null, null, null, 'cdd');
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.rec_cdd_copier_vers_offre() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.offre_id is not null and new.offre_id is distinct from old.offre_id then
    insert into public.cdd_informations (offre_id, motif, date_debut, date_fin, precision, salarie_remplace)
    select new.offre_id, c.motif, c.date_debut, c.date_fin, c.precision, c.salarie_remplace from public.cdd_informations c where c.demande_id = new.id
    on conflict (offre_id) do nothing;
  end if;
  return new;
end $$;

revoke all on function public.rec_demande_creer_cdd(integer, text, jsonb, jsonb) from public, anon, authenticated;
revoke all on function public.rec_cdd_offre_ecrire(uuid, integer, text, jsonb) from public, anon, authenticated;
revoke all on function public.rec_cdd_copier_vers_offre() from public, anon, authenticated;
grant execute on function public.rec_demande_creer_cdd(integer, text, jsonb, jsonb) to service_role;
grant execute on function public.rec_cdd_offre_ecrire(uuid, integer, text, jsonb) to service_role;
grant execute on function public.rec_cdd_copier_vers_offre() to service_role;
