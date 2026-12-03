// D-221 : propositions du vivier dans une offre : 80 % et plus, jamais les personnes déjà vues dans l'offre, droits par offre
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ctx, monde, brancher, OFFRE, type Monde } from "./aides-recrutement";

let m: Monde;
let p: typeof import("@/lib/recrutement/vivier-propositions");
const MOI = ctx(1091, "RH_ADMIN", "rh");
const fiche = (id: string, email: string, competences: string[], expire = "2027-12-31") => ({ id, nom: id.toUpperCase(), prenom: "Test", email, competences, expire_le: expire });
beforeEach(async () => {
  vi.resetModules();
  m = monde();
  Object.assign(m.tables.offres_emploi[0], { competences: ["Paie", "Excel", "GPEC", "Droit social", "SIRH"] });
  m.tables.candidatures = [{ id: "c1", offre_id: OFFRE, email: "Vue@Example.org" }];
  m.tables.vivier_fiches = [
    fiche("a100", "a@example.org", ["Paie", "Excel", "GPEC", "Droit social", "SIRH"]),
    fiche("b80", "b@example.org", ["paie", "excel", "gpec", "droit social"]),
    fiche("c60", "c@example.org", ["Paie", "Excel", "GPEC"]),
    fiche("dvue", "vue@example.org", ["Paie", "Excel", "GPEC", "Droit social", "SIRH"]),
    fiche("eexp", "e@example.org", ["Paie", "Excel", "GPEC", "Droit social", "SIRH"], "2020-01-01"),
  ];
  brancher(m);
  p = await import("@/lib/recrutement/vivier-propositions");
});

describe("D-221 : propositions", () => {
  it("80 % à 100 %, triées par pourcentage ; 60 % écarté ; fiche expirée écartée", async () => {
    const r = await p.propositionsVivier(MOI, OFFRE);
    if (r.statut !== "ok") throw new Error("refus");
    expect(r.propositions.map((x) => [x.id, x.pourcentage])).toEqual([["a100", 100], ["b80", 80]]);
  });
  it("une personne déjà vue dans l'offre (même e-mail, quelle que soit l'étape, casse ignorée) n'est jamais proposée", async () => {
    const r = await p.propositionsVivier(MOI, OFFRE);
    if (r.statut !== "ok") throw new Error("refus");
    expect(r.propositions.map((x) => x.id)).not.toContain("dvue");
    m.tables.candidatures.push({ id: "c2", offre_id: OFFRE, email: "a@example.org", colonne: "Refusé" });
    const r2 = await p.propositionsVivier(MOI, OFFRE);
    if (r2.statut !== "ok") throw new Error("refus");
    expect(r2.propositions.map((x) => x.id)).toEqual(["b80"]);
  });
  it("aucun e-mail ni téléphone dans la réponse ; offre non publiée : aucune proposition", async () => {
    const r = await p.propositionsVivier(MOI, OFFRE);
    expect(JSON.stringify(r)).not.toContain("example.org");
    m.tables.offres_emploi[0].statut = "pourvue";
    expect(await p.propositionsVivier(MOI, OFFRE)).toEqual({ statut: "ok", propositions: [] });
  });
  it("refus neutre : manager, autre personne RH (offre qu'elle ne gère pas), identifiant mal formé", async () => {
    expect(await p.propositionsVivier(ctx(1002, "MANAGER", "manager"), OFFRE)).toEqual({ statut: "refuse" });
    expect(await p.propositionsVivier(ctx(1012, "RH_ADMIN", "rh"), OFFRE)).toEqual({ statut: "refuse" });
    expect(await p.propositionsVivier(MOI, "pas-un-id")).toEqual({ statut: "refuse" });
  });
});
