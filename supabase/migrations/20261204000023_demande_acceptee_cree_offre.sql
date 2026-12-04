-- D-249 : accepter une demande de recrutement crée l'offre en brouillon avec les informations du manager ; le RH la complète. Fichier IDEMPOTENT.
alter table public.demandes_recrutement add column if not exists offre_id uuid references public.offres_emploi(id);

create or replace function public.rec_demande_decider(p_id uuid, p_decision text, p_motif text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare d public.demandes_recrutement; v_offre uuid;
begin
  select * into d from public.demandes_recrutement where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if p_decision not in ('acceptee','refusee') or d.statut <> 'en_attente' then return jsonb_build_object('ok', false, 'code', 'REC_DEMANDE_TRAITEE'); end if;
  if p_decision = 'refusee' and char_length(btrim(coalesce(p_motif, ''))) < 3 then return jsonb_build_object('ok', false, 'code', 'REC_MOTIF_DEMANDE'); end if;
  if p_decision = 'acceptee' then
    -- offre en brouillon, créée par le RH qui accepte (il la gère) ; la justification interne n'est PAS recopiée dans le texte public de l'offre
    insert into public.offres_emploi (intitule, code_service, type_contrat, id_manager, cree_par)
    values (d.intitule, d.code_service, d.type_contrat, d.id_manager, p_auteur) returning id into v_offre;
    perform public.rec_journaliser('offre_creee', p_auteur, p_libelle, v_offre, null, null, null, 'depuis une demande de recrutement');
  end if;
  update public.demandes_recrutement set statut = p_decision, motif_decision = nullif(btrim(coalesce(p_motif, '')), ''), decide_par = p_auteur, decide_le = now(), offre_id = v_offre where id = p_id;
  perform public.rec_journaliser('demande_' || p_decision, p_auteur, p_libelle, v_offre, null, 'en_attente', p_decision, null);
  return jsonb_build_object('ok', true, 'offre_id', v_offre);
end $$;
revoke all on function public.rec_demande_decider(uuid, text, text, integer, text) from public, anon, authenticated;
grant execute on function public.rec_demande_decider(uuid, text, text, integer, text) to service_role;
