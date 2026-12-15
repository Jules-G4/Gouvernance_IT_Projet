// RG-REC-127 (D-437) : mails automatiques au candidat, envoi en masse, « mail déjà envoyé » et anti double envoi.
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

const envois: string[] = [];
vi.mock("@/lib/recrutement/contexte", () => ({
  admin: () => { throw new Error("aucune lecture attendue"); },
  idOpaque: (v: unknown) => typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v),
  refuse: { statut: "refuse" },
  echec: (code: string) => ({ statut: "echec", code, message: code }),
  tracerRefus: async (_c: unknown, a: string) => { envois.push(`refus:${a}`); },
}));
vi.mock("@/lib/recrutement/messages-candidat", () => ({
  envoyerMessageCandidat: async (_c: unknown, id: string) => { envois.push(id); return { statut: "ok", mode: "demo", invitation: false, pdf: false }; },
}));
const { envoyerMailsEnMasse, issueDe, MAX_MAILS_MASSE } = await import("@/lib/recrutement/mails-masse");
const rh = { moi: { id: 1 }, estRh: true, libelle: "A B" } as never;
const manager = { moi: { id: 2 }, estRh: false, libelle: "C D" } as never;
const U = (n: number) => `10000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

describe("RG-REC-127 : envoi en masse", () => {
  it("hors vue RH : refus neutre tracé, aucun envoi", async () => {
    envois.length = 0;
    expect(await envoyerMailsEnMasse(manager, [{ carteId: U(1), modeleId: "accuse" }])).toEqual({ statut: "refuse" });
    expect(envois).toEqual(["refus:mails_masse_ecriture"]);
  });
  it("sélection invalide (vide, > 200, identifiant faux, doublon) : refusée avant tout envoi", async () => {
    envois.length = 0;
    for (const c of [[], "x", [{ carteId: "pas-un-id", modeleId: "accuse" }], [{ carteId: U(1), modeleId: 3 }], [{ carteId: U(1), modeleId: "accuse" }, { carteId: U(1), modeleId: "accuse" }], Array.from({ length: MAX_MAILS_MASSE + 1 }, (_, i) => ({ carteId: U(i), modeleId: "accuse" }))])
      expect(await envoyerMailsEnMasse(rh, c)).toMatchObject({ statut: "echec", code: "REC_MASSE_SELECTION" });
    expect(envois).toEqual([]);
  });
  it("un envoi par couple, résumé compté", async () => {
    envois.length = 0;
    const r = await envoyerMailsEnMasse(rh, [{ carteId: U(1), modeleId: "accuse" }, { carteId: U(2), modeleId: "accuse" }, { carteId: U(3), modeleId: "relance" }]);
    expect(r).toMatchObject({ statut: "ok", envoyes: 3, dejaEnvoyes: 0, bloques: 0, echecs: 0 });
    expect(envois).toHaveLength(3);
  });
  it("issues lisibles : déjà envoyé, à compléter, sans adresse, refus, échec", () => {
    expect(issueDe({ statut: "ok" })).toBe("envoye");
    expect(issueDe({ statut: "echec", code: "REC_MAIL_DEJA" })).toBe("deja_envoye");
    expect(issueDe({ statut: "echec", code: "REC_MESSAGE_A_COMPLETER" })).toBe("a_completer");
    expect(issueDe({ statut: "echec", code: "REC_MESSAGE_ADRESSE" })).toBe("sans_adresse");
    expect(issueDe({ statut: "refuse" })).toBe("refuse");
    expect(issueDe({ statut: "echec", code: "REC_MESSAGE_ENVOI" })).toBe("echec");
  });
});

describe("RG-REC-127 : verrou anti double envoi et mode non configuré", () => {
  const src = readFileSync("src/lib/recrutement/messages-candidat.ts", "utf8");
  const mig = readFileSync("supabase/migrations/20261215000055_mails_candidat_envoyes.sql", "utf8");
  it("insertion du verrou AVANT l'envoi, retrait si l'envoi échoue, renvoi explicite seulement", () => {
    expect(src.indexOf('from("mails_candidat_envoyes").insert')).toBeLessThan(src.indexOf("await envoyerCourriels("));
    expect(src).toContain('verrou.error.code !== "23505"');
    expect(src).toContain("if (!renvoyer) return echec(\"REC_MAIL_DEJA\")");
    expect(src).toContain('.delete().eq("candidature_id"');
  });
  it("table fermée : clé unique (candidature, modèle), RLS sans politique, aucun texte conservé", () => {
    expect(mig).toContain("unique (candidature_id, modele_id)");
    expect(mig).toContain("enable row level security");
    expect(mig.replace(/--.*/g, "")).not.toMatch(/\bcorps\b|\btexte\b/);
  });
  it("sans COURRIEL_API_CLE : mode démonstration, aucun appel réseau", async () => {
    const sauve = { c: process.env.COURRIEL_API_CLE, e: process.env.COURRIEL_EXPEDITEUR };
    delete process.env.COURRIEL_API_CLE; delete process.env.COURRIEL_EXPEDITEUR;
    const { modeEnvoi } = await import("@/lib/recrutement/courriel");
    expect(modeEnvoi()).toBe("demo");
    process.env.COURRIEL_API_CLE = "x"; process.env.COURRIEL_EXPEDITEUR = "jules@example.org";
    expect(modeEnvoi()).toBe("reel");
    if (sauve.c === undefined) delete process.env.COURRIEL_API_CLE; else process.env.COURRIEL_API_CLE = sauve.c;
    if (sauve.e === undefined) delete process.env.COURRIEL_EXPEDITEUR; else process.env.COURRIEL_EXPEDITEUR = sauve.e;
  });
});
