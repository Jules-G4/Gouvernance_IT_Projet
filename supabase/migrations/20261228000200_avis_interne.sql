-- RG-ENT-99 (D-673, matrice 11.15 AVI-01 à 10) : avis interne d'une tierce personne. L'évaluateur demande à UN manager ou RH en poste son avis sur le bilan
-- et les souhaits de la personne évaluée ; la personne sollicitée écrit un commentaire seul (1 000 caractères), lisible de l'évaluateur seulement.
-- Écritures sensibles = fonctions SQL réservées à service_role. Le journal ne reçoit JAMAIS le texte du commentaire (AVI-08).
-- Q-RGPD-C-09 A : commentaire modifiable jusqu'à « Vu et pris connaissance » ; Q-RGPD-C-10 A : demande et commentaire supprimés à la signature, à l'annulation
-- ou au départ de la personne évaluée.

create table if not exists public.entretien_avis (
  id            bigint generated always as identity primary key,
  entretien_id  uuid not null unique references public.entretiens(id) on delete cascade,   -- une seule demande par entretien
  sollicite_id  integer not null,
  demandeur_id  integer not null,
  statut        text not null default 'demande' check (statut in ('demande','repondu')),
  commentaire   text check (commentaire is null or (char_length(btrim(commentaire)) between 1 and 1000)),
  demande_le    timestamptz not null default now(),
  repondu_le    timestamptz,
  check ((statut = 'demande' and commentaire is null and repondu_le is null) or (statut = 'repondu' and commentaire is not null and repondu_le is not null)),
  check (sollicite_id <> demandeur_id)
);
create index if not exists entretien_avis_sollicite on public.entretien_avis (sollicite_id) where statut = 'demande';
alter table public.entretien_avis enable row level security;
revoke all on public.entretien_avis from anon, authenticated;

-- Journal : nouveaux événements (jamais de texte)
do $$
declare def text;
begin
  select pg_get_constraintdef(oid) into def from pg_constraint where conname = 'journal_entretiens_evenement_check' and conrelid = 'public.journal_entretiens'::regclass;
  if def is not null and def not like '%avis_demande%' then
    execute 'alter table public.journal_entretiens drop constraint journal_entretiens_evenement_check';
    execute 'alter table public.journal_entretiens add constraint journal_entretiens_evenement_check ' ||
      replace(def, '''acces_refuse''', '''acces_refuse'', ''avis_demande'', ''avis_annule'', ''avis_repondu''');
  end if;
end $$;

-- AVI-01 à 04 : l'évaluateur de CET entretien, entretien Brouillon ou En cours sans « Vu », personne sollicitée MANAGER ou RH_ADMIN actif,
-- ni la personne évaluée ni le demandeur ; une seule demande en cours (contrainte unique).
create or replace function public.ent_demander_avis(p_id uuid, p_sollicite integer, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens;
begin
  select * into e from public.entretiens where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  if p_auteur is distinct from e.id_evaluateur then return jsonb_build_object('ok', false, 'code', 'ENT_PAS_EVALUATEUR'); end if;
  if e.statut not in ('brouillon','en_cours') or e.vu_le is not null then return jsonb_build_object('ok', false, 'code', 'ENT_AVIS_STATUT'); end if;
  if p_sollicite is null or p_sollicite = e.id_evalue or p_sollicite = p_auteur
     or not exists (select 1 from public.collaborateurs c where c.id_collaborateur = p_sollicite and c.profil_acces in ('MANAGER','RH_ADMIN')
                    and public.est_actif(c.date_embauche, c.date_fin_contrat)) then
    return jsonb_build_object('ok', false, 'code', 'ENT_AVIS_PERSONNE');
  end if;
  if exists (select 1 from public.entretien_avis where entretien_id = p_id) then return jsonb_build_object('ok', false, 'code', 'ENT_AVIS_DEJA'); end if;
  insert into public.entretien_avis (entretien_id, sollicite_id, demandeur_id) values (p_id, p_sollicite, p_auteur);
  perform public.ent_journaliser('avis_demande', p_auteur, p_libelle, e.campagne_id, p_id, null, null, 'sollicité ' || p_sollicite);
  return jsonb_build_object('ok', true);
end $$;

-- AVI-05 : l'évaluateur retire la demande ; le commentaire éventuel est supprimé avec elle.
create or replace function public.ent_annuler_avis(p_id uuid, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens;
begin
  select * into e from public.entretiens where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  if p_auteur is distinct from e.id_evaluateur then return jsonb_build_object('ok', false, 'code', 'ENT_PAS_EVALUATEUR'); end if;
  if e.statut not in ('brouillon','en_cours','soumis') then return jsonb_build_object('ok', false, 'code', 'ENT_AVIS_STATUT'); end if;
  if e.vu_le is not null then return jsonb_build_object('ok', false, 'code', 'ENT_AVIS_STATUT'); end if;
  delete from public.entretien_avis where entretien_id = p_id;
  if not found then return jsonb_build_object('ok', false, 'code', 'ENT_AVIS_ABSENT'); end if;
  perform public.ent_journaliser('avis_annule', p_auteur, p_libelle, e.campagne_id, p_id, null, null, null);
  return jsonb_build_object('ok', true);
end $$;

-- AVI-06, 07 : la personne sollicitée écrit (ou corrige) son commentaire, tant que la personne évaluée n'a pas fait « Vu et pris connaissance ».
create or replace function public.ent_repondre_avis(p_id uuid, p_commentaire text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens; a public.entretien_avis; com text := btrim(coalesce(p_commentaire, ''));
begin
  select * into e from public.entretiens where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  select * into a from public.entretien_avis where entretien_id = p_id;
  if not found or a.sollicite_id <> p_auteur then return jsonb_build_object('ok', false, 'code', 'ENT_AVIS_ABSENT'); end if;
  if e.statut not in ('brouillon','en_cours','soumis') or e.vu_le is not null then return jsonb_build_object('ok', false, 'code', 'ENT_AVIS_STATUT'); end if;
  if char_length(com) < 1 or char_length(com) > 1000 then return jsonb_build_object('ok', false, 'code', 'ENT_AVIS_TEXTE'); end if;
  update public.entretien_avis set commentaire = com, statut = 'repondu', repondu_le = now() where entretien_id = p_id;
  perform public.ent_journaliser('avis_repondu', p_auteur, p_libelle, e.campagne_id, p_id, null, null, null);
  return jsonb_build_object('ok', true);
end $$;

-- AVI-09 (Q-RGPD-C-10 A) : la demande et le commentaire disparaissent quand l'entretien est signé, annulé ou non réalisé (départ).
create or replace function public.ent_purger_avis() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.statut in ('signe','annule','non_realise_depart') and new.statut is distinct from old.statut then
    delete from public.entretien_avis where entretien_id = new.id;
  end if;
  return null;
end $$;
drop trigger if exists ent_purger_avis_apres on public.entretiens;
create trigger ent_purger_avis_apres after update of statut on public.entretiens for each row execute function public.ent_purger_avis();

revoke all on function public.ent_demander_avis(uuid, integer, integer, text) from public, anon, authenticated;
revoke all on function public.ent_annuler_avis(uuid, integer, text) from public, anon, authenticated;
revoke all on function public.ent_repondre_avis(uuid, text, integer, text) from public, anon, authenticated;
revoke all on function public.ent_purger_avis() from public, anon, authenticated;
grant execute on function public.ent_demander_avis(uuid, integer, integer, text) to service_role;
grant execute on function public.ent_annuler_avis(uuid, integer, text) to service_role;
grant execute on function public.ent_repondre_avis(uuid, text, integer, text) to service_role;
