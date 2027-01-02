/**
 * Plateau « jeu de l'oie » d'un entretien (D-672, maquette validée le 28/12/2026) : calcul pur des cases et de la case en cours.
 * RG-ENT-103 : après une réouverture (« Reprendre la main »), Programmation, Préparation et Entretien restent « Fait », l'étape en cours est Rédaction.
 * Aucune étape inventée : tout vient de données déjà lues (créneau choisi, préparation faite, statut, « Vu », signature). Jamais de contenu d'entretien.
 * Droits : le plateau n'est affiché que pour l'évaluateur et la personne évaluée (jamais en vue RH, RG-ENT-28) ; la mention « À toi » est relative au lecteur.
 */
import type { StatutEntretien } from "./regles";

export type EtatCase = "fait" | "ici" | "a_venir";
export interface CasePlateau { id: "programmation" | "preparation" | "entretien" | "redaction" | "relecture" | "signature"; titre: string; sous: string; etat: EtatCase; qui: string }
export interface DonneesPlateau {
  /** Rôle du lecteur : la personne évaluée (« evalue ») ou l'évaluateur. */
  role: "evalue" | "evaluateur"; annuel: boolean; statut: StatutEntretien; dateEntretien: string | null; preparationFaite: boolean; vu: boolean;
  /** Nom de l'autre personne (évaluateur vu par la personne évaluée, ou l'inverse). */
  autre: string; aujourdhui: string;
  /** RG-ENT-103 : l'évaluateur a rouvert l'entretien (signal « reprise ») : les étapes déjà faites restent acquises. */
  repris?: boolean;
}
const dateCourte = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
const heure = (d: string) => { const [h, m] = d.slice(11, 16).split(":"); return m === "00" ? `${Number(h)} h` : `${Number(h)} h ${m}`; };

export function plateauEntretien(d: DonneesPlateau): CasePlateau[] {
  const date = d.dateEntretien;
  const jour = date ? date.slice(0, 10) : null;
  const signe = d.statut === "signe";
  const soumis = d.statut === "soumis" || signe;
  const acquis = soumis || (d.repris === true && d.statut === "en_cours");
  const fait: Record<CasePlateau["id"], boolean> = {
    programmation: date !== null || acquis,
    preparation: d.preparationFaite || acquis,
    entretien: (jour !== null && jour < d.aujourdhui) || acquis,
    redaction: soumis,
    relecture: d.vu || signe,
    signature: signe,
  };
  const acteur: Record<CasePlateau["id"], "evaluateur" | "evalue" | "tous"> = { programmation: "evaluateur", preparation: "evalue", entretien: "tous", redaction: "evaluateur", relecture: "evalue", signature: "evaluateur" };
  const base: Omit<CasePlateau, "etat" | "qui">[] = [
    { id: "programmation", titre: "Programmation", sous: date ? `Date choisie : ${dateCourte(date)}` : fait.programmation ? "Entretien programmé" : "À planifier" },
    ...(d.annuel ? [{ id: "preparation" as const, titre: "Préparation", sous: fait.preparation ? "Préparation faite" : "Ressenti par compétence" }] : []),
    { id: "entretien", titre: "Entretien", sous: date ? `${dateCourte(date)} à ${heure(date)}` : fait.entretien ? "Entretien réalisé" : "Date à fixer" },
    { id: "redaction", titre: "Rédaction", sous: fait.redaction ? "Formulaire envoyé" : d.role === "evaluateur" ? "Formulaire à compléter" : `${d.autre} rédige` },   // 7e passe : une étape « Fait » n'annonce plus « à compléter » ni « rédige »
    { id: "relecture", titre: "Relecture", sous: "Vu et pris connaissance" },
    { id: "signature", titre: "Signature", sous: signe ? "Entretien signé" : "Entretien à signer" },
  ];
  const premier = base.find((c) => !fait[c.id])?.id ?? null;
  return base.map((c) => {
    const etat: EtatCase = fait[c.id] ? "fait" : c.id === premier ? "ici" : "a_venir";
    const a = acteur[c.id];
    const qui = etat === "fait" ? (c.id === "signature" ? "Signé" : "Fait") : a === "tous" ? "Vous deux" : a === d.role ? "À toi" : d.autre;
    return { ...c, etat, qui };
  });
}
