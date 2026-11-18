-- M2 (recette locale module B) : une offre Publiée ne peut pas perdre ses champs obligatoires ni son manager (RG-REC-01, RG-REC-06).
create or replace function public.rec_enregistrer_offre(p_id uuid, p_v jsonb, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.offres_emploi; nouveau_id uuid;
        comp text[];
begin
  comp := coalesce((select array_agg(x) from jsonb_array_elements_text(coalesce(p_v->'competences', '[]'::jsonb)) x), '{}');
  if p_id is null then
    insert into public.offres_emploi (intitule, code_service, type_contrat, niveau_classification, description, profil_recherche,
                                      competences, poste_reference, id_manager, date_cloture, cree_par)
    values (p_v->>'intitule', p_v->>'code_service', p_v->>'type_contrat', p_v->>'niveau_classification', p_v->>'description',
            p_v->>'profil_recherche', comp, p_v->>'poste_reference', nullif(p_v->>'id_manager','')::integer,
            nullif(p_v->>'date_cloture','')::date, p_auteur)
    returning id into nouveau_id;
    perform public.rec_journaliser('offre_creee', p_auteur, p_libelle, nouveau_id, null);
    return jsonb_build_object('ok', true, 'id', nouveau_id);
  end if;
  select * into o from public.offres_emploi where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if o.statut in ('pourvue','annulee') then return jsonb_build_object('ok', false, 'code', 'REC_OFFRE_FIGEE'); end if;
  -- RG-REC-01 pt 2 et RG-REC-06 : une offre Publiée garde ses champs obligatoires et un manager actif
  if o.statut = 'publiee' then
    if coalesce(trim(p_v->>'intitule'), '') = '' or coalesce(p_v->>'code_service', '') = '' or coalesce(p_v->>'type_contrat', '') = ''
       or coalesce(p_v->>'niveau_classification', '') = '' or coalesce(trim(p_v->>'description'), '') = ''
       or coalesce(trim(p_v->>'profil_recherche'), '') = '' or cardinality(comp) = 0
       or nullif(p_v->>'id_manager','') is null or nullif(p_v->>'date_cloture','') is null then
      return jsonb_build_object('ok', false, 'code', 'REC_CHAMPS_MANQUANTS');
    end if;
    if not exists (select 1 from public.collaborateurs c where c.id_collaborateur = nullif(p_v->>'id_manager','')::integer and c.profil_acces = 'MANAGER'
                   and public.est_actif(c.date_embauche, c.date_fin_contrat)) then
      return jsonb_build_object('ok', false, 'code', 'REC_MANAGER_INVALIDE');
    end if;
  end if;
  update public.offres_emploi set
    intitule = p_v->>'intitule', code_service = p_v->>'code_service', type_contrat = p_v->>'type_contrat',
    niveau_classification = p_v->>'niveau_classification', description = p_v->>'description',
    profil_recherche = p_v->>'profil_recherche', competences = comp, poste_reference = p_v->>'poste_reference',
    id_manager = nullif(p_v->>'id_manager','')::integer, date_cloture = nullif(p_v->>'date_cloture','')::date,
    modifie_le = now()
  where id = p_id;
  perform public.rec_journaliser('offre_modifiee', p_auteur, p_libelle, p_id, null, o.date_cloture::text, p_v->>'date_cloture',
                                 case when o.code_service is distinct from p_v->>'code_service' then 'service '||coalesce(o.code_service,'-')||' > '||coalesce(p_v->>'code_service','-') end);
  if o.id_manager is distinct from nullif(p_v->>'id_manager','')::integer then
    perform public.rec_journaliser('offre_reaffectee', p_auteur, p_libelle, p_id, null, o.id_manager::text, p_v->>'id_manager');
  end if;
  return jsonb_build_object('ok', true, 'id', p_id);
end $$;
