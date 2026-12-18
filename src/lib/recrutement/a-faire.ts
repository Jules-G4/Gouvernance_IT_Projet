/**
 * D-238 (R1, M2) : « À faire » de l'accueil du recrutement (RH) : calcul PUR à partir des offres déjà filtrées par le serveur (offres que je gère).
 * Nombres seuls, jamais de nom de candidat. Couvre D-238 ; aucune règle métier nouvelle : seuls des comptes et un seuil de 7 jours avant la clôture.
 */
import { ajouterJours } from "@/lib/absences/calendrier";
import type { OffreVue } from "./offres";

export const SEUIL_CLOTURE_JOURS = 7;
export interface TacheRecrutement {
  cle: string; texte: string; href: string;
  /** D-388 : version structurée pour le bloc commun « À faire » (étiquette de type, intitulé, détail, compteur, action). */
  genre: "Demande" | "Tri" | "Refus" | "Clôture"; titre: string; detail: string; nombre?: number; action: string;
}

const pluriel = (n: number, un: string, plusieurs: string) => `${n} ${n > 1 ? plusieurs : un}`;

export function tachesRecrutement(offres: OffreVue[], dateRef: string, demandesEnAttente = 0): TacheRecrutement[] {
  const limite = ajouterJours(dateRef, SEUIL_CLOTURE_JOURS);
  const taches: TacheRecrutement[] = [];
  // D-244 : demandes de recrutement des managers à traiter (nombre seul)
  if (demandesEnAttente > 0) taches.push({ cle: "demandes", texte: `${pluriel(demandesEnAttente, "demande de recrutement à traiter", "demandes de recrutement à traiter")}`, href: "/recrutement/demandes", genre: "Demande", titre: "Demandes de recrutement", detail: "des managers, à accepter ou refuser", nombre: demandesEnAttente, action: "Traiter" });
  for (const o of offres) {
    if (!o.mienne || o.statut !== "publiee") continue;
    const nouveaux = o.etapes?.["Nouveau"] ?? 0;
    if (nouveaux > 0) taches.push({ cle: `tri-${o.id}`, texte: `${o.intitule} : ${pluriel(nouveaux, "candidature à trier", "candidatures à trier")}`, href: `/recrutement/offres/${o.id}?tri=nouveau`, genre: "Tri", titre: o.intitule, detail: nouveaux > 1 ? "candidatures à trier" : "candidature à trier", nombre: nouveaux, action: "Trier" });
    if ((o.aPreciser ?? 0) > 0) taches.push({ cle: `refus-${o.id}`, texte: `${o.intitule} : ${pluriel(o.aPreciser ?? 0, "refus à préciser", "refus à préciser")}`, href: `/recrutement/offres/${o.id}/refus`, genre: "Refus", titre: o.intitule, detail: (o.aPreciser ?? 0) > 1 ? "refus à préciser" : "refus à préciser", nombre: o.aPreciser ?? 0, action: "Préciser" });
    if (o.dateCloture && !o.clotureDepassee && o.dateCloture <= limite) taches.push({ cle: `cloture-${o.id}`, texte: `${o.intitule} : clôture le ${o.dateCloture.split("-").reverse().join("/")}`, href: `/recrutement/offres/${o.id}/modifier`, genre: "Clôture", titre: o.intitule, detail: `Clôture le ${o.dateCloture.split("-").reverse().join("/")}`, action: "Voir" });
    if (o.clotureDepassee) taches.push({ cle: `depassee-${o.id}`, texte: `${o.intitule} : clôture dépassée, à prolonger ou annuler`, href: `/recrutement/offres/${o.id}/modifier`, genre: "Clôture", titre: o.intitule, detail: "Clôture dépassée : à prolonger ou annuler", action: "Prolonger" });
  }
  return taches;
}

/** « 3 nouveaux · 2 présélectionnés · 1 entretien planifié » : les étapes vides ne s'affichent pas. */
export function resumeEtapes(etapes: Record<string, number> | null | undefined): string {
  if (!etapes) return "";
  const libelles: [string, string, string][] = [["Nouveau", "nouveau", "nouveaux"], ["Présélectionné", "présélectionné", "présélectionnés"], ["Entretien planifié", "entretien planifié", "entretiens planifiés"], ["Offre envoyée", "offre envoyée", "offres envoyées"]];
  return libelles.filter(([c]) => (etapes[c] ?? 0) > 0).map(([c, un, plus]) => `${etapes[c]} ${etapes[c] > 1 ? plus : un}`).join(" · ");
}
