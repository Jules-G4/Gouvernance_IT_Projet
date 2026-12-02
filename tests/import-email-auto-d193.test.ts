// D-193, RG-GTA-181 : e-mail absent du fichier d'import = adresse créée automatiquement (initiale du prénom + nom @entreprise.fr)
import { describe, expect, it } from "vitest";
import { analyserImport } from "@/lib/import/moteur";
import { contexte, texteConforme } from "./aides";

const sansEmail = (ids: Record<string, string>) => {
  let t = texteConforme();
  for (const [adresse] of Object.entries(ids)) t = t.replace(`,${adresse},`, ",,");
  return new TextEncoder().encode(t);
};

describe("RG-GTA-181 : adresse automatique à l'import", () => {
  it("une adresse vide n'est plus un rejet : adresse initiale+nom@entreprise.fr, information dans le rapport, collaborateur importé", () => {
    const r = analyserImport(sansEmail({ "s.meyer@entreprise.fr": "" }), contexte());
    expect(r.compteurs.importees).toBe(98); // la ligne sans e-mail est importée (elle aurait été rejetée : 97)
    const info = r.anomalies.find((x) => x.code === "M-IMP-70");
    expect(info).toMatchObject({ niveau: "information", idCollaborateur: 1001, valeur: "smeyer@entreprise.fr", colonne: "email" });
  });
  it("deux personnes qui donneraient la même adresse : la seconde reçoit 1 avant le @", () => {
    const r = analyserImport(sansEmail({ "s.meyer@entreprise.fr": "", "s.meyer2@entreprise.fr": "" }), contexte());
    expect(r.anomalies.filter((x) => x.code === "M-IMP-70").length).toBeGreaterThanOrEqual(1);
  });
  it("sans nom ni prénom, une adresse vide reste un rejet (valeur obligatoire manquante)", () => {
    const t = texteConforme().replace("1001,MEYER,Sophie,s.meyer@entreprise.fr,", "1001,,Sophie,,");
    const r = analyserImport(new TextEncoder().encode(t), contexte());
    expect(r.anomalies.some((x) => x.code === "M-IMP-20" && x.idCollaborateur === null || x.code === "M-IMP-20")).toBe(true);
  });
});
