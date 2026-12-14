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
const PLAFOND_CLOCHE = 12;
export async function actionNotifications(): Promise<{ statut: "ok"; lignes: LigneCloche[]; masquees?: number } | { statut: "refus" } | { statut: "erreur" }> {
  try {
    const c = await contexteAbsences();
    if (c.etat !== "actif") return { statut: "refus" };
    const carte = await chargerCarte(undefined, true, true);
    if (!carte || carte.etat === "panne") return { statut: "erreur" };
    if (carte.etat === "a_jour") return { statut: "ok", lignes: [], masquees: carte.masquees };
    return { statut: "ok", masquees: carte.masquees, lignes: carte.lignes.slice(0, PLAFOND_CLOCHE).map((l) => ({ id: l.id, texte: l.texte, href: l.lien.href, libelle: l.lien.libelle, attention: !!l.attention, information: !!l.information })) };
  } catch {
    return { statut: "erreur" };
  }
}

/**
 * D-425 : « Tout marquer comme fait » dans la cloche. Mêmes règles que « C'est fait » (RG-GTA-150) : seules les lignes que la cloche affiche
 * (recalculées ici pour cette personne et cette vue) sont masquées, jamais la donnée métier ni la tâche réelle ; elles reviennent dès qu'il y a du nouveau.
 */
export async function actionMasquerNotifications(): Promise<ReponseTache> {
  try {
    const c = await contexteAbsences();
    if (c.etat !== "actif") return { statut: "refus" };
    const [carte, toutes] = await Promise.all([chargerCarte(undefined, true, true), lignesDeLaCarte()]);
    if (!carte || carte.etat !== "lignes" || !toutes) return { statut: "erreur" };
    const nombres = new Map(toutes.map((l) => [l.id, l.nombre ?? null]));
    const oks = await Promise.all(carte.lignes.slice(0, PLAFOND_CLOCHE).filter((l) => estIdTache(l.id)).map((l) => masquer(c.ctx.moi.id, c.ctx.vue, l.id, nombres.get(l.id) ?? null)));
    return oks.every(Boolean) ? { statut: "ok" } : { statut: "erreur" };
  } catch {
    return { statut: "erreur" };
  }
}
