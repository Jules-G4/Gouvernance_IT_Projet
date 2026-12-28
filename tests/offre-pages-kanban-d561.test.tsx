// D-561, D-562, D-564 : formulaire d'offre en 2 pages, aperçu Kanban du parcours, page d'offre désencombrée
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import EditeurParcours from "@/components/recrutement/EditeurParcours";

const lire = (f: string) => readFileSync(f, "utf8");

describe("D-562 : le parcours se présente comme le Kanban de l'offre", () => {
  const h = renderToStaticMarkup(<EditeurParcours etapes={["Entretien RH", "Entretien manager"]} onChange={() => {}} memoriser={false} onMemoriser={() => {}} typeContrat="CDI" />);
  it("colonnes de base fixes côte à côte, colonnes d'entretien éditables, ajout d'étape", () => {
    for (const nom of ["Nouveau", "Présélectionné", "Offre envoyée", "Refusé"]) expect(h).toContain(`${nom} (étape fixe)`);
    expect(h).toContain('value="Entretien RH"');
    expect(h).toContain("+ Ajouter une étape");
    expect(h).toContain("Retirer l&#x27;entretien 2");
  });
});

describe("D-561 : formulaire d'offre en 2 pages, saisies conservées", () => {
  const f = lire("src/components/recrutement/FormulaireOffre.tsx");
  it("les deux pages restent montées (masquées), boutons Suivant / Précédent, enregistrement sur la page 2", () => {
    expect(f).toContain('hidden={page !== 1}');
    expect(f).toContain('hidden={page !== 2}');
    expect(f).toContain('id="offre-suivant"');
    expect(f).toContain("Précédent : l&apos;offre");
    expect(f).toContain("Enregistrer et publier");
  });
  it("D-560 : choix mensuel / annuel, conversion avant envoi", () => {
    expect(f).toContain('id="salaire-periode"');
    expect(f).toContain("versMensuel(salMin, periode)");
  });
  it("suppression d'un poste de référence toujours visible, avec confirmation", () => {
    expect(f).toContain("Supprimer un poste de référence");
    expect(f).toContain("FenetreConfirmation");
  });
});

describe("D-564 : page d'une offre désencombrée, rien de supprimé", () => {
  const k = lire("src/components/recrutement/KanbanClient.tsx");
  it("plus de fil d'Ariane ni de bloc vivier en bas ; vivier, mails et gestion s'ouvrent en panneau", () => {
    expect(k).not.toContain("ariane=");
    expect(k).toContain('setPanneau("vivier")');
    expect(k).not.toContain('setPanneau("mails")'); // D-630 : plus de bouton « Mails » (envois automatiques)
    expect(k).toContain("Gérer l'offre");
  });
  it("demande d'origine, coût, parcours, Modifier l'offre restent accessibles", () => {
    for (const x of ["voir la demande du manager", "<CoutOffre", "<PanneauParcours", "Modifier l&apos;offre"]) expect(k).toContain(x);
  });
});

describe("D-565 : « Intégrer » dès l'entretien, sans « Offre envoyée »", () => {
  it("bouton sur les cartes « Entretien planifié » et « Offre envoyée » (RH)", () => {
    expect(lire("src/components/recrutement/KanbanClient.tsx")).toContain('(c.colonne === "Offre envoyée" || (c.colonne === "Entretien planifié" && (kanban.etapesEntretien?.length ?? 1) <= 1)) && ouverte && estRh');
  });
  it("la base autorise Intégré depuis toute étape active (D-158) : pas de migration", () => {
    expect(lire("supabase/migrations/20261201000023_motif_plus_tard_competences_cv.sql")).toContain("l'intégration peut se faire depuis n'importe quelle étape active");
  });
});

import { fusionnerCompetences } from "@/lib/recrutement/onboarding";
import { messageSmic } from "@/lib/recrutement/smic";
describe("D-566 à D-568 : création du collaborateur", () => {
  it("compétences : déclarées + détectées dans le CV, sans doublon", () => {
    expect(fusionnerCompetences(["Excel", "paie"], ["excel", "Paie", "SIRH"])).toEqual(["Excel", "paie", "SIRH"]);
    expect(fusionnerCompetences([], [])).toEqual([]);
  });
  it("SMIC au 01/06/2026 : 1 867,02 € brut/mois à temps plein ; 100 € refusé, CDI et CDD seulement", () => {
    expect((messageSmic({ typeContrat: "CDI", arrivee: "2027-01-04", taux: 1, salaireMensuel: 100 }) ?? "").replace(/\s/g, " ")).toContain("1 867,02 €");
    expect(messageSmic({ typeContrat: "CDI", arrivee: "2027-01-04", taux: 1, salaireMensuel: 1867.02 })).toBeNull();
    expect(messageSmic({ typeContrat: "Stage", arrivee: "2027-01-04", taux: 1, salaireMensuel: 100 })).toBeNull();
  });
  it("l'adresse pro est grisée et jamais saisie ; le message SMIC est sous le champ", () => {
    const c = lire("src/components/recrutement/CreationCollaborateurClient.tsx");
    expect(c).toContain('id="f-ro-email"');
    expect(c).toContain('k === "salaire" ? smic');
    expect(c).not.toContain("Laisse vide");
  });
});
