-- D-337 (RG-REC-150) : le code de confirmation par courriel devient une option choisie par le RH à chaque demande de signature (désactivé par défaut côté écran).
-- La colonne vaut « vrai » par défaut : une demande créée avant cette migration, ou dont l'option n'a pas pu être enregistrée, garde l'exigence du code (comportement le plus sûr).
alter table public.signatures_offre add column if not exists code_requis boolean not null default true;

create or replace function public.rec_signature_decider(p_empreinte_lien text, p_decision text, p_nom text, p_empreinte_doc text, p_visiteur text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.signatures_offre; c public.candidatures;
begin
  select * into s from public.signatures_offre where empreinte_lien = p_empreinte_lien for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if s.statut <> 'en_attente' then return jsonb_build_object('ok', false, 'code', 'REC_SIGNATURE_DEJA'); end if;
  if s.expire_le < now() then return jsonb_build_object('ok', false, 'code', 'REC_SIGNATURE_EXPIREE'); end if;
  if p_decision not in ('signee','refusee') then return jsonb_build_object('ok', false, 'code', 'REC_ERREUR'); end if;
  if p_decision = 'signee' and (p_empreinte_doc is distinct from s.empreinte_document or char_length(btrim(coalesce(p_nom,''))) < 3) then
    return jsonb_build_object('ok', false, 'code', 'REC_SIGNATURE_EXPIREE'); end if;
  if p_decision = 'signee' and s.code_requis and (s.code_verifie_le is null or s.code_verifie_le < now() - interval '30 minutes') then
    return jsonb_build_object('ok', false, 'code', 'REC_CODE_REQUIS'); end if;
  update public.signatures_offre set statut = p_decision, decide_le = now(), nom_saisi = left(btrim(coalesce(p_nom,'')), 100), empreinte_visiteur = p_visiteur where id = s.id;
  insert into public.signatures_audit (signature_id, evenement, visiteur) values (s.id, p_decision, p_visiteur);
  select * into c from public.candidatures where id = s.candidature_id;
  perform public.rec_journaliser('signature_donnee', null, 'Candidat', c.offre_id, s.candidature_id, null, p_decision);
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.rec_signature_decider(text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.rec_signature_decider(text, text, text, text, text) to service_role;
