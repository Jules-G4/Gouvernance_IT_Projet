-- Recrutement, lot L : file des messages au candidat (RG-REC-66). Accusé à la candidature publique, refus poli à la sortie « Refusé ».
-- La file se remplit automatiquement ; l'ENVOI n'est pas branché (aucun fournisseur d'e-mail configuré). Aucune donnée personnelle dans la file.

create table if not exists public.messages_candidat (
  id             bigint generated always as identity primary key,
  candidature_id uuid not null references public.candidatures(id),
  type           text not null check (type in ('accuse','refus')),
  statut         text not null default 'en_attente' check (statut in ('en_attente','envoye','echec')),
  cree_le        timestamptz not null default now(),
  envoye_le      timestamptz
);
alter table public.messages_candidat enable row level security;
revoke all on public.messages_candidat from public, anon, authenticated;
grant select, insert, update on public.messages_candidat to service_role;

create or replace function public.rec_file_messages() returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' and new.info_rgpd_le is not null then
    insert into public.messages_candidat (candidature_id, type) values (new.id, 'accuse');
  end if;
  if tg_op = 'UPDATE' and new.colonne = 'Refusé' and old.colonne is distinct from 'Refusé' then
    insert into public.messages_candidat (candidature_id, type) values (new.id, 'refus');
  end if;
  return null;
end $$;
revoke all on function public.rec_file_messages() from public, anon, authenticated;
grant execute on function public.rec_file_messages() to service_role;
create trigger candidatures_file_messages after insert or update on public.candidatures
  for each row execute function public.rec_file_messages();
