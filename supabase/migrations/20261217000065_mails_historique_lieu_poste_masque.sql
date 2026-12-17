-- D-630 (retours du 16/12) : migration ADDITIVE, aucune donnée supprimée.
-- 1. Historique des mails au candidat : objet et texte envoyés (le texte ne contient ni note, ni appréciation, ni commentaire RH).
alter table public.mails_candidat_envoyes add column if not exists objet text check (objet is null or char_length(objet) <= 300);
alter table public.mails_candidat_envoyes add column if not exists corps text check (corps is null or char_length(corps) <= 8000);
-- 2. Adresse / lieu d'un entretien en présentiel, reprise dans le mail de confirmation et l'invitation .ics.
alter table public.entretiens_recrutement add column if not exists lieu text check (lieu is null or char_length(lieu) <= 200);
-- 3. Postes de référence masqués de la liste (poste issu d'une offre ou d'un collaborateur) : l'offre n'est jamais supprimée (le déclencheur rec_interdire_suppression reste en place).
create table if not exists public.postes_reference_masques (
  cle text primary key check (char_length(cle) between 1 and 160),
  intitule text not null check (char_length(btrim(intitule)) between 2 and 120),
  masque_par integer references public.collaborateurs(id_collaborateur),
  masque_le timestamptz not null default now()
);
alter table public.postes_reference_masques enable row level security;
revoke all on public.postes_reference_masques from anon, authenticated;
