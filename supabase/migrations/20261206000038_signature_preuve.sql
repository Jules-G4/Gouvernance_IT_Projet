-- D-336 (RG-REC-146 à 149) : signature renforcée : code reçu par courriel (haché, 10 min, 5 essais), journal d'audit horodaté, acceptation conditionnée au code.
alter table public.signatures_offre add column if not exists code_empreinte text check (code_empreinte is null or char_length(code_empreinte) = 64);
alter table public.signatures_offre add column if not exists code_expire_le timestamptz;
alter table public.signatures_offre add column if not exists code_essais integer not null default 0;
alter table public.signatures_offre add column if not exists code_verifie_le timestamptz;

create table if not exists public.signatures_audit (
  id bigint generated always as identity primary key,
  signature_id uuid not null references public.signatures_offre(id) on delete cascade,
  evenement text not null check (evenement in ('code_envoye','code_faux','code_valide','code_bloque','signee','refusee')),
  a_le timestamptz not null default now(),
  visiteur text
);
create index if not exists signatures_audit_signature on public.signatures_audit (signature_id, a_le);
alter table public.signatures_audit enable row level security;

-- Enregistre un code (déjà haché) pour un lien en attente ; remet le compteur d'essais à zéro.
create or replace function public.rec_signature_code_emettre(p_empreinte_lien text, p_code_empreinte text, p_expire timestamptz, p_visiteur text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.signatures_offre;
begin
  select * into s from public.signatures_offre where empreinte_lien = p_empreinte_lien for update;
  if not found or s.statut <> 'en_attente' then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if s.expire_le < now() then return jsonb_build_object('ok', false, 'code', 'REC_SIGNATURE_EXPIREE'); end if;
  update public.signatures_offre set code_empreinte = p_code_empreinte, code_expire_le = p_expire, code_essais = 0, code_verifie_le = null where id = s.id;
  insert into public.signatures_audit (signature_id, evenement, visiteur) values (s.id, 'code_envoye', p_visiteur);
  return jsonb_build_object('ok', true);
end $$;

-- Vérifie le code saisi : 5 essais au plus, 10 minutes au plus ; un code juste ouvre une fenêtre de 30 minutes pour accepter.
create or replace function public.rec_signature_code_verifier(p_empreinte_lien text, p_code_empreinte text, p_visiteur text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.signatures_offre;
begin
  select * into s from public.signatures_offre where empreinte_lien = p_empreinte_lien for update;
  if not found or s.statut <> 'en_attente' then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if s.expire_le < now() then return jsonb_build_object('ok', false, 'code', 'REC_SIGNATURE_EXPIREE'); end if;
  if s.code_empreinte is null or s.code_expire_le is null or s.code_expire_le < now() then return jsonb_build_object('ok', false, 'code', 'REC_CODE_EXPIRE'); end if;
  if s.code_essais >= 5 then
    insert into public.signatures_audit (signature_id, evenement, visiteur) values (s.id, 'code_bloque', p_visiteur);
    return jsonb_build_object('ok', false, 'code', 'REC_CODE_BLOQUE');
  end if;
  if s.code_empreinte is distinct from p_code_empreinte then
    update public.signatures_offre set code_essais = code_essais + 1 where id = s.id;
    insert into public.signatures_audit (signature_id, evenement, visiteur) values (s.id, 'code_faux', p_visiteur);
    return jsonb_build_object('ok', false, 'code', 'REC_CODE_FAUX');
  end if;
  update public.signatures_offre set code_verifie_le = now(), code_empreinte = null where id = s.id;
  insert into public.signatures_audit (signature_id, evenement, visiteur) values (s.id, 'code_valide', p_visiteur);
  return jsonb_build_object('ok', true);
end $$;

-- Décision : l'acceptation exige un code valide de moins de 30 minutes ; chaque décision est ajoutée à l'audit.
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
  if p_decision = 'signee' and (s.code_verifie_le is null or s.code_verifie_le < now() - interval '30 minutes') then
    return jsonb_build_object('ok', false, 'code', 'REC_CODE_REQUIS'); end if;
  update public.signatures_offre set statut = p_decision, decide_le = now(), nom_saisi = left(btrim(coalesce(p_nom,'')), 100), empreinte_visiteur = p_visiteur where id = s.id;
  insert into public.signatures_audit (signature_id, evenement, visiteur) values (s.id, p_decision, p_visiteur);
  select * into c from public.candidatures where id = s.candidature_id;
  perform public.rec_journaliser('signature_donnee', null, 'Candidat', c.offre_id, s.candidature_id, null, p_decision);
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.rec_signature_code_emettre(text, text, timestamptz, text) from public, anon, authenticated;
revoke all on function public.rec_signature_code_verifier(text, text, text) from public, anon, authenticated;
revoke all on function public.rec_signature_decider(text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.rec_signature_code_emettre(text, text, timestamptz, text) to service_role;
grant execute on function public.rec_signature_code_verifier(text, text, text) to service_role;
grant execute on function public.rec_signature_decider(text, text, text, text, text) to service_role;
