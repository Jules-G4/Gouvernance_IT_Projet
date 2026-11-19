// @vitest-environment node
/** Campagnes préremplies (D-090 P2 étape 4) : 3 modèles, dates suggérées, RH seulement, aucune règle nouvelle (création revalidée par le serveur, RG-ENT-01). */
import type { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { baseEntretiens, clientPglite } from "./aides-entretiens";

let db: PGlite;
vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));

import { creerCampagne } from "@/lib/entretiens/campagnes";
import type { CtxRec } from "@/lib/entretiens/contexte";
import { MENTION_DATES_SUGGEREES, modelesCampagne } from "@/lib/entretiens/modeles-campagne";

const ctx = (id: number, profil: CtxRec["moi"]["profil"], vue: CtxRec["vue"]): CtxRec => ({ moi: { id, profil, prenom: "P", nom: `N${id}` }, vue, dateRef: "2026-11-19", libelle: `P N${id}`, estRh: profil === "RH_ADMIN" && vue === "rh" });

describe("Modèles de campagne (fonction pure)", () => {
  it("3 choix exactement : entretien annuel, mi-année, entretien professionnel (pas de période d'essai)", () => {
    const m = modelesCampagne("2026-11-19");
    expect(m.map((x) => x.libelle)).toEqual(["Entretien annuel", "Mi-année", "Entretien professionnel"]);
    expect(m.map((x) => x.type)).toEqual(["annuel", "mi_annee", "parcours"]);
    expect(JSON.stringify(m).toLowerCase()).not.toContain("essai");
  });
  it("le 19/11/2026 : dates suggérées de 2027, titre avec l'année, périmètre « tous »", () => {
    expect(modelesCampagne("2026-11-19")).toEqual([
      { id: "annuel", libelle: "Entretien annuel", nom: "Entretien annuel 2027", type: "annuel", debut: "2027-01-15", cloture: "2027-03-31", population: "tous" },
      { id: "mi_annee", libelle: "Mi-année", nom: "Entretien de mi-année 2027", type: "mi_annee", debut: "2027-06-01", cloture: "2027-07-15", population: "tous" },
      { id: "professionnel", libelle: "Entretien professionnel", nom: "Entretien professionnel 2027", type: "parcours", debut: "2027-09-01", cloture: "2027-10-31", population: "tous" },
    ]);
  });
  it("la date de début suggérée n'est jamais passée : en février 2027, l'annuel passe à 2028 mais la mi-année reste 2027 ; le jour même, l'année est conservée", () => {
    const f = modelesCampagne("2027-02-10");
    expect(f[0]).toMatchObject({ nom: "Entretien annuel 2028", debut: "2028-01-15" });
    expect(f[1]).toMatchObject({ nom: "Entretien de mi-année 2027", debut: "2027-06-01" });
    expect(modelesCampagne("2027-01-15")[0]).toMatchObject({ debut: "2027-01-15" });
  });
  it("la clôture suit toujours le début", () => {
    for (const j of ["2026-01-01", "2026-12-31", "2027-06-01", "2028-02-29"]) for (const m of modelesCampagne(j)) expect(m.cloture > m.debut).toBe(true);
  });
  it("la mention précise que les dates ne sont pas des obligations légales et que rien n'est créé automatiquement", () => {
    expect(MENTION_DATES_SUGGEREES).toContain("pas des obligations légales");
    expect(MENTION_DATES_SUGGEREES).toContain("Rien n'est créé");
  });
});

describe("Branchement : RH seulement, serveur inchangé", () => {
  it("les modèles ne sont transmis que dans l'onglet Campagnes (réservé au RH, relu côté serveur)", () => {
    const page = readFileSync("src/app/(app)/entretiens/page.tsx", "utf8");
    expect(page.match(/modelesCampagne\(/g)).toHaveLength(1);
    expect(page).toMatch(/onglet === "campagnes"[\s\S]{0,300}modeles=\{modelesCampagne\(ctx\.dateRef\)\}/);
  });
});

describe("Création depuis un modèle : même contrôle serveur qu'aujourd'hui", () => {
  beforeAll(async () => {
    db = await baseEntretiens();
    (globalThis as unknown as { __client: unknown }).__client = clientPglite(db);
  }, 60000);
  afterAll(async () => { await db.close(); });

  it("chaque modèle, tel quel, est accepté pour le RH 1091 en vue RH", async () => {
    for (const m of modelesCampagne("2026-11-19")) {
      expect((await creerCampagne(ctx(1091, "RH_ADMIN", "rh"), { nom: m.nom, type: m.type, debut: m.debut, cloture: m.cloture, population: m.population, valeur: "" })).statut).toBe("ok");
    }
  });
  it("un manager (1094), un collaborateur (1048) et un RH hors vue RH sont refusés, même avec un modèle valide", async () => {
    const m = modelesCampagne("2026-11-19")[0];
    for (const c of [ctx(1094, "MANAGER", "manager"), ctx(1048, "COLLABORATEUR", "collaborateur"), ctx(1091, "RH_ADMIN", "manager"), ctx(1091, "RH_ADMIN", "collaborateur")]) {
      expect(await creerCampagne(c, { nom: m.nom, type: m.type, debut: m.debut, cloture: m.cloture, population: m.population })).toEqual({ statut: "refuse" });
    }
  });
  it("les dates restent modifiables et contrôlées : une clôture avant le début est refusée avec le message habituel", async () => {
    const m = modelesCampagne("2026-11-19")[0];
    expect(await creerCampagne(ctx(1091, "RH_ADMIN", "rh"), { nom: m.nom, type: m.type, debut: m.debut, cloture: "2027-01-01", population: "tous" })).toMatchObject({ statut: "echec", champs: { cloture: "La date de clôture doit être après la date de début." } });
  });
});
