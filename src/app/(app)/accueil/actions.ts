"use server";
/**
 * Actions de l'accueil (D-141, RG-GTA-150) : cocher « C'est fait » sur une tâche, ou tout réafficher.
 * Session, statut actif et vue active relus ici ; la tâche doit exister DANS la carte recalculée pour cette personne et cette vue
 * (on ne peut pas masquer une tâche qu'on ne voit pas), et le nombre enregistré est celui du serveur, jamais celui du navigateur.
 */
import { chargerCarte, lignesDeLaCarte } from "@/components/accueil/AFaireMaintenant";
import { contexteAbsences } from "@/lib/absences/adaptateurs";
import { effacerMasques, estIdTache, masquer } from "@/lib/accueil-taches-masquees";
import { ajouterJours } from "@/lib/absences/calendrier";
import { dateDuJourParis } from "@/lib/import/outils";

export type ReponseTache = { statut: "ok" } | { statut: "refus" } | { statut: "erreur" };

export async function actionMasquerTache(tache: unknown): Promise<ReponseTache> {
  try {
    if (!estIdTache(tache)) return { statut: "refus" };
    const c = await contexteAbsences();
    if (c.etat !== "actif") return { statut: "refus" };
    const lignes = await lignesDeLaCarte();
    const l = lignes?.find((x) => x.id === tache);
    if (!l) return { statut: "refus" };
    return (await masquer(c.ctx.moi.id, c.ctx.vue, tache, l.nombre ?? null)) ? { statut: "ok" } : { statut: "erreur" };
  } catch {
    return { statut: "erreur" };
  }
}

/** D-311 (idée 24) : « Reporter à demain » : la tâche (relue dans la carte du serveur) est cachée jusqu'au lendemain (jour de Paris). */
export async function actionReporterTache(tache: unknown): Promise<ReponseTache> {
  try {
    if (!estIdTache(tache)) return { statut: "refus" };
    const c = await contexteAbsences();
    if (c.etat !== "actif") return { statut: "refus" };
    const lignes = await lignesDeLaCarte();
    const l = lignes?.find((x) => x.id === tache);
    if (!l) return { statut: "refus" };
    return (await masquer(c.ctx.moi.id, c.ctx.vue, tache, l.nombre ?? null, ajouterJours(dateDuJourParis(), 1))) ? { statut: "ok" } : { statut: "erreur" };
  } catch {
    return { statut: "erreur" };
  }
}

export async function actionReafficherTaches(): Promise<ReponseTache> {
  try {
    const c = await contexteAbsences();
    if (c.etat !== "actif") return { statut: "refus" };
    return (await effacerMasques(c.ctx.moi.id, c.ctx.vue)) ? { statut: "ok" } : { statut: "erreur" };
  } catch {
    return { statut: "erreur" };
  }
}


/** D-324 (idée 26) : lignes de la cloche, relues dans la carte « À faire maintenant » de la personne connectée (mêmes droits, mêmes masques). */
export type LigneCloche = { id: string; texte: string; href: string; libelle: string; attention: boolean; information: boolean };
export async function actionNotifications(): Promise<{ statut: "ok"; lignes: LigneCloche[] } | { statut: "refus" } | { statut: "erreur" }> {
  try {
    const c = await contexteAbsences();
    if (c.etat !== "actif") return { statut: "refus" };
    const carte = await chargerCarte(undefined, true, true);
    if (!carte || carte.etat === "panne") return { statut: "erreur" };
    if (carte.etat === "a_jour") return { statut: "ok", lignes: [] };
    return { statut: "ok", lignes: carte.lignes.slice(0, 12).map((l) => ({ id: l.id, texte: l.texte, href: l.lien.href, libelle: l.lien.libelle, attention: !!l.attention, information: !!l.information })) };
  } catch {
    return { statut: "erreur" };
  }
}
