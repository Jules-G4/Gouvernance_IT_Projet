/**
 * D-402 (RG-OFF-08, S-OFF-02) : documents de fin de contrat générés depuis le dossier de départ, en PDF (une page A4, noir et blanc, texte réel, aucune dépendance).
 * Liste par type de contrat, calcul PUR. Le SIRH n'a pas de module de paie : AUCUN montant n'est calculé, les zones de montant sont à compléter depuis la paie.
 * Le certificat de travail ne contient jamais le motif de rupture (L1234-19) ; le motif n'apparaît que dans le récapitulatif France Travail (RH seulement, RG-OFF-02).
 * Références : L1234-19 (certificat), L1234-20 (reçu pour solde de tout compte), R1234-9 et L5421-2 (attestation France Travail), L1243-8 (indemnité de fin de CDD),
 * L1234-9 (indemnité de licenciement), L1237-13 (rupture conventionnelle), L3141-28 (congés payés), L911-8 CSS (portabilité).
 */
import { dateFr, FICTIF_BANDEAU } from "./regles";
import { assembler, couper, Page } from "./pdf";
import { libelleMotifDepart } from "./cycle-regles";
import type { Preavis } from "./preavis-regles";

export type TypeDocumentSortie = "certificat_travail" | "recapitulatif_france_travail" | "solde_tout_compte";
export interface DocumentSortie { type: TypeDocumentSortie; libelle: string; aide: string; reference: string }

const CERTIFICAT: DocumentSortie = { type: "certificat_travail", libelle: "Certificat de travail", aide: "Dates d'entrée et de sortie, emploi tenu, portabilité. Sans le motif.", reference: "L1234-19" };
const FRANCE_TRAVAIL: DocumentSortie = { type: "recapitulatif_france_travail", libelle: "Récapitulatif pour l'attestation France Travail", aide: "Les informations à reporter dans le signalement de fin de contrat (DSN).", reference: "R1234-9" };
const SOLDE: DocumentSortie = { type: "solde_tout_compte", libelle: "Reçu pour solde de tout compte", aide: "Lignes à compléter depuis la paie, à signer par les deux parties.", reference: "L1234-20" };

/** CDI, CDD et alternance : les trois documents. Stage et freelance : aucun document de salarié (pas de contrat de travail classique) ; à confirmer. */
export function documentsDeSortie(contrat: string | null): DocumentSortie[] {
  return contrat === "CDI" || contrat === "CDD" || contrat === "Alternance" ? [CERTIFICAT, FRANCE_TRAVAIL, SOLDE] : [];
}
export const estTypeDocumentSortie = (v: unknown): v is TypeDocumentSortie => v === "certificat_travail" || v === "recapitulatif_france_travail" || v === "solde_tout_compte";

export interface DonneesSortie {
  nom: string; prenom: string; poste: string | null; service: string | null; contrat: string; categorie: string | null;
  embauche: string; depart: string; motif: string; soldeCp: number | null; preavis: Preavis;
}

/** Lignes du reçu pour solde de tout compte selon le contrat et le motif : libellés seulement, montants à compléter. */
export function lignesSolde(d: Pick<DonneesSortie, "contrat" | "motif">): { libelle: string; reference?: string }[] {
  const l: { libelle: string; reference?: string }[] = [{ libelle: "Salaire du dernier mois et éléments variables dus" }, { libelle: "Indemnité compensatrice de congés payés non pris", reference: "L3141-28" }];
  if (d.contrat === "CDD" && d.motif === "fin_cdd") l.push({ libelle: "Indemnité de fin de contrat (10 % de la rémunération brute, sauf exceptions)", reference: "L1243-8" });
  if (d.motif === "licenciement") l.push({ libelle: "Indemnité de licenciement (sous conditions d'ancienneté)", reference: "L1234-9" }, { libelle: "Indemnité compensatrice de préavis (si préavis non effectué)", reference: "L1234-5" });
  if (d.motif === "rupture_conventionnelle") l.push({ libelle: "Indemnité spécifique de rupture conventionnelle", reference: "L1237-13" });
  if (d.motif === "retraite") l.push({ libelle: "Indemnité de départ ou de mise à la retraite", reference: "L1237-7" });
  l.push({ libelle: "Autres sommes dues (primes, remboursements de frais)" });
  return l;
}

function entete(p: Page, titre: string, ref: string, edite: Date, entreprise: string): number {
  let y = 800;
  p.texte(40, y, entreprise, 11, true);
  p.texte(40, (y -= 24), titre, 18, true);
  p.texte(40, (y -= 16), FICTIF_BANDEAU, 10, true);
  p.texte(40, (y -= 13), `Édité le ${dateFr(edite.toISOString().slice(0, 10))} · Référence légale : ${ref}`, 9);
  p.ligne(40, (y -= 10), 555, y, 1);
  return y;
}
function paragraphe(p: Page, y: number, texte: string, max = 92, taille = 10, gras = false): number {
  for (const l of couper(texte, max)) p.texte(40, (y -= 14), l, taille, gras);
  return y;
}
function champs(p: Page, y: number, lignes: [string, string][]): number {
  for (const [k, v] of lignes) { p.texte(40, (y -= 15), `${k} :`, 10, true); const c = couper(v, 66); p.texte(215, y, c[0], 10); for (const s of c.slice(1)) p.texte(215, (y -= 12), s, 10); }
  return y;
}
function signatures(p: Page, y: number, noms: string[]) {
  y -= 30;
  noms.forEach((n, i) => { const x = 40 + i * 260; p.rect(x, y - 44, 250, 64, 0.6); p.texte(x + 6, y + 8, n, 9, true); p.texte(x + 6, y - 40, "Date, nom et signature", 7); });
}

