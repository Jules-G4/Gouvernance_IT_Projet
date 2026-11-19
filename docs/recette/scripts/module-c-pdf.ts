/** testeur-qa : fabrique un PDF d'entretien d'exemple (données fictives) avec un texte très long SANS espace, pour juger la lisibilité. Usage : npx tsx docs/recette/scripts/module-c-pdf.ts <sortie.pdf> */
import { writeFileSync } from "node:fs";
import { genererPdfEntretien } from "@/lib/entretiens/pdf";
const long = "A".repeat(180);
const e = {
  id: "x", campagne: { nom: "Entretien annuel 2027", type: "annuel", typeLibelle: "Annuel d'évaluation", dateDebut: "2027-01-04", dateCloture: "2027-03-31" },
  evalue: { id: 1042, nom: "Julie MORIN", poste: "Commerciale" }, evaluateur: { id: 1046, nom: "Olivier BERTRAND" }, managerInactif: null, statut: "signe", statutLibelle: "Signé", role: "lecture", masque: false, enRetard: false,
  bilanEvaluateur: `Très bonne année. ${long}`, bilanEvalue: "Bilan de la personne évaluée. ".repeat(30), souhaitMobilite: null, souhaitFormation: "Formation", souhaitEvolution: null, actionsFormation: null,
  evaluationGlobale: 3, evaluationLibelle: "Atteint", commentaireEvalue: "Merci", accordEvalue: "accord",
  competences: [{ rang: 1, competence: "Négociation", note: 4, commentaire: null }], objectifs: [{ id: "o", rang: 1, intitule: "Objectif un", indicateur: "CA", echeance: "2027-12-31", poids: 100, statut: "non_demarre", commentaire: null, majLe: null }],
  soumisLe: "2027-02-15T09:00:00Z", vuLe: "2027-02-16T09:00:00Z", finaliseLe: "2027-02-17T09:00:00Z", droits: {},
} as never;
writeFileSync(process.argv[2], genererPdfEntretien(e, new Date("2027-02-17T10:00:00Z")));
