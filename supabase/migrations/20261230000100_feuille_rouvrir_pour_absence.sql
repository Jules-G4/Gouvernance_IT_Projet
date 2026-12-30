-- RG-GTA-244 : une absence validée qui tombe sur un jour déjà déclaré d'une feuille envoyée ou validée renvoie cette feuille « à corriger » (le salarié la renvoie).
-- Fonction nouvelle, réservée à service_role ; aucune donnée existante modifiée. Idempotente.
create or replace function public.ft_rouvrir_pour_absence(p_collab integer, p_debut date, p_fin date, p_motif text)
returns integer language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  update feuilles_temps f set statut = 'a_corriger', motif = left(btrim(p_motif), 255), modifie_le = now()
  where f.id_collaborateur = p_collab and f.statut in ('envoyee','validee')
    and f.semaine <= p_fin and f.semaine + 6 >= p_debut
    and exists (select 1 from jsonb_each(f.jours) e where e.key::date between p_debut and p_fin and (e.value ? 'regime'));
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.ft_rouvrir_pour_absence(integer, date, date, text) from public, anon, authenticated;
grant execute on function public.ft_rouvrir_pour_absence(integer, date, date, text) to service_role;
