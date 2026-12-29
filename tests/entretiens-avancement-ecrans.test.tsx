// @vitest-environment node
/** E-02a, RG-ENT-40, 41, 43 : carte d'objectif avec %, mise à jour, validation, repère RH (rendu serveur). */
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {}, push: () => {} }) }));
import ObjectifsBloc from "@/components/entretiens/ObjectifsBloc";
import type { ObjectifSuivi } from "@/lib/entretiens/objectifs";

const base: ObjectifSuivi = {
  id: "o1", intitule: "Chiffre d'affaires", indicateur: "CA", echeance: "2027-12-31", poids: 40, statut: "en_cours", statutLibelle: "En cours", commentaire: null, majLe: null, enRetard: false, historique: [],
  mesure: { mode: "chiffre", modeLibelle: "Chiffré", cible: 100000, unite: "€", sens: "augmenter" as const, depart: null, realise: 120000, pct: 120, depasse: true, commentaire: null },
  etapes: [], proposition: null, repereRh: false, historiqueAvancement: [],
};
const rendu = (o: Partial<ObjectifSuivi>, role: "evalue" | "evaluateur" | "lecture", peut: boolean) =>
  renderToString(<ObjectifsBloc bloc={{ historique: [], objectifs: { entretienId: "e", campagne: "Annuel 2027", signeLe: "2027-03-10", liste: [{ ...base, ...o }], peutMettreAJour: peut, role } }} />).replace(/&#x27;/g, "'");

describe("Carte d'objectif avec avancement", () => {
  it("affiche le % (120 %), « Objectif dépassé », le détail chiffré ; le repère RH seulement s'il est autorisé", () => {
    const h = rendu({}, "evalue", true);
    for (const t of ["120 %", "Objectif dépassé", "120000 sur 100000 €", 'role="progressbar"', "Mettre à jour"]) expect(h, t).toContain(t);
    expect(h).not.toContain("revue RH");
    expect(rendu({ repereRh: true }, "evaluateur", true)).toContain("à reconnaître lors de la revue RH");
  });
  it("l'évalué voit « En attente de validation » ; l'évaluateur voit Valider et Refuser", () => {
    const p = { realise: 150000, etapesFaites: [], pct: 150, commentaire: "Super", le: "2027-06-01T10:00:00Z", auteur: "Alice DUPONT" };
    expect(rendu({ proposition: p }, "evalue", true)).toContain("En attente de validation par ton manager : 150 % proposé");
    const h = rendu({ proposition: p }, "evaluateur", true);
    for (const t of ["Alice DUPONT", "propose 150 %", "Valider", "Refuser"]) expect(h, t).toContain(t);
  });
  it("objectif qualitatif : l'évalué ne peut pas mettre à jour (c'est son manager) ; lecture seule : pas de bouton", () => {
    const q = { mesure: { ...base.mesure, mode: "qualitatif" as const, modeLibelle: "Qualitatif", pct: 50, depasse: false } };
    expect(rendu(q, "evalue", true)).not.toContain("Mettre à jour l&#x27;avancement");
    expect(rendu(q, "evaluateur", true)).toContain("Mettre à jour");
    expect(rendu({}, "lecture", false)).not.toContain("Mettre à jour");
  });
});
