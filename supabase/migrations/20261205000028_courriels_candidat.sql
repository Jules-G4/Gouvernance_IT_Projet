-- RG-REC-126 (D-293) : messages au candidat envoyés par l'application. La boîte d'envoi de démonstration (S-REC-27)
-- accepte aussi un courriel rattaché à une candidature, avec au plus une pièce jointe texte (invitation .ics).
-- Migration ADDITIVE : aucune donnée supprimée ; RLS inchangée (table fermée, lecture par le serveur seul).
alter table public.courriels_demo alter column onboarding_id drop not null;
alter table public.courriels_demo add column if not exists candidature_id uuid references public.candidatures(id) on delete cascade;
alter table public.courriels_demo add column if not exists piece_jointe_nom text;
alter table public.courriels_demo add column if not exists piece_jointe text;
alter table public.courriels_demo drop constraint if exists courriels_demo_rattachement_check;
alter table public.courriels_demo add constraint courriels_demo_rattachement_check check (onboarding_id is not null or candidature_id is not null);
create index if not exists courriels_demo_candidature_idx on public.courriels_demo (candidature_id);
