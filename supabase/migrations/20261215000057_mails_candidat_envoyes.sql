-- RG-REC-127 (D-437) : mails automatiques au candidat. Une ligne par (candidature, modèle) = « mail déjà envoyé » et anti double envoi
-- (la clé unique sert de verrou : le serveur insère d'abord, envoie ensuite, retire la ligne si l'envoi échoue).
-- Migration ADDITIVE : aucune donnée supprimée. RLS activée sans politique : table fermée, lue et écrite par le serveur seul. Aucun texte de mail conservé.
create table if not exists public.mails_candidat_envoyes (
  id uuid primary key default gen_random_uuid(),
  candidature_id uuid not null references public.candidatures(id) on delete cascade,
  modele_id text not null check (char_length(modele_id) between 1 and 40),
  etape text not null,
  mode text not null check (mode in ('reel', 'demo')),
  envoye_par integer,
  envoye_le timestamptz not null default now(),
  nb_envois integer not null default 1 check (nb_envois >= 1),
  unique (candidature_id, modele_id)
);
alter table public.mails_candidat_envoyes enable row level security;
revoke all on public.mails_candidat_envoyes from anon, authenticated;
create index if not exists mails_candidat_envoyes_candidature_idx on public.mails_candidat_envoyes (candidature_id);
