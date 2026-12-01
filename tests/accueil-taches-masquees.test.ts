// D-141, RG-GTA-150 : actions « C'est fait » / « Tout réafficher » — session relue, tâche vérifiée dans la carte recalculée, nombre du serveur
import { beforeEach, describe, expect, it, vi } from "vitest";

const H = vi.hoisted(() => ({
  ctx: { etat: "actif", ctx: { moi: { id: 1091, profil: "RH_ADMIN" }, vue: "rh" } } as { etat: string; ctx?: { moi: { id: number; profil: string }; vue: string } },
  lignes: [] as { id: string; nombre?: number }[] | null,
  ecrits: [] as unknown[],
}));
vi.mock("@/lib/absences/adaptateurs", () => ({ contexteAbsences: async () => H.ctx }));
vi.mock("@/components/accueil/AFaireMaintenant", () => ({ lignesDeLaCarte: async () => H.lignes }));
vi.mock("@/lib/accueil-taches-masquees", async (orig) => ({
  ...(await orig<typeof import("@/lib/accueil-taches-masquees")>()),
  masquer: async (...a: unknown[]) => { H.ecrits.push(["masquer", ...a]); return true; },
  effacerMasques: async (...a: unknown[]) => { H.ecrits.push(["effacer", ...a]); return true; },
}));
import { actionMasquerTache, actionReafficherTaches } from "@/app/(app)/accueil/actions";

beforeEach(() => {
  H.ctx = { etat: "actif", ctx: { moi: { id: 1091, profil: "RH_ADMIN" }, vue: "rh" } };
  H.lignes = [{ id: "candidatures-nouveau", nombre: 3 }, { id: "etape-entretien" }];
  H.ecrits = [];
});

describe("RG-GTA-150 : actions de l'accueil", () => {
  it("masque une tâche de SA carte avec le nombre du serveur (identité et vue de la session)", async () => {
    expect(await actionMasquerTache("candidatures-nouveau")).toEqual({ statut: "ok" });
    expect(H.ecrits).toEqual([["masquer", 1091, "rh", "candidatures-nouveau", 3]]);
    expect(await actionMasquerTache("etape-entretien")).toEqual({ statut: "ok" });
    expect(H.ecrits[1]).toEqual(["masquer", 1091, "rh", "etape-entretien", null]);
  });
  it("tâche absente de sa carte, identifiant forgé ou session inactive : refus, rien n'est écrit", async () => {
    for (const t of ["demandes-a-valider", "<script>", "", 12, null, "a".repeat(81)]) expect(await actionMasquerTache(t)).toEqual({ statut: "refus" });
    H.ctx = { etat: "inactif" };
    expect(await actionMasquerTache("candidatures-nouveau")).toEqual({ statut: "refus" });
    expect(await actionReafficherTaches()).toEqual({ statut: "refus" });
    expect(H.ecrits).toEqual([]);
  });
  it("« Tout réafficher » n'efface que les masques de la personne et de sa vue", async () => {
    H.ctx = { etat: "actif", ctx: { moi: { id: 1002, profil: "MANAGER" }, vue: "manager" } };
    expect(await actionReafficherTaches()).toEqual({ statut: "ok" });
    expect(H.ecrits).toEqual([["effacer", 1002, "manager"]]);
  });
});
