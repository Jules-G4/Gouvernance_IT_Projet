// D-550 : choix du transport (SMTP Gmail, repli Resend, démonstration) ; aucun secret en dur.
import { afterEach, describe, expect, it } from "vitest";
import { modeEnvoi, transportEnvoi } from "@/lib/recrutement/courriel";
import { modelesEtape, signer } from "@/lib/recrutement/modeles-messages";

const CLES = ["COURRIEL_SMTP_UTILISATEUR", "COURRIEL_SMTP_MOT_DE_PASSE", "COURRIEL_API_CLE", "COURRIEL_EXPEDITEUR"];
afterEach(() => { for (const c of CLES) delete process.env[c]; });

describe("transport courriel (RG-REC-127)", () => {
  it("sans secret : démonstration, aucun envoi réel", () => { expect(transportEnvoi()).toBe("demo"); expect(modeEnvoi()).toBe("demo"); });
  it("SMTP complet : smtp, prioritaire sur Resend", () => {
    process.env.COURRIEL_SMTP_UTILISATEUR = "a@example.org"; process.env.COURRIEL_SMTP_MOT_DE_PASSE = "x";
    process.env.COURRIEL_API_CLE = "k"; process.env.COURRIEL_EXPEDITEUR = "b@example.org";
    expect(transportEnvoi()).toBe("smtp"); expect(modeEnvoi()).toBe("reel");
  });
  it("SMTP incomplet (sans mot de passe) : pas d'envoi SMTP", () => { process.env.COURRIEL_SMTP_UTILISATEUR = "a@example.org"; expect(transportEnvoi()).toBe("demo"); });
  it("repli Resend", () => { process.env.COURRIEL_API_CLE = "k"; process.env.COURRIEL_EXPEDITEUR = "b@example.org"; expect(transportEnvoi()).toBe("resend"); });
  it("refus : vouvoiement et signature du RH connecté (D-551)", () => {
    const m = modelesEtape("Refusé", { prenom: "Léa", nom: "Martin", poste: "Analyste", entretien: null, delaiReponse: null })[0];
    const t = signer(m.texte, "Claire Durand");
    expect(t).toContain("Bonjour Léa Martin"); expect(t).toContain("votre candidature"); expect(t).toContain("Claire Durand"); expect(t).not.toMatch(/\[[^\]]+\]/);
  });
});

import { corpsHtml } from "@/lib/recrutement/courriel";
describe("version HTML (D-553)", () => {
  it("paragraphes échappés, aucun lien ni image ajoutés", () => {
    const h = corpsHtml("Bonjour <A>,\n\nMerci.\nCordialement");
    expect(h).toContain("<p>Bonjour &lt;A&gt;,</p>"); expect(h).toContain("Merci.<br>Cordialement"); expect(h).not.toMatch(/<a |<img/i);
  });
});
