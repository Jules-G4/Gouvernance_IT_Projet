// D-305 (idée 4) : chiffres du jour de l'accueil RH : des nombres seulement, RH en vue RH seulement
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/recrutement/contexte", () => ({ admin: () => { throw new Error("pas d'accès aux données hors RH"); } }));
import { chiffresDuJourRh } from "@/lib/recrutement/chiffres-du-jour";

describe("D-305 droits", () => {
  it("manager, collaborateur ou RH en autre vue : rien, sans lire la base", async () => {
    const ctx = { moi: { id: 1, profil: "RH_ADMIN", prenom: "a", nom: "b" }, vue: "manager", dateRef: "2026-12-07", libelle: "a b", estRh: false };
    await expect(chiffresDuJourRh(ctx as never)).resolves.toBeNull();
  });
  it("aucun nom ne sort : seulement des comptes", () => {
    const svc = readFileSync("src/lib/recrutement/chiffres-du-jour.ts", "utf8");
    expect(svc).not.toMatch(/select\("[^"]*(nom|prenom)/);
    expect(svc).toContain('{ count: "exact", head: true }');
  });
  // D-367 : chiffres personnels, alignés sur la page cible
  it("D-367 : candidatures à trier = offres publiées de la personne (même périmètre que Mon pipeline)", () => {
    const svc = readFileSync("src/lib/recrutement/chiffres-du-jour.ts", "utf8");
    expect(svc).toContain('.eq("cree_par", ctx.moi.id).eq("statut", "publiee")');
    expect(svc).toContain('.in("offre_id", ids)');
    expect(svc).toContain("interlocuteurs.cs.");
  });
  it("D-570 : carte « Entretien programmé » (entretiens à venir) avec lien Calendrier", () => {
    const cmp = readFileSync("src/components/accueil/ChiffresDuJourRh.tsx", "utf8");
    expect(cmp).toContain('titre: "Entretien programmé"');
    expect(cmp).toContain('href: "/recrutement/calendrier"');
    expect(cmp).toContain('lien: "Calendrier"');
  });
});
