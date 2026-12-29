-- Lot Talents (D-671, RG-ENT-83) : correction MOTIVÉE du potentiel par la RH, tracée, jamais visible du collaborateur.
-- Droits : RH_ADMIN seul, jamais le sien (D-031). Motif dans une liste fermée, commentaire de 200 caractères au plus, valeur 1 à 3.
-- Le journal général ne reçoit NI la valeur NI le commentaire (matrice 11.13, TAL-04) ; ils restent dans cette table réservée à la RH.
-- La correction est « valable jusqu'au prochain entretien annuel signé » : le serveur compare sa date à celle du dernier annuel signé.
-- Conservation : jusqu'au prochain annuel signé + 12 mois, puis purge (à coder avant le gel, Q-RGPD-C-05).

create table if not exists public.potentiel_corrections (
  id               bigint generated always as identity primary key,
  id_collaborateur integer not null,
  ancienne_valeur  smallint check (ancienne_valeur between 1 and 3),
  nouvelle_valeur  smallint not null check (nouvelle_valeur between 1 and 3),
  motif            text not null check (motif in ('objectif_trop_eleve','changement_poste','evenement_exceptionnel','erreur_saisie')),
  commentaire      text not null check (char_length(commentaire) between 1 and 200),
  auteur_id        integer not null,
  auteur_libelle   text not null,
  cree_le          timestamptz not null default now()
);
create index if not exists potentiel_corrections_collab on public.potentiel_corrections (id_collaborateur, cree_le desc);

alter table public.potentiel_corrections enable row level security;
drop policy if exists potentiel_corrections_lecture_rh on public.potentiel_corrections;
create policy potentiel_corrections_lecture_rh on public.potentiel_corrections for select to authenticated
  using (public.est_rh_admin_actif() and id_collaborateur <> public.moi_actif());                  -- C2 : jamais le sien
revoke all on public.potentiel_corrections from anon;
revoke insert, update, delete on public.potentiel_corrections from authenticated;

-- Journal : nouvel événement « potentiel_corrige » (on reprend la liste courante de la contrainte, sans la réécrire)
do $$
declare def text;
begin
  select pg_get_constraintdef(oid) into def from pg_constraint where conname = 'journal_entretiens_evenement_check' and conrelid = 'public.journal_entretiens'::regclass;
  if def is not null and def not like '%potentiel_corrige%' then
    execute 'alter table public.journal_entretiens drop constraint journal_entretiens_evenement_check';
    execute 'alter table public.journal_entretiens add constraint journal_entretiens_evenement_check ' || replace(def, '''acces_refuse''', '''acces_refuse'', ''potentiel_corrige''');
  end if;
end $$;

create or replace function public.ent_corriger_potentiel(p_collab integer, p_valeur integer, p_motif text, p_commentaire text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ancien smallint; com text := btrim(coalesce(p_commentaire, ''));
begin
  if not public.ent_est_rh(p_auteur) then return jsonb_build_object('ok', false, 'code', 'ENT_RESERVE_RH'); end if;
  if p_collab = p_auteur then return jsonb_build_object('ok', false, 'code', 'ENT_PROPRE_POTENTIEL'); end if;
  if p_valeur is null or p_valeur < 1 or p_valeur > 3 then return jsonb_build_object('ok', false, 'code', 'ENT_POTENTIEL_BORNES'); end if;
  if p_motif is null or p_motif not in ('objectif_trop_eleve','changement_poste','evenement_exceptionnel','erreur_saisie') then
    return jsonb_build_object('ok', false, 'code', 'ENT_MOTIF_INVALIDE');
  end if;
  if char_length(com) < 1 or char_length(com) > 200 then return jsonb_build_object('ok', false, 'code', 'ENT_COMMENTAIRE_BORNES'); end if;
  if not exists (select 1 from public.collaborateurs where id_collaborateur = p_collab and public.est_actif(date_embauche, date_fin_contrat)) then
    return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE');
  end if;
  select valeur into ancien from public.potentiels where id_collaborateur = p_collab for update;
  if ancien is null then return jsonb_build_object('ok', false, 'code', 'ENT_POTENTIEL_ABSENT'); end if;   -- on corrige une valeur existante ; la première saisie reste la saisie
  insert into public.potentiel_corrections (id_collaborateur, ancienne_valeur, nouvelle_valeur, motif, commentaire, auteur_id, auteur_libelle)
  values (p_collab, ancien, p_valeur, p_motif, com, p_auteur, p_libelle);
  update public.potentiels set valeur = p_valeur, saisi_par = p_auteur, saisi_par_libelle = p_libelle, saisi_le = now() where id_collaborateur = p_collab;
  -- journal général : qui, quand, quelle personne, quel motif ; JAMAIS la valeur ni le commentaire
  perform public.ent_journaliser('potentiel_corrige', p_auteur, p_libelle, null, null, null, null, 'collaborateur ' || p_collab || ' ; ' || p_motif);
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.ent_corriger_potentiel(integer, integer, text, text, integer, text) from public, anon, authenticated;
grant execute on function public.ent_corriger_potentiel(integer, integer, text, text, integer, text) to service_role;
