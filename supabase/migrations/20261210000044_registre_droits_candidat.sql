-- D-394 : registre des demandes d'exercice de droits des candidats (accès, rectification, effacement, opposition). Aucune donnée de candidat dans le registre :
-- seulement une référence opaque de candidature, le type, les dates et le statut. À appliquer par le serveur après annonce à Elsa.
create table if not exists public.demandes_droits_candidat (
  id              uuid primary key default gen_random_uuid(),
  candidature_id  uuid references public.candidatures(id) on delete set null,
  type            text not null check (type in ('acces','rectification','effacement','opposition')),
  recue_le        date not null,
  echeance        date not null,
  statut          text not null default 'recue' check (statut in ('recue','en_cours','traitee','refusee')),
  traitee_le      date,
  traitee_par     integer,
  enregistree_par integer not null,
  cree_le         timestamptz not null default now(),
  check (echeance >= recue_le)
);
alter table public.demandes_droits_candidat enable row level security;
revoke all on public.demandes_droits_candidat from anon, authenticated;
create index if not exists demandes_droits_candidat_idx on public.demandes_droits_candidat (candidature_id);
create index if not exists demandes_droits_statut_idx on public.demandes_droits_candidat (statut, echeance);
