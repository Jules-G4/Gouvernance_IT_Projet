-- Offboarding : envoi direct des documents de sortie. Rattache la boîte d'envoi de démonstration à un départ.
alter table public.courriels_demo add column if not exists depart_id integer references public.departs(id_collaborateur) on delete cascade;
alter table public.courriels_demo drop constraint if exists courriels_demo_rattachement_check;
alter table public.courriels_demo add constraint courriels_demo_rattachement_check check (onboarding_id is not null or candidature_id is not null or depart_id is not null);
create index if not exists courriels_demo_depart_idx on public.courriels_demo (depart_id);
