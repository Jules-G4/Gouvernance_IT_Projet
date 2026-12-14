// D-244 (M5) : demande de recrutement : contrôles de saisie, droits côté serveur, onglet, carte « À faire ».
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { tachesRecrutement } from "@/lib/recrutement/a-faire";
import type { CtxRec } from "@/lib/recrutement/contexte";

const tracer = vi.fn();
vi.mock("@/lib/recrutement/contexte", async (orig) => ({ ...(await orig<typeof import("@/lib/recrutement/contexte")>()), tracerRefus: (...a: unknown[]) => tracer(...a), rpc: vi.fn(), admin: vi.fn() }));
import { annulerDemande, creerDemande, deciderDemande, validerDemande } from "@/lib/recrutement/demandes";

const ctx = (profil: string, vue: string, estRh = false) => ({ moi: { id: 1, profil, prenom: "A", nom: "B" }, vue, dateRef: "2026-12-04", libelle: "A B", estRh }) as unknown as CtxRec;
const OK = { intitule: "Développeur web", codeService: "IT", nbPostes: "2", typeContrat: "CDI", justification: "Charge accrue sur la refonte." };

describe("D-244 validation de la saisie (RG-REC-DEM-02)", () => {
  it("accepte une saisie complète", () => expect(validerDemande(OK).ok).toBe(true));
  it("signale chaque champ invalide", () => {
    const r = validerDemande({ intitule: "x", codeService: "ZZ", nbPostes: "0", typeContrat: "?", justification: "court" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.champs).sort()).toEqual(["codeService", "intitule", "justification", "nbPostes", "typeContrat"]);
  });
});

describe("D-244 droits côté serveur (RG-REC-DEM-01, RG-REC-DEM-04)", () => {
  it("le RH et le collaborateur ne peuvent pas déposer ; refus neutre tracé", async () => {
    expect(await creerDemande(ctx("RH_ADMIN", "rh", true), OK)).toEqual({ statut: "refuse" });
    expect(await creerDemande(ctx("COLLABORATEUR", "collaborateur"), OK)).toEqual({ statut: "refuse" });
    expect(tracer).toHaveBeenCalled();
  });
  it("un manager en vue collaborateur ne peut pas déposer", async () => {
    expect(await creerDemande(ctx("MANAGER", "collaborateur"), OK)).toEqual({ statut: "refuse" });
  });
  it("seul le RH décide ; le manager et le collaborateur sont refusés", async () => {
    const id = "3f2504e0-4f89-41d3-9a0c-0305e82c3301";
    expect(await deciderDemande(ctx("MANAGER", "manager"), id, "acceptee", "")).toEqual({ statut: "refuse" });
    expect(await deciderDemande(ctx("COLLABORATEUR", "collaborateur"), id, "acceptee", "")).toEqual({ statut: "refuse" });
  });
  it("seul le manager annule", async () => {
    const id = "3f2504e0-4f89-41d3-9a0c-0305e82c3301";
    expect(await annulerDemande(ctx("RH_ADMIN", "rh", true), id)).toEqual({ statut: "refuse" });
  });
});

describe("D-244 affichage", () => {
  it("ajoute l'onglet « Demandes » et la tâche « À faire »", () => {
    expect(readFileSync("src/components/recrutement/OngletsRecrutement.tsx", "utf8")).toContain("/recrutement/demandes");
    expect(tachesRecrutement([], "2026-12-04", 2)[0].texte).toBe("2 demandes de recrutement à traiter");
  });
});

describe("D-421 : CDD, un seul champ (Précision du motif tient lieu de « Pourquoi ce besoin ? »)", () => {
  const cdd = { intitule: "Développeur web", codeService: "IT", nbPostes: "1", typeContrat: "CDD", cddMotif: "REMPL_ABSENCE", cddSalarie: "1002", cddDateDebut: "2027-02-01", cddDateFin: "2027-06-30", cddPrecision: "Remplacement de Jeanne Martin, développeuse confirmée" };
  it("sans justification, la précision du motif est reprise", () => {
    const r = validerDemande(cdd);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.v.justification).toContain("Jeanne Martin");
  });
  it("hors CDD, la justification reste obligatoire", () => {
    expect(validerDemande({ ...cdd, typeContrat: "CDI" }).ok).toBe(false);
  });
});
