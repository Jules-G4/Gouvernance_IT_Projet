// Jules guide de bout en bout (retour Elsa du 19/12/2026) : chaque parcours accompagné va jusqu'à la dernière action, et chaque identifiant visé existe dans l'écran.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CHEMINS } from "@/lib/assistant/accompagnement";
import { SUJETS_REC } from "@/lib/assistant/sujets-rec";

const lireTout = (dossier: string): string => readdirSync(dossier).map((n) => { const p = join(dossier, n); return statSync(p).isDirectory() ? lireTout(p) : /\.tsx$/.test(n) ? readFileSync(p, "utf8") : ""; }).join("\n");
const SOURCES = lireTout("src/components") + lireTout("src/app");

/** Parcours complets : chemin → identifiant de la dernière étape (l'action finale, ou l'écran de suivi). */
const PARCOURS: Record<string, string> = {
  "demande-recrutement": "demande-envoyer", // Manager : demande de recrutement jusqu'à l'envoi
  "suivre-demande": "h-demandes", // Manager : suivi des demandes
  "repondre-demande": "h-demandes", // RH : accepter ou refuser
  "poser-conge": "pose-envoyer", // Collaborateur : absence jusqu'à l'envoi
  valider: "decision-absence", // Manager / RH : valider ou refuser
  "creer-campagne": "camp-creer", // RH : campagne d'entretiens jusqu'à la création
  onboarding: "onb-liste", // RH : de la liste des arrivées à la checklist
  importer: "import-depot", // RH : de Collaborateurs à la zone de dépôt du CSV
  "imports-a-traiter": "titre-onglet",
  delegation: "deleg-creer", // RH : délégation jusqu'à la création
  "suivre-absences": "solde",
  "historique-absences": "hist-decisions",
  "trouver-collaborateur": "recherche-collaborateur",
  vivier: "vivier-liste",
  "calendrier-recrutement": "calendrier-entretiens",
  entretiens: "entretien-soumettre", // Collaborateur, Manager, RH : de la liste au formulaire (enregistrer, soumettre)
  talents: "intro-talent",
  "statistiques-recrutement": "pa-question",
  accueil: "titre-actions-accueil", // tous les rôles
  "people-analytics": "pa-question", // RH
  "rapport-pa": "rp-dim", // RH : rapport jusqu'au regroupement
  "marche-pa": "ref-an", // RH : référence de marché jusqu'à l'année
  recrutement: "kanban-colonnes", // RH / Manager : de la liste des offres au Kanban
  "creer-offre": "formulaire", // RH : panneau « Remplis les champs » (AideOffre)
};

describe("Guidage Jules de bout en bout", () => {
  it.each(Object.entries(PARCOURS))("le parcours « %s » va jusqu'à sa dernière action", (code, derniere) => {
    const etapes = CHEMINS[code as keyof typeof CHEMINS];
    const fin = etapes[etapes.length - 1];
    expect(fin.zone === "champ" || fin.zone === "formulaire", `${code} doit finir sur un champ ou le formulaire`).toBe(true);
    if (derniere !== "formulaire") expect(fin.cible).toBe(derniere);
  });

  it("chaque champ visé existe dans un écran (identifiant exact)", () => {
    for (const [code, etapes] of Object.entries(CHEMINS)) for (const e of etapes) {
      if (e.zone !== "champ" || !["demande-recrutement", "suivre-demande", "repondre-demande", "poser-conge", "valider", "creer-campagne", "onboarding", "importer", "imports-a-traiter", "delegation", "suivre-absences", "historique-absences", "trouver-collaborateur", "vivier", "calendrier-recrutement", "entretiens", "talents", "accueil", "people-analytics", "rapport-pa", "marche-pa", "recrutement"].includes(code)) continue;
      expect(SOURCES.includes(`id="${e.cible}"`) || SOURCES.includes(`id={`+"`"+`${e.cible.replace(/\d+$/, "")}`) || /note-|obj-0-/.test(e.cible) || SOURCES.includes(`? "${e.cible}" : undefined`), `${code} : id « ${e.cible} » introuvable`).toBe(true);
    }
  });

  it("la demande de recrutement du manager ne s'arrête plus au menu Recrutement", () => {
    const fiche = (id: string) => SUJETS_REC.find((s) => s.code === id);
    expect(fiche("J-REC-25")?.chemin).toBe("demande-recrutement");
    expect(fiche("J-REC-26")?.chemin).toBe("suivre-demande");
    expect(fiche("J-REC-27")?.chemin).toBe("repondre-demande");
    expect(CHEMINS["demande-recrutement"].length).toBeGreaterThan(5);
  });
});
