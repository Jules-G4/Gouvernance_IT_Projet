/**
 * D-402 (RG-OFF-07, S-OFF-01) : calcul du PRÉAVIS d'un départ. Calcul PUR (aucune lecture), repris par le dossier de départ, le formulaire et les documents.
 * Seul le MINIMUM LÉGAL est calculé. Les durées de la convention collective ou du contrat ne sont pas connues du SIRH : elles sont
 * proposées par défaut (marquées « à confirmer ») et la RH peut les remplacer. Aucune de ces règles n'est dans le CDC : à confirmer (S-OFF-01).
 * Références : L1234-1 (licenciement), L1237-5 et L1237-9 (retraite), L1221-25 (prévenance en période d'essai), L1243-5 (terme du CDD).
 */
import { ajouterJours, estDateIso } from "@/lib/absences/calendrier";

export type UnitePreavis = "jours" | "semaines" | "mois";
export interface PreavisEntree {
  motif: string;
  /** Type de contrat de la fiche (CDI, CDD, Alternance, Stage, Freelance). */
  contrat: string | null;
  /** Catégorie de la fiche : « Cadre » ou autre. */
  categorie: string | null;
  /** Date d'embauche (AAAA-MM-JJ) et dernier jour (AAAA-MM-JJ). */
  embauche: string;
  depart: string;
}
export interface Preavis {
  /** null = aucun préavis à respecter. */
  duree: { nombre: number; unite: UnitePreavis } | null;
  /** Phrase affichée (durée + origine). */
  libelle: string;
  reference: string | null;
  /** true = règle par défaut (convention, usage, statut) non vérifiable par le SIRH : la RH confirme. */
  aConfirmer: boolean;
  /** Date à laquelle le préavis doit commencer (notification) pour finir au dernier jour ; null si aucun préavis. */
  debutAuPlusTard: string | null;
}

/** Ancienneté en mois entiers entre deux dates (AAAA-MM-JJ). */
export function anciennetemois(embauche: string, jour: string): number {
  if (!estDateIso(embauche) || !estDateIso(jour)) return 0;
  const [a1, m1, j1] = embauche.split("-").map(Number); const [a2, m2, j2] = jour.split("-").map(Number);
  const n = (a2 - a1) * 12 + (m2 - m1) - (j2 < j1 ? 1 : 0);
  return Math.max(0, n);
}

/** Retire une durée à une date (mois civils : même quantième, ramené à la fin du mois si besoin). */
export function retirerDuree(date: string, d: { nombre: number; unite: UnitePreavis }): string {
  if (d.unite === "jours") return ajouterJours(date, -d.nombre);
  if (d.unite === "semaines") return ajouterJours(date, -7 * d.nombre);
  const [a, m, j] = date.split("-").map(Number);
  const total = a * 12 + (m - 1) - d.nombre;
  const an = Math.floor(total / 12); const mo = (total % 12) + 1;
  const fin = new Date(Date.UTC(an, mo, 0)).getUTCDate();
  return `${an}-${String(mo).padStart(2, "0")}-${String(Math.min(j, fin)).padStart(2, "0")}`;
}

export const texteDuree = (d: { nombre: number; unite: UnitePreavis }) => `${d.nombre} ${d.unite === "mois" ? "mois" : d.unite === "semaines" ? (d.nombre > 1 ? "semaines" : "semaine") : d.nombre > 1 ? "jours" : "jour"}`;

const cadre = (c: string | null) => (c ?? "").toLowerCase().startsWith("cadre");

export function calculerPreavis(e: PreavisEntree): Preavis {
  const mois = anciennetemois(e.embauche, e.depart);
  const fait = (duree: Preavis["duree"], libelle: string, reference: string | null, aConfirmer: boolean): Preavis =>
    ({ duree, libelle, reference, aConfirmer, debutAuPlusTard: duree ? retirerDuree(e.depart, duree) : null });
  const contratTermeFixe = e.contrat === "CDD" || e.contrat === "Alternance" || e.contrat === "Stage";
  if (e.motif === "fin_cdd" || e.motif === "fin_alternance" || (contratTermeFixe && e.motif === "autre"))
    return fait(null, "Aucun préavis : le contrat prend fin à son terme.", "L1243-5", false);
  if (e.motif === "rupture_conventionnelle") return fait(null, "Aucun préavis : la date de fin est fixée par la convention de rupture.", "L1237-11", false);
  if (e.motif === "fin_periode_essai") {
    // Délai de prévenance de l'employeur (le salarié : 24 h avant 8 jours de présence, 48 h ensuite, L1221-26).
    const presence = Math.round((Date.parse(e.depart) - Date.parse(e.embauche)) / 86400000);
    const [jours, texte] = mois >= 3 ? [30, "1 mois"] : mois >= 1 ? [14, "2 semaines"] : presence >= 8 ? [2, "48 heures"] : [1, "24 heures"];
    return fait({ nombre: jours, unite: "jours" }, `Délai de prévenance de l'employeur : ${texte}.`, "L1221-25", true);
  }
  if (e.motif === "licenciement" || e.motif === "retraite") {
    if (mois >= 24) return fait({ nombre: 2, unite: "mois" }, "2 mois (ancienneté d'au moins 2 ans) ; la convention collective peut prévoir plus.", e.motif === "retraite" ? "L1237-5, L1234-1" : "L1234-1", cadre(e.categorie));
    if (mois >= 6) return fait({ nombre: 1, unite: "mois" }, "1 mois (ancienneté de 6 mois à moins de 2 ans) ; la convention collective peut prévoir plus.", e.motif === "retraite" ? "L1237-5, L1234-1" : "L1234-1", cadre(e.categorie));
    return fait(null, "Aucun préavis légal (ancienneté de moins de 6 mois) ; la convention collective ou l'usage peut en prévoir un.", "L1234-1", true);
  }
  if (e.motif === "demission") {
    // Aucun minimum légal : durée par défaut proposée, à confirmer dans la convention collective ou le contrat.
    return cadre(e.categorie)
      ? fait({ nombre: 3, unite: "mois" }, "3 mois par défaut pour un cadre (usage courant) : à confirmer dans la convention collective ou le contrat.", "L1237-1", true)
      : fait({ nombre: 1, unite: "mois" }, "1 mois par défaut hors cadre (usage courant) : à confirmer dans la convention collective ou le contrat.", "L1237-1", true);
  }
  return fait(null, "Préavis non calculé pour ce motif : à voir avec le contrat.", null, true);
}
