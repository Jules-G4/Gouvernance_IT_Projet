/**
 * D-245 (M8, M7) : droits côté serveur et saisie du journal des échanges et du suivi de l'offre envoyée (faux client en mémoire).
 * RG-REC-ECH-01, RG-REC-ECH-03 (mêmes droits que les notes), RG-REC-OFF-01.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ctx, monde, brancher, CARTE, type Monde } from "./aides-recrutement";

let m: Monde;
let fiche: typeof import("@/lib/recrutement/fiche");
beforeEach(async () => {
  vi.resetModules();
  m = monde();
  brancher(m);
  fiche = await import("@/lib/recrutement/fiche");
});
const appels = (nom: string) => m.appels.filter((a) => a.nom === nom);

describe("D-245 échanges : droits et saisie", () => {
  it("RG-REC-ECH-03 : le RH propriétaire de l'offre enregistre un échange", async () => {
    expect(await fiche.ajouterEchange(ctx(1091, "RH_ADMIN", "rh"), CARTE, "telephone", "sortant", "Appel de présentation")).toEqual({ statut: "ok" });
    expect(appels("rec_ajouter_echange")).toHaveLength(1);
  });
  it("RG-REC-ECH-03 : le manager rattaché peut aussi, un collaborateur est refusé sans appel SQL", async () => {
    expect(await fiche.ajouterEchange(ctx(1002, "MANAGER", "manager"), CARTE, "email", "entrant", "Réponse reçue")).toEqual({ statut: "ok" });
    expect(await fiche.ajouterEchange(ctx(1010, "COLLABORATEUR", "collaborateur"), CARTE, "email", "entrant", "x")).toEqual({ statut: "refuse" });
    expect(appels("rec_ajouter_echange")).toHaveLength(1);
  });
  it("RG-REC-ECH-01 : canal ou sens invalide, texte trop long : échec avant tout appel", async () => {
    const rh = ctx(1091, "RH_ADMIN", "rh");
    expect(await fiche.ajouterEchange(rh, CARTE, "pigeon", "sortant", "x")).toMatchObject({ statut: "echec", code: "REC_ECHANGE_VALEUR" });
    expect(await fiche.ajouterEchange(rh, CARTE, "email", "autre", "x")).toMatchObject({ code: "REC_ECHANGE_VALEUR" });
    expect(await fiche.ajouterEchange(rh, CARTE, "email", "sortant", "a".repeat(501))).toMatchObject({ code: "REC_ECHANGE_LONG" });
    expect(appels("rec_ajouter_echange")).toHaveLength(0);
  });
});

describe("D-245 suivi de l'offre : droits et saisie", () => {
  it("RG-REC-OFF-01 : date et réponse valides transmises à la fonction SQL", async () => {
    expect(await fiche.suivreOffre(ctx(1091, "RH_ADMIN", "rh"), CARTE, "2026-12-30", "acceptee")).toEqual({ statut: "ok" });
    expect(appels("rec_suivre_offre")[0].args).toMatchObject({ p_delai: "2026-12-30", p_reponse: "acceptee" });
  });
  it("RG-REC-OFF-01 : date mal formée ou réponse inconnue refusées ; collaborateur refusé", async () => {
    const rh = ctx(1091, "RH_ADMIN", "rh");
    expect(await fiche.suivreOffre(rh, CARTE, "demain", null)).toMatchObject({ code: "REC_OFFRE_VALEUR" });
    expect(await fiche.suivreOffre(rh, CARTE, null, "peut-etre")).toMatchObject({ code: "REC_OFFRE_VALEUR" });
    expect(await fiche.suivreOffre(ctx(1010, "COLLABORATEUR", "collaborateur"), CARTE, null, null)).toEqual({ statut: "refuse" });
    expect(appels("rec_suivre_offre")).toHaveLength(0);
  });
});
