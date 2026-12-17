// D-630 : retours d'Elsa PAYAN du 16/12 (mails automatiques, historique, Jules, écrans du recrutement). Règles : RG-REC-153 (amendement), RG-REC-127.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { modelesEtape } from "@/lib/recrutement/modeles-messages";
import { phrases } from "@/components/jules/TiroirJules";
import { tachesRecrutement } from "@/lib/recrutement/a-faire";

const lire = (p: string) => readFileSync(p, "utf8");
const base = { prenom: "Alice", nom: "Durand", poste: "Gestionnaire paie", delaiReponse: null };

describe("D-630 : modèles de mails", () => {
  it("« Présélection » existe pour une candidature présélectionnée ; « Proposition d'entretien » n'est plus proposée", () => {
    const ids = modelesEtape("Présélectionné", { ...base, entretien: null }).map((m) => m.id);
    expect(ids).toContain("preselection");
    expect(ids).not.toContain("proposition");
    expect(modelesEtape("Entretien planifié", { ...base, entretien: { debut: "2027-01-05T09:00:00Z", type: "Présentiel", lienVisio: null } }).map((m) => m.id)).toEqual(["confirmation"]);
  });
  it("la confirmation reprend l'adresse saisie, plus jamais « [adresse à compléter] »", () => {
    const avec = modelesEtape("Entretien planifié", { ...base, entretien: { debut: "2027-01-05T09:00:00Z", type: "Présentiel", lienVisio: null, lieu: "12 rue de Rivoli, Paris" } })[0].texte;
    expect(avec).toContain("12 rue de Rivoli, Paris");
    const sans = modelesEtape("Entretien planifié", { ...base, entretien: { debut: "2027-01-05T09:00:00Z", type: "Présentiel", lienVisio: null } })[0].texte;
    expect(sans.replace("[Ton prénom et ton nom]", "").replace("[Ton service]", "")).not.toMatch(/\[[^\]]+\]/);
  });
  it("le mail de refus contient le motif ; la date de réponse absente ne laisse aucun crochet", () => {
    const refus = modelesEtape("Refusé", { ...base, entretien: null, motif: "Compétences insuffisantes" })[0].texte;
    expect(refus).toContain("Compétences insuffisantes");
    const offre = modelesEtape("Offre envoyée", { ...base, entretien: null }).map((m) => m.texte.replace("[Ton prénom et ton nom]", "").replace("[Ton service]", "")).join("\n");
    expect(offre).not.toMatch(/\[[^\]]+\]/);
  });
});

describe("D-630 : mails sans bouton", () => {
  it("plus d'onglet ni de bouton « Mails » ; page et composant de masse retirés", () => {
    expect(lire("src/components/recrutement/OngletsRecrutement.tsx")).not.toContain("/recrutement/mails");
    expect(lire("src/components/recrutement/KanbanClient.tsx")).not.toContain("MailsMasseClient");
  });
  it("les mails partent aux mouvements : présélection, offre, refus avec motif, refus des autres à l'intégration, confirmation à la planification", () => {
    const c = lire("src/lib/recrutement/candidats.ts");
    for (const x of ['"preselection"', '"offre"', "envoyerRefusAuto", '"refus_direct"', "MOTIF_POURVU"]) expect(c).toContain(x);
    expect(lire("src/lib/recrutement/entretiens.ts")).toContain('"confirmation"');
    expect(lire("src/lib/recrutement/fiche.ts")).toContain("envoyerRefusAuto"); // « Motif à préciser » : le mail part à la précision
  });
  it("proposer un profil du vivier à une offre n'envoie aucun mail (l'accusé automatique ne se déclenche qu'au dépôt sur le site carrière)", () => {
    expect(lire("src/lib/recrutement/vivier.ts")).not.toMatch(/envoyerCourriels|accuseAutomatique|envoyerMailAutomatique/);
    expect(lire("src/lib/recrutement/vivier-propositions.ts")).not.toMatch(/envoyerCourriels|accuseAutomatique|envoyerMailAutomatique/);
  });
  it("la fenêtre « Créer le collaborateur » n'affiche plus la liste des autres candidats", () => {
    const k = lire("src/components/recrutement/KanbanClient.tsx");
    expect(k).toContain("envoi automatique des mails de refus aux candidats pour le motif suivant : personne déjà recrutée");
    expect(k).not.toContain("<ListeAClore");
  });
});

describe("D-630 : Jules", () => {
  it("une phrase entre guillemets français n'est jamais coupée, point final compris", () => {
    expect(phrases("Dis-moi par exemple « Comment poser un congé ? ». Je t'explique.")).toEqual(["Dis-moi par exemple « Comment poser un congé ? ».", "Je t'explique."]);
    expect(phrases("Bonjour ! Qu'est-ce que je peux faire pour toi ?")).toEqual(["Bonjour !", "Qu'est-ce que je peux faire pour toi ?"]);
  });
  it("pas de puce pour une salutation : les puces demandent au moins deux phrases après le résumé", () => {
    const t = lire("src/components/jules/TiroirJules.tsx");
    expect(t).toContain("suite.length === 1 && <p>");
    expect(t).toContain("suite.length > 1 && <ul");
  });
});

describe("D-630 : écrans du recrutement", () => {
  it("« Trier » du bloc « À faire » ouvre l'offre avec le tri ouvert", () => {
    const t = tachesRecrutement([{ id: "o1", intitule: "Poste", statut: "publiee", mienne: true, etapes: { Nouveau: 2 } } as never], "2026-12-17");
    expect(t.find((x) => x.genre === "Tri")?.href).toBe("/recrutement/offres/o1?tri=nouveau");
  });
  it("création d'offre : « Kanban » remplace « Entretiens », la fourchette de salaire est en page 1", () => {
    const f = lire("src/components/recrutement/FormulaireOffre.tsx");
    expect(f).toContain('<h2 id="h-parcours">Kanban</h2>');
    expect(f.indexOf('id="h-salaire"')).toBeLessThan(f.indexOf('<div hidden={page !== 2}'));
  });
  it("« Gérer l'offre » ouvre directement « Modifier l'offre » et l'enregistrement revient à l'offre", () => {
    expect(lire("src/components/recrutement/KanbanClient.tsx")).toContain('href={`/recrutement/offres/${offre.id}/modifier`} variante="secondaire">Gérer l&apos;offre');
    expect(lire("src/components/recrutement/FormulaireOffre.tsx")).toContain("`/recrutement/offres/${r.id}`");
  });
  it("fiche Onboarding sans fil d'Ariane ; checklist sur une ligne ; Kanban sur une seule ligne", () => {
    expect(lire("src/components/recrutement/OnboardingClient.tsx")).not.toContain("ariane=");
    expect(lire("src/app/(app)/onboarding/page.tsx")).toContain('whiteSpace: "nowrap"');
    expect(lire("src/components/recrutement/recrutement.module.css")).toMatch(/\.kanban \{[^}]*grid-auto-flow: column/);
  });
});
