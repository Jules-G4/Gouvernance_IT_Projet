// D-419, RG-REC-COO-05 : le CV est obligatoire pour recommander, contrôlé côté serveur AVANT toute écriture.
import { describe, expect, it } from "vitest";
import { recommander } from "@/lib/recrutement/cooptation";
import type { CtxRec } from "@/lib/recrutement/contexte";

const ctx = { vue: "collaborateur", moi: { id: 7 }, libelle: "Test", estRh: false } as unknown as CtxRec;
const OFFRE = "4f6f1c1e-5b1a-4a53-9f43-2b0d1f7a9c11";
const saisie = { prenom: "Noé", nom: "Martin", email: "noe@example.org", message: "", accord: true };

describe("RG-REC-COO-05 : CV obligatoire à la recommandation", () => {
  it("sans CV : refusé (REC_CV_MANQUANT)", async () => {
    const r = await recommander(ctx, OFFRE, saisie, null);
    expect(r).toMatchObject({ statut: "echec", code: "REC_CV_MANQUANT" });
  });
  it("CV vide, non PDF ou trop lourd : refusé avant toute écriture", async () => {
    expect(await recommander(ctx, OFFRE, saisie, { nom: "cv.pdf", octets: new Uint8Array(0) })).toMatchObject({ code: "REC_CV_MANQUANT" });
    expect(await recommander(ctx, OFFRE, saisie, { nom: "cv.docx", octets: new TextEncoder().encode("%PDF-1.4") })).toMatchObject({ code: "REC_CV_EXTENSION" });
    expect(await recommander(ctx, OFFRE, saisie, { nom: "cv.pdf", octets: new TextEncoder().encode("pas un pdf") })).toMatchObject({ code: "REC_CV_CONTENU" });
    expect(await recommander(ctx, OFFRE, saisie, { nom: "cv.pdf", octets: new Uint8Array(3 * 1024 * 1024) })).toMatchObject({ code: "REC_CV_TAILLE" });
  });
});
