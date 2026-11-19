// @vitest-environment node
/** Liste nominative à la clôture d'une offre (D-090 P2 étape 3, RG-REC-15) : contenu, ordre, droits côté serveur, affichage. */
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ctx, monde, brancher, OFFRE, type Monde } from "./aides-recrutement";
import { candidaturesAClore } from "@/lib/recrutement/cloture";
import ListeAClore from "@/components/recrutement/ListeAClore";
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");

let m: Monde;
let svc: typeof import("@/lib/recrutement/offres");
const cand = (id: string, prenom: string, nom: string, colonne: string) => ({ id, offre_id: OFFRE, nom, prenom, email: `${id}@example.org`, telephone: "06 00 00 00 00", source: "LinkedIn", date_candidature: "2026-12-15", colonne, competences: ["SIRH"], cv_type: null });
beforeEach(async () => {
  vi.resetModules();
  m = monde();
  m.tables.candidatures.push(cand("c2", "Karim", "BENALI", "Présélectionné"), cand("c3", "Zoé", "ARNAUD", "Refusé"), cand("c4", "Paul", "DURAND", "Intégré"), cand("c5", "Inès", "ALBERT", "Offre envoyée"));
  brancher(m);
  svc = await import("@/lib/recrutement/offres");
});

describe("Calcul de la liste (RG-REC-15)", () => {
  const cartes = [
    { id: "1", prenom: "Léa", nom: "MARCHAND", colonne: "Nouveau" as const }, { id: "2", prenom: "Karim", nom: "BENALI", colonne: "Présélectionné" as const },
    { id: "3", prenom: "Zoé", nom: "ARNAUD", colonne: "Refusé" as const }, { id: "4", prenom: "Paul", nom: "DURAND", colonne: "Intégré" as const },
  ];
  it("seules les colonnes actives sont listées, triées par nom ; Refusé et Intégré ne le sont pas", () => {
    expect(candidaturesAClore(cartes).map((c) => `${c.prenom} ${c.nom}`)).toEqual(["Karim BENALI", "Léa MARCHAND"]);
  });
  it("la candidature qui est intégrée n'est pas dans la liste des refusées", () => {
    expect(candidaturesAClore([...cartes, { id: "5", prenom: "Inès", nom: "ALBERT", colonne: "Offre envoyée" as const }], "5").map((c) => c.nom)).toEqual(["BENALI", "MARCHAND"]);
  });
  it("aucune donnée en plus que le prénom, le nom et l'étape", () => {
    expect(Object.keys(candidaturesAClore(cartes)[0]).sort()).toEqual(["colonne", "nom", "prenom"]);
  });
});

describe("Droit côté serveur : seul le RH en vue RH obtient la liste", () => {
  it("1091 (RH, vue RH) : 3 candidatures actives, nom, prénom et étape seulement", async () => {
    const r = await svc.candidaturesAClorePour(ctx(1091, "RH_ADMIN", "rh"), OFFRE);
    expect(r).toEqual([{ prenom: "Inès", nom: "ALBERT", colonne: "Offre envoyée" }, { prenom: "Karim", nom: "BENALI", colonne: "Présélectionné" }, { prenom: "Léa", nom: "MARCHAND", colonne: "Nouveau" }]);
    expect(JSON.stringify(r)).not.toMatch(/example\.org|06 00|SIRH|LinkedIn/);
  });
  it("le manager rattaché 1002, 1094, le collaborateur 1004 et un RH hors vue RH : aucune liste (null)", async () => {
    for (const c of [ctx(1002, "MANAGER", "manager"), ctx(1094, "MANAGER", "manager"), ctx(1004, "COLLABORATEUR", "collaborateur"), ctx(1091, "RH_ADMIN", "manager"), ctx(1091, "RH_ADMIN", "collaborateur")]) {
      expect(await svc.candidaturesAClorePour(c, OFFRE)).toBeNull();
    }
  });
  it("identifiant d'offre invalide ou inconnu : null", async () => {
    expect(await svc.candidaturesAClorePour(ctx(1091, "RH_ADMIN", "rh"), "1")).toBeNull();
    expect(await svc.candidaturesAClorePour(ctx(1091, "RH_ADMIN", "rh"), "33333333-3333-4333-8333-333333333333")).toBeNull();
  });
});

describe("Affichage dans la fenêtre de confirmation", () => {
  it("liste nominative avec l'étape et le motif ; pluriel ; rien s'il n'y a personne", () => {
    const h = renderToString(<ListeAClore lignes={[{ prenom: "Karim", nom: "BENALI", colonne: "Présélectionné" }, { prenom: "Léa", nom: "MARCHAND", colonne: "Nouveau" }]} />);
    for (const t of ["2 candidatures qui passeront en « Refusé »", "poste pourvu ou offre annulée", "Karim BENALI", "(Présélectionné)", "Léa MARCHAND"]) expect(h).toContain(t);
    expect(renderToString(<ListeAClore lignes={[{ prenom: "Léa", nom: "MARCHAND", colonne: "Nouveau" }]} />)).toContain("Candidature qui passera en « Refusé »");
    expect(renderToString(<ListeAClore lignes={[]} />)).toBe("");
    // ANO-P2-03 : liste non obtenue
    expect(renderToString(<ListeAClore lignes={null} />)).toContain("La liste n&#x27;a pas pu être chargée");
  });
  it("au-delà de 20 lignes : les 20 premières et « … et N autres »", () => {
    const l = Array.from({ length: 23 }, (_, i) => ({ prenom: "P", nom: `N${String(i).padStart(2, "0")}`, colonne: "Nouveau" as const }));
    const h = renderToString(<ListeAClore lignes={l} />);
    expect(h).toContain("23 candidatures");
    expect(h).toContain("… et 3 autres.");
    expect(h).not.toContain("N22");
  });
});
