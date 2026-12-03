// D-208 : documents complémentaires : emplacements, dépôt « tout ou rien », suppression des fichiers avant la ligne
import { describe, expect, it, vi } from "vitest";
import { CHAMP_DOCUMENT, GENRES_DOCUMENT, LIBELLE_DOCUMENT } from "@/lib/recrutement/documents-regles";
import { controlerFichierCv } from "@/lib/recrutement/regles";

vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => null }));
const PDF = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 1, 2, 3]);

describe("D-208 : emplacements et contrôle de forme", () => {
  it("deux documents facultatifs, un champ de formulaire chacun, libellés clairs", () => {
    expect(GENRES_DOCUMENT).toEqual(["lettre_motivation", "lettre_recommandation"]);
    expect(CHAMP_DOCUMENT).toEqual({ lettre_motivation: "doc_motivation", lettre_recommandation: "doc_recommandation" });
    expect(LIBELLE_DOCUMENT.lettre_motivation).toBe("Lettre de motivation");
  });
  it("mêmes contrôles que le CV : .pdf, « %PDF- », non vide, 2 Mo au plus", () => {
    expect(controlerFichierCv("lettre.pdf", PDF)).toBe("ok");
    expect(controlerFichierCv("lettre.docx", PDF)).toBe("extension");
    expect(controlerFichierCv("lettre.pdf", new Uint8Array())).toBe("vide");
    expect(controlerFichierCv("lettre.pdf", new Uint8Array([1, 2, 3, 4, 5, 6]))).toBe("contenu");
    expect(controlerFichierCv("lettre.pdf", new Uint8Array(2 * 1024 * 1024 + 1))).toBe("taille");
  });
});

describe("D-208 : dépôt tout ou rien", () => {
  const faux = (echecRpcAuRang: number | null, echecUploadAuRang: number | null) => {
    const retires: string[][] = [];
    let u = 0, r = 0;
    const a = {
      storage: { from: () => ({
        upload: async () => ({ error: ++u === echecUploadAuRang ? { message: "x" } : null }),
        remove: async (c: string[]) => { retires.push(c); return { error: null }; },
      }) },
      rpc: async () => ({ error: null, data: { ok: ++r !== echecRpcAuRang } }),
    };
    return { a: a as never, retires };
  };
  const fichiers = [{ genre: "lettre_motivation" as const, nom: "a.pdf", octets: PDF }, { genre: "lettre_recommandation" as const, nom: "b.pdf", octets: PDF }];
  it("tout passe : aucun fichier retiré", async () => {
    const { enregistrerDocuments } = await import("@/lib/recrutement/documents-serveur");
    const f = faux(null, null);
    expect(await enregistrerDocuments(f.a, "c", "p", fichiers)).toBe(true);
    expect(f.retires).toEqual([]);
  });
  it("le second fichier échoue : le premier, déjà déposé, est retiré ; rien ne reste", async () => {
    const { enregistrerDocuments } = await import("@/lib/recrutement/documents-serveur");
    const f = faux(null, 2);
    expect(await enregistrerDocuments(f.a, "c", "p", fichiers)).toBe(false);
    expect(f.retires.flat()).toHaveLength(1);
  });
  it("le rattachement en base échoue : les fichiers déposés sont retirés", async () => {
    const { enregistrerDocuments } = await import("@/lib/recrutement/documents-serveur");
    const f = faux(2, null);
    expect(await enregistrerDocuments(f.a, "c", "p", fichiers)).toBe(false);
    expect(f.retires.flat()).toHaveLength(2);
  });
});