export function genererDocumentSortie(type: TypeDocumentSortie, d: DonneesSortie, edite: Date, entreprise = "Entreprise fictive (projet SIRH M2)"): Uint8Array {
  const p = new Page();
  const identite = `${d.prenom} ${d.nom}`;
  const emploi = `${d.poste ?? "Non renseigné"}${d.service ? ` (${d.service})` : ""}${d.categorie ? `, catégorie : ${d.categorie}` : ""}`;
  if (type === "certificat_travail") {
    let y = entete(p, "Certificat de travail", "L1234-19", edite, entreprise);
    y = paragraphe(p, y - 10, `${entreprise} certifie que la personne désignée ci-dessous a été employée dans l'entreprise aux dates et dans l'emploi suivants.`);
    y = champs(p, y - 8, [["Nom et prénom", identite], ["Date d'entrée", dateFr(d.embauche)], ["Date de sortie", dateFr(d.depart)], ["Emploi occupé", emploi], ["Nature du contrat", d.contrat]]);
    y = paragraphe(p, y - 16, "Maintien des garanties de santé et de prévoyance (portabilité) : la personne en bénéficie dans les conditions prévues par l'article L911-8 du Code de la sécurité sociale, sous réserve de justifier de sa prise en charge par l'assurance chômage.");
    paragraphe(p, y - 10, "Certificat remis pour faire valoir ce que de droit.");
    signatures(p, y - 70, ["Fait à ______________, le ____ / ____ / ________", "Le service RH (nom, qualité, signature)"].slice(1));
  } else if (type === "recapitulatif_france_travail") {
    let y = entete(p, "Récapitulatif pour l'attestation France Travail", "R1234-9", edite, entreprise);
    y = paragraphe(p, y - 10, "Informations à reporter dans le signalement de fin de contrat transmis par la DSN (l'attestation employeur est dématérialisée). Ce récapitulatif ne remplace pas la transmission. Le salaire de référence et les périodes de paie viennent de la paie, non gérée par le SIRH.", 92, 9);
    y = champs(p, y - 6, [["Nom et prénom", identite], ["Emploi occupé", emploi], ["Nature du contrat", d.contrat], ["Date d'entrée", dateFr(d.embauche)], ["Dernier jour travaillé", dateFr(d.depart)], ["Motif de la rupture", libelleMotifDepart(d.motif)],
      ["Préavis", d.preavis.duree ? `${d.preavis.libelle}` : d.preavis.libelle], ["Solde de congés payés", d.soldeCp === null ? "Non renseigné" : `${String(d.soldeCp).replace(".", ",")} jour${d.soldeCp > 1 ? "s" : ""} (fiche collaborateur)`],
      ["Salaire de référence, périodes de paie", "À reporter depuis la paie : ____________________"]]);
    signatures(p, y - 20, ["Établi par le service RH (nom, date, signature)"]);
  } else {
    let y = entete(p, "Reçu pour solde de tout compte", "L1234-20", edite, entreprise);
    y = paragraphe(p, y - 10, `Établi pour ${identite}, ${d.contrat}, sortie le ${dateFr(d.depart)}. Il fait l'inventaire des sommes versées à l'occasion de la rupture ou de la fin du contrat. Les montants ne sont pas calculés par le SIRH : à compléter depuis la paie.`, 92, 9);
    if (d.soldeCp !== null) y = paragraphe(p, y - 2, `Rappel : solde de congés payés sur la fiche : ${String(d.soldeCp).replace(".", ",")} jour${d.soldeCp > 1 ? "s" : ""}.`, 92, 9, true);
    y -= 8; p.ligne(40, y, 555, y, 0.8);
    p.texte(44, (y -= 14), "Nature de la somme", 9, true); p.texte(440, y, "Montant brut (€)", 9, true); p.ligne(40, (y -= 5), 555, y, 0.6);
    for (const l of lignesSolde(d)) {
      const t = couper(l.reference ? `${l.libelle} (${l.reference})` : l.libelle, 62);
      y -= 12 + (t.length - 1) * 11; t.forEach((s, i) => p.texte(44, y + (t.length - 1 - i) * 11 + 0, s, 9)); p.rect(438, y - 6, 117, 18, 0.4); y -= 6; p.ligne(40, y - 4, 555, y - 4, 0.3);
    }
    p.texte(44, (y -= 22), "Total brut des sommes versées", 10, true); p.rect(438, y - 6, 117, 18, 0.6);
    y = paragraphe(p, y - 22, "Le reçu peut être dénoncé par la personne dans les 6 mois qui suivent sa signature, par lettre recommandée. Passé ce délai, il devient libératoire pour les sommes qui y figurent (L1234-20).", 92, 9);
    signatures(p, y - 4, ["L'employeur (nom, qualité, signature)", "La personne (« Pour solde de tout compte » + signature)"]);
  }
  p.texte(270, 30, "Page 1 / 1", 9);
  return assembler(p.flux());
}
