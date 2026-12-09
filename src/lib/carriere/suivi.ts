/**
 * D-321 (RG-CAR-30 à 33) : lecture publique du suivi d'une candidature, par jeton signé. SERVEUR UNIQUEMENT, sans session.
 * Sans secret du site, jeton invalide ou candidature disparue (purge, effacement) : la même réponse « introuvable ».
 */
import { adminServeur } from "@/lib/supabase/admin";
import { secretCarriere } from "./config";
import { delaiMoyenReponse, etapeSuivi, fabriquerJetonSuivi, lireJetonSuivi, type EtapeSuivi } from "./suivi-regles";

export type Suivi = { statut: "ok"; etape: EtapeSuivi; intitule: string; depuis: string; delaiMoyen: number | null } | { statut: "introuvable" };

/** Lien de suivi complet pour un message au candidat, ou null si le site n'a pas de secret. */
export function lienSuivi(carteId: string, env: Record<string, string | undefined> = process.env): string | null {
  const secret = secretCarriere(env);
  if (!secret) return null;
  const base = (env.NEXT_PUBLIC_SITE_URL || (env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://gouvernance-it-projet.vercel.app")).replace(/\/$/, "");
  return `${base}/carrieres/suivi/${fabriquerJetonSuivi(secret, carteId)}`;
}

export async function lireSuivi(jeton: unknown): Promise<Suivi> {
  const secret = secretCarriere();
  const a = adminServeur();
  const id = secret ? lireJetonSuivi(secret, jeton) : null;
  if (!id || !a) return { statut: "introuvable" };
  const c = await a.from("candidatures").select("id, offre_id, colonne, date_candidature").eq("id", id).maybeSingle();
  if (c.error || !c.data) return { statut: "introuvable" };
  const o = await a.from("offres_emploi").select("intitule").eq("id", c.data.offre_id).maybeSingle();
  // Délai moyen de première réponse sur l'offre : du dépôt au premier passage hors de « Nouveau » (agrégé, 5 réponses au moins)
  let delaiMoyen: number | null = null;
  try {
    const cartes = await a.from("candidatures").select("id, date_candidature").eq("offre_id", c.data.offre_id).limit(1000);
    const h = await a.from("historique_candidature").select("candidature_id, cree_le").eq("colonne_depart", "Nouveau").in("candidature_id", (cartes.data ?? []).map((x) => x.id as string)).order("id", { ascending: true }).limit(5000);
    const depot = new Map((cartes.data ?? []).map((x) => [x.id as string, x.date_candidature as string]));
    const vus = new Set<string>();
    const jours: number[] = [];
    for (const x of h.data ?? []) {
      const cid = x.candidature_id as string;
      if (vus.has(cid)) continue;
      vus.add(cid);
      const d0 = depot.get(cid);
      if (d0) jours.push(Math.round((Date.parse(x.cree_le as string) - Date.parse(d0)) / 86400000));
    }
    delaiMoyen = delaiMoyenReponse(jours);
  } catch { delaiMoyen = null; }
  return { statut: "ok", etape: etapeSuivi(c.data.colonne as string), intitule: (o.data?.intitule as string | undefined) ?? "ce poste", depuis: c.data.date_candidature as string, delaiMoyen };
}
