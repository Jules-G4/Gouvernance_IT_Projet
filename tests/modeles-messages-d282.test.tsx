// @vitest-environment node
/** RG-REC-120 (D-282) : messages au candidat selon l'étape (textes, insertions autorisées, aucune donnée interdite, aucun envoi, réservé au RH gestionnaire). */
import { readFileSync } from "node:fs";
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";
import ModelesMessages from "@/components/recrutement/ModelesMessages";
import { lienMessagerie, modelesEtape, prochainEntretien } from "@/lib/recrutement/modeles-messages";
import type { FicheVue } from "@/lib/recrutement/fiche";
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");

const D = { prenom: " Karim ", nom: "BENALI", poste: "Chargé(e)  de paie", entretien: null, delaiReponse: null };

describe("RG-REC-120 : modèles par étape", () => {
  it("point 2 : un jeu de modèles par colonne active ; rien pour Refusé (modèles de refus) ni Intégré", () => {
    const ids = (c: string) => modelesEtape(c, D).map((m) => m.id);
    expect(ids("Nouveau")).toEqual(["accuse"]);
    expect(ids("Présélectionné")).toEqual(["proposition", "accuse"]);
    expect(ids("Entretien planifié")).toEqual(["confirmation", "proposition"]);
    expect(ids("Offre envoyée")).toEqual(["offre", "relance"]);
    expect(ids("Refusé")).toEqual([]);
    expect(ids("Intégré")).toEqual([]);
  });
  it("prénom, nom et poste nettoyés et insérés, objet renseigné, signature à compléter", () => {
    for (const c of ["Nouveau", "Présélectionné", "Entretien planifié", "Offre envoyée"]) for (const m of modelesEtape(c, D)) {
      expect(m.texte, m.id).toContain("Bonjour Karim BENALI,");
      expect(m.objet, m.id).toContain("Chargé(e) de paie");
      expect(m.texte, m.id).toContain("[Ton prénom et ton nom]");
    }
  });
  it("confirmation : date et heure de Paris de l'entretien, lien de visio ; sinon zones à compléter", () => {
    const visio = modelesEtape("Entretien planifié", { ...D, entretien: { debut: "2027-01-12T09:30:00Z", type: "Visio", lienVisio: "https://visio.example/abc" } })[0];
    expect(visio.texte).toContain("le 12/01/2027 à 10:30, en visio, à ce lien : https://visio.example/abc");
    expect(modelesEtape("Entretien planifié", { ...D, entretien: { debut: "2027-01-12T09:30:00Z", type: "Présentiel", lienVisio: null } })[0].texte).toContain("[adresse à compléter]");
    expect(modelesEtape("Entretien planifié", D)[0].texte).toContain("le [date et heure]");
  });
  it("offre : date de réponse saisie, sinon « [date] » ; jamais de date inventée", () => {
    expect(modelesEtape("Offre envoyée", { ...D, delaiReponse: "2027-01-08" })[0].texte).toContain("avant le 08/01/2027");
    expect(modelesEtape("Offre envoyée", D)[1].texte).toContain("avant le [date]");
  });
  it("aucune note, appréciation, motif ou commentaire : la fonction ne les reçoit pas", () => {
    const tout = JSON.stringify(modelesEtape("Entretien planifié", { ...D, note: "Trop junior", appreciation: "Insuffisant", motif: "x" } as never));
    for (const interdit of ["Trop junior", "Insuffisant", "motif"]) expect(tout).not.toContain(interdit);
  });
  it("point 1 : prochain entretien = le plus proche à venir, jamais annulé ni passé", () => {
    const l = [
      { id: "a", debut: "2027-01-10T09:00:00Z", statut: "annule" },
      { id: "b", debut: "2027-01-20T09:00:00Z", statut: "planifie" },
      { id: "c", debut: "2027-01-15T09:00:00Z", statut: "planifie" },
      { id: "d", debut: "2026-12-01T09:00:00Z", statut: "planifie" },
    ];
    expect(prochainEntretien(l, new Date("2027-01-05T00:00:00Z"))?.id).toBe("c");
    expect(prochainEntretien(l, new Date("2027-02-01T00:00:00Z"))).toBeNull();
  });
  it("lien de messagerie : adresse, objet et texte encodés ; ouvert par le poste, aucun envoi par l'application", () => {
    const m = modelesEtape("Nouveau", D)[0];
    const l = lienMessagerie("k.benali@example.org", m);
    expect(l.startsWith("mailto:k.benali%40example.org?subject=")).toBe(true);
    expect(decodeURIComponent(l.split("&body=")[1])).toBe(m.texte);
  });
});

describe("RG-REC-120 : affichage et droits", () => {
  const fiche = { id: "x", prenom: "Karim", nom: "BENALI", email: "k.benali@example.org", colonne: "Nouveau", entretiens: [], lectureSeule: false } as unknown as FicheVue;
  it("mention « Relis avant d'envoyer », bouton Copier nommé, lien messagerie, envoi depuis la fiche (RG-REC-126)", () => {
    const h = renderToString(<ModelesMessages fiche={fiche} poste="Chargé(e) de paie" />);
    expect(h).toContain("Message au candidat");
    expect(h).toContain("Copier le message « Accusé de réception »");
    expect(h).toContain("Ouvrir dans ma messagerie");
    expect(h).toContain("Envoyer le message « Accusé de réception » au candidat");
  });
  it("rien pour une colonne sans modèle ; réservé au RH sur une fiche modifiable (PanneauCandidat)", () => {
    expect(renderToString(<ModelesMessages fiche={{ ...fiche, colonne: "Refusé" } as FicheVue} poste="P" />)).toBe("");
    expect(readFileSync("src/components/recrutement/PanneauCandidat.tsx", "utf8")).toMatch(/\{rh && modifiable && poste && <ModelesMessages fiche=\{fiche\} poste=\{poste\} onEnvoye=\{recharger\} \/>\}/);
  });
});
