// D-570 : post LinkedIn automatique. RG-REC-170 (texte public), RG-REC-171 (jeton chiffré), RG-REC-172 (expiration 60 j)
import { describe, expect, it } from "vitest";
import { etatJeton, joursRestants, messageEchec, texteDuPost, urlAutorisationLinkedin, urlRedirectionLinkedin } from "@/lib/recrutement/linkedin-regles";
import { chiffrer, dechiffrer } from "@/lib/recrutement/linkedin";

describe("texte du post (RG-REC-170)", () => {
  it("contient poste, contrat, lieu et lien, rien d'autre", () => {
    const t = texteDuPost({ intitule: " Chargé de recrutement ", contrat: "CDI", lieu: "Lyon", url: "https://x.fr/carrieres/abc" });
    expect(t).toBe("Nous recrutons : Chargé de recrutement\nCDI · Lyon\n\nDécouvrez l'offre et postulez sur notre site carrière :\nhttps://x.fr/carrieres/abc");
  });
  it("omet la ligne de détail sans contrat ni lieu, et reste sous 3000 caractères", () => {
    expect(texteDuPost({ intitule: "A", contrat: null, url: "u" })).not.toContain(" · ");
    expect(texteDuPost({ intitule: "A".repeat(5000), contrat: null, url: "u" }).length).toBeLessThanOrEqual(3000);
  });
});

describe("état du jeton (RG-REC-172)", () => {
  const now = new Date("2026-12-16T10:00:00Z");
  it("absent, valide, bientôt, expiré", () => {
    expect(etatJeton(null, now)).toBe("absent");
    expect(etatJeton("2027-02-01T00:00:00Z", now)).toBe("valide");
    expect(etatJeton("2026-12-20T00:00:00Z", now)).toBe("bientot");
    expect(etatJeton("2026-12-15T00:00:00Z", now)).toBe("expire");
    expect(joursRestants("2026-12-20T10:00:00Z", now)).toBe(4);
  });
});

describe("chiffrement du jeton (RG-REC-171)", () => {
  it("aller-retour, non lisible, échoue avec un autre secret", () => {
    const c = chiffrer("AQV-jeton-secret", "s1");
    expect(c).not.toContain("jeton");
    expect(dechiffrer(c, "s1")).toBe("AQV-jeton-secret");
    expect(() => dechiffrer(c, "s2")).toThrow();
  });
});

describe("OAuth et messages", () => {
  it("URL d'autorisation avec les bons scopes et la redirection exacte", () => {
    const u = new URL(urlAutorisationLinkedin("CID", urlRedirectionLinkedin("https://site.fr/"), "st"));
    expect(u.searchParams.get("redirect_uri")).toBe("https://site.fr/api/linkedin/callback");
    expect(u.searchParams.get("scope")).toBe("openid profile w_member_social");
    expect(u.searchParams.get("state")).toBe("st");
  });
  it("message d'échec par code, repli neutre", () => {
    expect(messageEchec("jeton_expire")).toContain("expiré");
    expect(messageEchec("zzz")).toContain("n'a pas abouti");
  });
});
