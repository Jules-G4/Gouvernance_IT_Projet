/**
 * D-402 (RG-OFF-06) : ouverture AUTOMATIQUE des dossiers de départ à l'approche de la fin d'un CDD ou d'une alternance (tâche planifiée, sans session).
 * Fenêtre : date de fin dans les 30 prochains jours (même délai que l'étape de préavis). Un seul dossier par personne : la fonction SQL ignore toute personne qui
 * en a déjà un (en cours, terminé ou annulé), donc la tâche peut tourner chaque jour sans doublon. SERVEUR UNIQUEMENT. Sans la migration 46, rien n'est ouvert.
 */
import { adminServeur } from "@/lib/supabase/admin";
import { ajouterJours } from "@/lib/absences/calendrier";
import { admin } from "./contexte";

export const DELAI_OUVERTURE_AUTO = 30;

export async function ouvrirDepartsAutomatiques(dateRef: string): Promise<{ ouverts: number; ignores: number; echecs: number }> {
  const a = adminServeur() ?? admin();
  const c = await a.from("collaborateurs").select("id_collaborateur").in("type_contrat", ["CDD", "Alternance"]).gte("date_fin_contrat", dateRef).lte("date_fin_contrat", ajouterJours(dateRef, DELAI_OUVERTURE_AUTO)).limit(500);
  if (c.error) throw new Error("collaborateurs");
  const deja = await a.from("departs").select("id_collaborateur").limit(5000);
  if (deja.error) throw new Error("departs");
  const existants = new Set((deja.data ?? []).map((x) => x.id_collaborateur as number));
  let ouverts = 0, ignores = 0, echecs = 0;
  for (const p of c.data ?? []) {
    if (existants.has(p.id_collaborateur as number)) { ignores++; continue; }
    const r = await a.rpc("rec_depart_ouvrir_auto", { p_collaborateur: p.id_collaborateur, p_jour: dateRef, p_delai: DELAI_OUVERTURE_AUTO });
    if (r.error || !r.data) { echecs++; continue; } // migration 46 pas appliquée
    if ((r.data as { ok?: boolean }).ok) ouverts++; else ignores++;
  }
  return { ouverts, ignores, echecs };
}
