// @vitest-environment node
/** Modèles de refus à copier (D-090 P2 étape 5) : texte, insertions autorisées, jamais le motif ni le commentaire, droits identiques à ceux du refus, aucun envoi. */
import { readFileSync } from "node:fs";
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ctx, monde, brancher, CARTE, type Monde } from "./aides-recrutement";
import ModelesRefus from "@/components/recrutement/ModelesRefus";
import { MENTION_RELIRE, modelesRefus } from "@/lib/recrutement/modeles-refus";
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");

const C = { prenom: "Karim", nom: "BENALI", poste: "Chargé(e) de paie" };

describe("Texte des modèles", () => {
  it("deux modèles : refus direct et refus après entretien, avec prénom, nom et poste insérés", () => {
    const m = modelesRefus(C);
    expect(m.map((x) => x.libelle)).toEqual(["Refus direct", "Refus après entretien"]);
    for (const x of m) for (const t of ["Bonjour Karim BENALI", "Chargé(e) de paie", "plein succès", "[Ton prénom et ton nom]"]) expect(x.texte).toContain(t);
    expect(m[1].texte).toContain("d'avoir pris le temps d'échanger");
    expect(m[0].texte).not.toContain("d'échanger");
  });
  it("le motif interne et le commentaire RH ne sont jamais repris : la fonction ne les reçoit même pas", () => {
    const m = modelesRefus({ ...C, motif: "Compétences insuffisantes", commentaire: "Trop junior" } as never);
    const tout = JSON.stringify(m);
    for (const interdit of ["Compétences insuffisantes", "Trop junior", "motif", "commentaire", "Refusé", "example"]) expect(tout).not.toContain(interdit);
  });
  it("les espaces superflus des noms sont nettoyés", () => {
    expect(modelesRefus({ prenom: "  Léa ", nom: "DE   LA  TOUR", poste: " Poste  X " })[0].texte).toContain("Bonjour Léa DE LA TOUR,");
  });
});

describe("Affichage", () => {
  it("mention « Relis avant d'envoyer », bouton « Copier » nommé pour chaque modèle, zones de texte en lecture seule, aucun envoi", () => {
    const h = renderToString(<ModelesRefus {...C} />);
    expect(h).toContain(MENTION_RELIRE.replace("'", "&#x27;"));
    expect(h).toContain("Copier le modèle « Refus direct »");
    expect(h).toContain("Copier le modèle « Refus après entretien »");
    expect(h).toContain("readOnly");
    expect(h).toContain("copier ce texte");
    expect(h).not.toMatch(/mailto:|Envoyer le mail/); // sans carteId (manager) : pas de bouton d'envoi
  });
  it("le composant n'est affiché que pour une candidature en « Refusé » et ne reçoit que prénom, nom et poste", () => {
    const panneau = readFileSync("src/components/recrutement/PanneauCandidat.tsx", "utf8");
    expect(panneau).toMatch(/fiche\.colonne === "Refusé" && poste && <ModelesRefus prenom=\{fiche\.prenom\} nom=\{fiche\.nom\} poste=\{poste\} carteId=\{rh && fiche\.email \? fiche\.id : undefined\} \/>/);
    expect(readFileSync("src/components/recrutement/ModelesRefus.tsx", "utf8")).not.toMatch(/fiche\.motif|\.commentaire|historique/);
  });
});

describe("Droits : la fiche qui porte les modèles est celle du refus (RH et manager rattaché seulement)", () => {
  let m: Monde;
  let svc: typeof import("@/lib/recrutement/fiche");
  beforeEach(async () => {
    vi.resetModules();
    m = monde();
    m.tables.candidatures[0].colonne = "Refusé";
    brancher(m);
    svc = await import("@/lib/recrutement/fiche");
  });
  it("1091 (RH) et 1002 (manager rattaché) ouvrent la fiche ; 1094, 1004 et un RH hors vue RH : refus neutre", async () => {
    expect((await svc.ficheCandidat(ctx(1091, "RH_ADMIN", "rh"), CARTE)).statut).toBe("ok");
    expect((await svc.ficheCandidat(ctx(1002, "MANAGER", "manager"), CARTE)).statut).toBe("ok");
    for (const c of [ctx(1094, "MANAGER", "manager"), ctx(1004, "COLLABORATEUR", "collaborateur"), ctx(1091, "RH_ADMIN", "manager"), ctx(1091, "RH_ADMIN", "collaborateur")]) {
      expect(await svc.ficheCandidat(c, CARTE)).toEqual({ statut: "refuse" });
    }
  });
});
