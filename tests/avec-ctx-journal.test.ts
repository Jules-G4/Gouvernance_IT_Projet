// @vitest-environment node
/** Diagnostic des actions en échec : la cause est journalisée (nom d'étape, code), sans donnée de personne ; « base pas à jour » est détectée. */
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/recrutement/contexte", () => ({ contexteRec: async () => ({ etat: "actif", ctx: { moi: { id: 1 } } }) }));
import { avecCtx } from "@/lib/recrutement/avec-ctx";
import { erreurService } from "@/lib/erreurs-base";

afterEach(() => vi.restoreAllMocks());

describe("avecCtx journalise la cause d'un échec", () => {
  it("étape en échec : nom de l'étape journalisé, réponse « erreur » inchangée", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const r = await avecCtx(async () => { throw erreurService({ code: "XX000", message: "Isabelle LEFEVRE 1091" }, "contenu"); });
    expect(r).toEqual({ statut: "erreur" });
    const texte = spy.mock.calls.flat().join(" ");
    expect(texte).toContain("contenu");
    expect(texte).not.toMatch(/Isabelle|1091|LEFEVRE/);
  });
  it("base pas à jour : code et objet journalisés, base: true renvoyé", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const r = await avecCtx(async () => { throw erreurService({ code: "42703", message: 'column entretiens.vu_le does not exist' }, "entretien"); });
    expect(r).toEqual({ statut: "erreur", base: true });
    expect(spy.mock.calls.flat().join(" ")).toContain("42703");
  });
  it("erreur de programmation : type et message de code journalisés ; texte libre jamais", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    await avecCtx(async () => { (undefined as unknown as { x: number }).x; });
    expect(spy.mock.calls.flat().join(" ")).toContain("TypeError");
    spy.mockClear();
    await avecCtx(async () => { throw new Error("Isabelle LEFEVRE (1091) : détail, confidentiel !"); });
    expect(spy.mock.calls.flat().join(" ")).not.toMatch(/Isabelle|1091/);
  });
});
