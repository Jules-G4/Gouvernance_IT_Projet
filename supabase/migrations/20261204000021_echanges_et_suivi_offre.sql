-- D-245 (M8, M7) : journal des échanges avec le candidat + suivi de l'offre envoyée. Fichier IDEMPOTENT.
-- Les échanges réutilisent notes_candidature (nature = 'echange') : même immuabilité, mêmes droits de lecture, même effacement RGPD que les notes.
alter table public.notes_candidature add column if not exists nature text not null default 'note';
alter table public.notes_candidature add column if not exists canal text;
alter table public.notes_candidature add column if not exists sens text;
alter table public.notes_candidature drop constraint if exists notes_candidature_nature_check;
alter table public.notes_candidature add constraint notes_candidature_nature_check check (
  (nature = 'note' and canal is null and sens is null)
  or (nature = 'echange' and canal in ('telephone','email','message','autre') and sens in ('sortant','entrant')));

alter table public.candidatures add column if not exists offre_delai_reponse date;
alter table public.candidatures add column if not exists offre_reponse text;
alter table public.candidatures drop constraint if exists candidatures_offre_reponse_check;
alter table public.candidatures add constraint candidatures_offre_reponse_check check (offre_reponse is null or offre_reponse in ('acceptee','refusee'));

alter table public.journal_recrutement drop constraint if exists journal_recrutement_evenement_check;
alter table public.journal_recrutement add constraint journal_recrutement_evenement_check
  check (evenement in (
    'offre_creee','offre_modifiee','offre_publiee','offre_annulee','offre_reaffectee','candidature_creee',
    'mouvement','refus','cloture_auto','note_ajoutee','entretien_planifie','entretien_realise','entretien_annule',
    'integre','tache_cochee','tache_decochee','arrivee_corrigee','collaborateur_cree','export_pdf','cv_modifie','acces_refuse',
    'depot_annule','purge_carriere','purge_carriere_echec','effacement_carriere','rectification_carriere','cv_efface_carriere',
    'offre_rouverte','offre_dupliquee','grille_enregistree','grille_terminee','motif_precise','cv_analyse','refus_retire','offre_reprise',
    'demande_creee','demande_acceptee','demande_refusee','demande_annulee','echange_ajoute','offre_suivie'));

create or replace function public.rec_ajouter_echange(p_carte uuid, p_canal text, p_sens text, p_texte text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.candidatures;
begin
  select * into c from public.candidatures where id = p_carte for share;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if c.colonne in ('Intégré','Refusé') then return jsonb_build_object('ok', false, 'code', 'REC_CARTE_FERMEE'); end if;
  if p_canal not in ('telephone','email','message','autre') or p_sens not in ('sortant','entrant') then return jsonb_build_object('ok', false, 'code', 'REC_ECHANGE_VALEUR'); end if;
  if p_texte is null or char_length(btrim(p_texte)) = 0 then return jsonb_build_object('ok', false, 'code', 'REC_NOTE_VIDE'); end if;
  if char_length(p_texte) > 500 then return jsonb_build_object('ok', false, 'code', 'REC_ECHANGE_LONG'); end if;
  insert into public.notes_candidature (candidature_id, entretien_id, texte, auteur_id, auteur_libelle, nature, canal, sens)
  values (p_carte, null, btrim(p_texte), p_auteur, p_libelle, 'echange', p_canal, p_sens);
  perform public.rec_journaliser('echange_ajoute', p_auteur, p_libelle, c.offre_id, p_carte, null, null, left(p_canal || ' ' || p_sens, 120));
  return jsonb_build_object('ok', true);
end $$;

-- Suivi de l'offre envoyée : délai de réponse et réponse du candidat (n'avance pas la carte : le déplacement reste un geste du Kanban)
create or replace function public.rec_suivre_offre(p_carte uuid, p_delai date, p_reponse text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.candidatures;
begin
  select * into c from public.candidatures where id = p_carte for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if c.colonne <> 'Offre envoyée' then return jsonb_build_object('ok', false, 'code', 'REC_OFFRE_NON_ENVOYEE'); end if;
  if p_reponse is not null and p_reponse not in ('acceptee','refusee') then return jsonb_build_object('ok', false, 'code', 'REC_OFFRE_VALEUR'); end if;
  if p_delai is not null and p_delai < c.date_candidature then return jsonb_build_object('ok', false, 'code', 'REC_OFFRE_VALEUR'); end if;
  update public.candidatures set offre_delai_reponse = p_delai, offre_reponse = p_reponse where id = p_carte;
  perform public.rec_journaliser('offre_suivie', p_auteur, p_libelle, c.offre_id, p_carte, c.offre_reponse, p_reponse, case when p_delai is null then null else 'délai ' || p_delai::text end);
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.rec_ajouter_echange(uuid, text, text, text, integer, text) from public, anon, authenticated;
revoke all on function public.rec_suivre_offre(uuid, date, text, integer, text) from public, anon, authenticated;
grant execute on function public.rec_ajouter_echange(uuid, text, text, text, integer, text) to service_role;
grant execute on function public.rec_suivre_offre(uuid, date, text, integer, text) to service_role;
