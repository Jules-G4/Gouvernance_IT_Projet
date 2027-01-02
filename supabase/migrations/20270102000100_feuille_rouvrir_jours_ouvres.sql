-- RG-GTA-244 (précisée, RG-GTA-264) : une absence validée renvoie « à corriger » toute feuille envoyée ou validée dont la semaine contient au moins un jour ouvré (lundi à vendredi) de l'absence,
-- que ce jour ait été déclaré ou non (avant : seulement les jours déjà déclarés). Fonction remplacée à l'identique pour le reste ; aucune donnée existante modifiée. Idempotente.
create or replace function public.ft_rouvrir_pour_absence(p_collab integer, p_debut date, p_fin date, p_motif text)
returns integer language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  update feuilles_temps f set statut = 'a_corriger', motif = left(btrim(p_motif), 255), modifie_le = now()
  where f.id_collaborateur = p_collab and f.statut in ('envoyee','validee')
    and f.semaine <= p_fin and f.semaine + 6 >= p_debut
    and exists (
      select 1 from generate_series(greatest(p_debut, f.semaine), least(p_fin, f.semaine + 6), interval '1 day') d
      where extract(isodow from d) <= 5
    );
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.ft_rouvrir_pour_absence(integer, date, date, text) from public, anon, authenticated;
grant execute on function public.ft_rouvrir_pour_absence(integer, date, date, text) to service_role;
