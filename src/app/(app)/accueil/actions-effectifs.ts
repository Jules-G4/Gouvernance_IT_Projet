"use server";
/**
 * D-155 : filtrage RAPIDE du tableau « Effectifs » de l'accueil RH. Le navigateur envoie seulement des codes de filtre ;
 * la session, le rôle (RH_ADMIN) et la vue (« rh ») sont relus ici, puis lireTableauEffectifs relit les codes, applique le seuil de 5
 * et le débit (RG-TBRH-18). Seul ce tableau est recalculé : la page entière (tâches, cartes d'activité) n'est plus rechargée à chaque clic.
 */
import { contexteEffectifs } from "@/lib/tableau-de-bord-rh/adaptateurs";
import { lireTableauEffectifs } from "@/lib/tableau-de-bord-rh/effectifs-service";
import type { TableauEffectifs } from "@/lib/tableau-de-bord-rh/effectifs";

export type ReponseEffectifs = { statut: "ok"; tableau: TableauEffectifs } | { statut: "limite" } | { statut: "refus" } | { statut: "erreur" };

export async function actionTableauEffectifs(codes: unknown): Promise<ReponseEffectifs> {
  try {
    const brut = codes && typeof codes === "object" && !Array.isArray(codes) ? (codes as Record<string, unknown>) : {};
    const c = await contexteEffectifs();
    if (c.etat !== "actif") return { statut: "refus" };
    const r = await lireTableauEffectifs(c.ctx, brut);
    return r.statut === "refuse" ? { statut: "refus" } : r;
  } catch {
    return { statut: "erreur" };
  }
}
