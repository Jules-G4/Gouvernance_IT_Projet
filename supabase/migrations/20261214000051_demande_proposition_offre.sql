-- D-422 (RG-REC-DEM-05) : le manager rédige l'offre dans sa demande (description, profil recherché, compétences, questions aux candidats).
-- À l'acceptation, l'offre brouillon est créée avec ces éléments ; le RH relit, garde, modifie ou retire chaque élément (dont chaque question), puis publie. Fichier IDEMPOTENT.
alter table public.demandes_recrutement add column if not exists proposition jsonb check (proposition is null or jsonb_typeof(proposition) = 'object');

-- Enregistre la proposition du manager sur SA demande en attente (la base revérifie les bornes ; le serveur a déjà nettoyé les valeurs).
create or replace function public.rec_demande_proposer(p_id uuid, p_manager integer, p_prop jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare d public.demandes_recrutement;
begin
  select * into d from public.demandes_recrutement where id = p_id and id_manager = p_manager for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if d.statut <> 'en_attente' then return jsonb_build_object('ok', false, 'code', 'REC_DEMANDE_TRAITEE'); end if;
  if p_prop is null or jsonb_typeof(p_prop) <> 'object'
     or char_length(coalesce(p_prop->>'description', '')) > 2000 or char_length(coalesce(p_prop->>'profil', '')) > 2000
     or jsonb_typeof(coalesce(p_prop->'competences', '[]'::jsonb)) <> 'array' or jsonb_array_length(coalesce(p_prop->'competences', '[]'::jsonb)) > 20
     or jsonb_typeof(coalesce(p_prop->'questions', '[]'::jsonb)) <> 'array' or jsonb_array_length(coalesce(p_prop->'questions', '[]'::jsonb)) > 5 then
    return jsonb_build_object('ok', false, 'code', 'REC_DEMANDE_VALEUR');
  end if;
  update public.demandes_recrutement set proposition = p_prop where id = p_id;
  return jsonb_build_object('ok', true);
end $$;

-- Acceptation : l'offre brouillon reprend la proposition du manager (textes et questions) ; la justification interne n'est toujours PAS recopiée.
create or replace function public.rec_demande_decider(p_id uuid, p_decision text, p_motif text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare d public.demandes_recrutement; v_offre uuid; x jsonb; i integer := 0; v_comp text[];
begin
  select * into d from public.demandes_recrutement where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if p_decision not in ('acceptee','refusee') or d.statut <> 'en_attente' then return jsonb_build_object('ok', false, 'code', 'REC_DEMANDE_TRAITEE'); end if;
  if p_decision = 'refusee' and char_length(btrim(coalesce(p_motif, ''))) < 3 then return jsonb_build_object('ok', false, 'code', 'REC_MOTIF_DEMANDE'); end if;
  if p_decision = 'acceptee' then
    select coalesce(array(select jsonb_array_elements_text(coalesce(d.proposition->'competences', '[]'::jsonb))), '{}') into v_comp;
    insert into public.offres_emploi (intitule, code_service, type_contrat, id_manager, cree_par, description, profil_recherche, competences)
    values (d.intitule, d.code_service, d.type_contrat, d.id_manager, p_auteur, nullif(btrim(coalesce(d.proposition->>'description', '')), ''), nullif(btrim(coalesce(d.proposition->>'profil', '')), ''), v_comp)
    returning id into v_offre;
    for x in select * from jsonb_array_elements(coalesce(d.proposition->'questions', '[]'::jsonb)) loop
      i := i + 1;
      insert into public.offre_questions (offre_id, rang, libelle, genre, options, obligatoire)
      values (v_offre, i, trim(x->>'libelle'), x->>'genre',
              case when x->>'genre' in ('choix','choix_multiple') then (select jsonb_agg(trim(e #>> '{}')) from jsonb_array_elements(x->'options') e) else '[]'::jsonb end,
              coalesce((x->>'obligatoire')::boolean, false));
    end loop;
    perform public.rec_journaliser('offre_creee', p_auteur, p_libelle, v_offre, null, null, null, 'depuis une demande de recrutement');
  end if;
  update public.demandes_recrutement set statut = p_decision, motif_decision = nullif(btrim(coalesce(p_motif, '')), ''), decide_par = p_auteur, decide_le = now(), offre_id = v_offre where id = p_id;
  perform public.rec_journaliser('demande_' || p_decision, p_auteur, p_libelle, v_offre, null, 'en_attente', p_decision, null);
  return jsonb_build_object('ok', true, 'offre_id', v_offre);
end $$;

revoke all on function public.rec_demande_proposer(uuid, integer, jsonb) from public, anon, authenticated;
grant execute on function public.rec_demande_proposer(uuid, integer, jsonb) to service_role;
revoke all on function public.rec_demande_decider(uuid, text, text, integer, text) from public, anon, authenticated;
grant execute on function public.rec_demande_decider(uuid, text, text, integer, text) to service_role;
