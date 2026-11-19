-- Lot C (D-080) : le journal des exports accepte aussi le format CSV.
alter table public.journal_exports drop constraint if exists journal_exports_format_check;
alter table public.journal_exports add constraint journal_exports_format_check check (format in ('xlsx','csv'));
