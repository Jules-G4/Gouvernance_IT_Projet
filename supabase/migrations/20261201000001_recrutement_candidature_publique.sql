-- Recrutement, lot D : candidature depuis la page publique d'une offre (RG-REC-57 à 59).
-- Seule la route serveur appelle cette fonction (clé de service). Le navigateur n'écrit jamais directement dans la base.

alter table public.candidatures add column if not exists info_rgpd_le timestamptz;   -- information lue avant envoi (obligatoire)
alter table public.candidatures add column if not exists accord_vivier_le timestamptz; -- case facultative, non pré-cochée (D-123)

create or replace function public.rec_candidater_publique(
  p_offre uuid, p_nom text, p_prenom text, p_email text, p_telephone text,
  p_cv_type text, p_cv_chemin text, p_cv_nom text, p_cv_lien text, p_accord_vivier boolean
) returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.offres_emploi; nouveau uuid; mail text := lower(btrim(coalesce(p_email, '')));
begin
  select * into o from public.offres_emploi where id = p_offre;
  if not found or o.statut <> 'publiee' or (o.date_cloture is not null and o.date_cloture < public.date_du_jour_paris()) then
    return jsonb_build_object('ok', false, 'code', 'REC_OFFRE_FERMEE');
  end if;
  -- RG-REC-18 (révisée) : un CV est obligatoire pour un candidat : fichier PDF, ou lien HTTPS
  if p_cv_type = 'pdf' then
    if p_cv_chemin is null or p_cv_lien is not null then return jsonb_build_object('ok', false, 'code', 'REC_CV_REQUIS'); end if;
  elsif p_cv_type = 'lien' then
    if p_cv_lien is null or p_cv_lien !~ '^https://' or char_length(p_cv_lien) > 255 or p_cv_chemin is not null then
      return jsonb_build_object('ok', false, 'code', 'REC_CV_REQUIS');
    end if;
  else
    return jsonb_build_object('ok', false, 'code', 'REC_CV_REQUIS');
  end if;
  if char_length(btrim(coalesce(p_nom, ''))) not between 1 and 100 or char_length(btrim(coalesce(p_prenom, ''))) not between 1 and 100 then
    return jsonb_build_object('ok', false, 'code', 'REC_IDENTITE_REQUISE');
  end if;
  if mail !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' or char_length(mail) > 255 then
    return jsonb_build_object('ok', false, 'code', 'REC_EMAIL_INVALIDE');
  end if;
  if p_telephone is not null and char_length(p_telephone) > 20 then
    return jsonb_build_object('ok', false, 'code', 'REC_TELEPHONE_INVALIDE');
  end if;
  if exists (select 1 from public.candidatures where offre_id = p_offre and lower(email) = mail) then
    return jsonb_build_object('ok', false, 'code', 'REC_DOUBLON');
  end if;
  insert into public.candidatures (offre_id, nom, prenom, email, telephone, source, date_candidature,
    cv_type, cv_chemin, cv_nom, cv_lien, info_rgpd_le, accord_vivier_le)
  values (p_offre, btrim(p_nom), btrim(p_prenom), mail, nullif(btrim(coalesce(p_telephone, '')), ''), 'Autre', public.date_du_jour_paris(),
    p_cv_type, case when p_cv_type = 'pdf' then p_cv_chemin end, case when p_cv_type = 'pdf' then p_cv_nom end,
    case when p_cv_type = 'lien' then p_cv_lien end, now(), case when p_accord_vivier then now() end)
  returning id into nouveau;
  insert into public.historique_candidature (candidature_id, evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle)
  values (nouveau, 'creation', null, 'Nouveau', null, 'Candidature publique');
  perform public.rec_journaliser('candidature_creee', null, 'Candidature publique', o.id, nouveau, null, 'Nouveau', 'site public');
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_candidater_publique(uuid, text, text, text, text, text, text, text, text, boolean) from public, anon, authenticated;
grant execute on function public.rec_candidater_publique(uuid, text, text, text, text, text, text, text, text, boolean) to service_role;
