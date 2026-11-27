/** RG-REC-56 : la tâche de purge supprime le CV du stockage avant d'anonymiser ; un CV non supprimé bloque l'anonymisation. */
import { beforeEach, describe, expect, it, vi } from "vitest";

const remove = vi.fn();
const rpcBase = vi.fn();
const rpcRecherche = vi.fn();
vi.mock("@/lib/recrutement/contexte", () => ({
  admin: () => ({
    rpc: (...a: unknown[]) => rpcRecherche(...a),
    storage: { from: () => ({ remove: (...a: unknown[]) => remove(...a) }) },
  }),
  rpc: (...a: unknown[]) => rpcBase(...a),
}));

import { purgerCandidatures } from "@/lib/recrutement/purge";

beforeEach(() => { remove.mockReset(); rpcBase.mockReset(); rpcRecherche.mockReset(); });

describe("tâche de purge des candidatures", () => {
  it("supprime le CV puis anonymise la carte ; compte les réussites", async () => {
    rpcRecherche.mockResolvedValue({ data: [{ id: "a", cv_chemin: "cv/a.pdf" }, { id: "b", cv_chemin: null }], error: null });
    remove.mockResolvedValue({ error: null });
    rpcBase.mockResolvedValue({ ok: true });
    expect(await purgerCandidatures("2027-01-10")).toEqual({ purgees: 2, echecs: 0 });
    expect(remove).toHaveBeenCalledWith(["cv/a.pdf"]);
    expect(rpcBase).toHaveBeenCalledWith("rec_purger_candidature", expect.objectContaining({ p_id: "a", p_cv_supprime: true }));
    expect(rpcBase).toHaveBeenCalledWith("rec_purger_candidature", expect.objectContaining({ p_id: "b", p_cv_supprime: true }));
  });
  it("un CV que le stockage refuse de supprimer : la carte n'est pas anonymisée et compte comme échec", async () => {
    rpcRecherche.mockResolvedValue({ data: [{ id: "a", cv_chemin: "cv/a.pdf" }], error: null });
    remove.mockResolvedValue({ error: { message: "introuvable" } });
    rpcBase.mockResolvedValue({ ok: false, code: "REC_CV_NON_SUPPRIME" });
    expect(await purgerCandidatures("2027-01-10")).toEqual({ purgees: 0, echecs: 1 });
    expect(rpcBase).toHaveBeenCalledWith("rec_purger_candidature", expect.objectContaining({ p_cv_supprime: false }));
  });
  it("une erreur de lecture de la liste remonte sans rien purger", async () => {
    rpcRecherche.mockResolvedValue({ data: null, error: { message: "x" } });
    await expect(purgerCandidatures("2027-01-10")).rejects.toThrow("purge-liste");
    expect(rpcBase).not.toHaveBeenCalled();
  });
});
