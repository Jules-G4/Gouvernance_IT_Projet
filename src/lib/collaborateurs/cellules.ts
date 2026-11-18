/**
 * Contenu des cellules de la liste des collaborateurs, partagé par l'ÉCRAN (texte filtré) et l'EXPORT (valeurs écrites),
 * pour que « ce que je vois est ce que j'exporte » (RG-GTA-105) : le filtre d'une colonne porte sur le même texte des deux côtés.
 */
import { dateCourte, nombreFrancais } from "@/lib/format";
import { FICHE, LISTE } from "@/lib/libelles";
import type { Cellule } from "@/lib/export/xlsx";
import type { ValeurTri } from "@/lib/tableau";
import type { LigneListe } from "./liste";

const vide = (v: string | null | undefined) => (v === null || v === undefined || v === "" ? FICHE.vide : v);

function solde(valeur: number | null, type: string): string {
  if (valeur === null) return FICHE.nonApplicable(type === "Freelance" ? "Freelance" : "Stage");
  return valeur < 0 ? FICHE.negatif(valeur) : FICHE.jours(valeur);
}

export function nomManager(l: LigneListe): string {
  return l.manager ? `${l.manager.nom} ${l.manager.prenom}${l.manager.actif ? "" : ` (${FICHE.managerInactif})`}` : FICHE.vide;
}

/** Texte affiché dans la cellule (celui que filtre la colonne). */
export function texteListe(l: LigneListe, cle: string): string {
  switch (cle) {
    case "id": return String(l.id);
    case "nom": return l.nom;
    case "prenom": return l.prenom;
    case "poste": return l.poste;
    case "service": return l.service;
    case "contrat": return l.typeContrat;
    case "statut": return l.actif === false ? LISTE.inactif : LISTE.actif;
    case "embauche": return dateCourte(l.dateEmbauche);
    case "manager": return nomManager(l);
    case "cp": return solde(l.soldeCp, l.typeContrat);
    case "rtt": return solde(l.soldeRtt, l.typeContrat);
    case "email": return vide(l.email);
    case "categorie": return vide(l.categorie);
    case "taux": return l.taux !== undefined ? `${nombreFrancais(Math.round(l.taux * 100))} %` : FICHE.vide;
    case "fin": return l.dateFin ? dateCourte(l.dateFin) : FICHE.vide;
    case "formation": return vide(l.niveauFormation);
    case "competences": return vide(l.competencesCles?.split("|").join(", "));
    default: return "";
  }
}

/** Valeur de tri (dates en ISO, soldes et taux en nombres, identifiant en nombre). */
export function triListe(l: LigneListe, cle: string): ValeurTri {
  switch (cle) {
    case "id": return l.id;
    case "embauche": return l.dateEmbauche;
    case "fin": return l.dateFin ?? null;
    case "cp": return l.soldeCp;
    case "rtt": return l.soldeRtt;
    case "taux": return l.taux ?? null;
    default: return texteListe(l, cle);
  }
}

/** Valeur écrite dans le fichier Excel : vrais nombres, vraies dates, textes (neutralisés à l'écriture). RG-GTA-107. */
export function valeurExport(l: LigneListe, cle: string): Cellule {
  switch (cle) {
    case "id": return l.id;
    case "embauche": return { date: l.dateEmbauche };
    case "fin": return l.dateFin ? { date: l.dateFin } : "";
    case "cp": return l.soldeCp === null ? texteListe(l, cle) : l.soldeCp;
    case "rtt": return l.soldeRtt === null ? texteListe(l, cle) : l.soldeRtt;
    case "taux": return l.taux !== undefined ? l.taux : "";
    case "email": return l.email ?? "";
    case "categorie": return l.categorie ?? "";
    case "formation": return l.niveauFormation ?? "";
    case "competences": return l.competencesCles?.split("|").join(", ") ?? "";
    case "manager": return l.manager ? nomManager(l) : "";
    default: return texteListe(l, cle);
  }
}
