// D-328 / RG-CAR-34 à 36 : diffusion externe (JSON-LD Google for Jobs, flux XML), calcul pur
import { describe, expect, it } from "vitest";
import { fluxXml, jsonLdOffre, jsonPourScript, typeEmploiSchema, urlOffre } from "@/lib/carriere/diffusion";
import type { OffreDetail } from "@/lib/carriere/service";

const o: OffreDetail = { reference: "abc123", intitule: "Chargé de paie </script><b>", service: "RH", contrat: "CDD", datePublication: "2026-12-01", dateCloture: "2027-01-15", description: "Gérer la paie & les <variables>.", profil: "BTS", competences: ["Paie", "Excel"] };
const BASE = "https://exemple.test";

describe("RG-CAR-34 : JobPosting (Google for Jobs)", () => {
  it("reprend les seuls champs publics", () => {
    const j = jsonLdOffre(o, BASE);
    expect(j).toMatchObject({ "@type": "JobPosting", title: o.intitule, employmentType: "TEMPORARY", datePosted: "2026-12-01", validThrough: "2027-01-15", url: "https://exemple.test/carrieres/abc123" });
    expect(Object.keys(j).sort()).toEqual(["@context", "@type", "datePosted", "description", "directApply", "employmentType", "hiringOrganization", "identifier", "jobLocation", "title", "url", "validThrough"]);
  });
  it("le JSON posé dans une balise script ne peut pas la fermer", () => {
    const s = jsonPourScript(jsonLdOffre(o, BASE));
    expect(s).not.toContain("</script>"); expect(s).not.toContain("<"); expect(JSON.parse(s).title).toBe(o.intitule);
  });
  it("types de contrat", () => { expect(typeEmploiSchema("CDI")).toBe("FULL_TIME"); expect(typeEmploiSchema("Stage")).toBe("INTERN"); expect(typeEmploiSchema(null)).toBeNull(); });
});

describe("RG-CAR-35 : flux XML", () => {
  const x = fluxXml([o, { ...o, reference: "def456", intitule: "Autre ]]> piège" }], BASE, new Date("2026-12-06T10:00:00Z"));
  it("contient une entrée par offre avec son lien", () => {
    expect(x.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect((x.match(/<job>/g) ?? []).length).toBe(2);
    expect(x).toContain(`<url><![CDATA[${urlOffre(BASE, "abc123")}]]></url>`);
  });
  it("neutralise la fin de section CDATA", () => expect(x).not.toMatch(/piège.*\]\]>.*piège/)); 
  it("ne contient ni motif de CDD, ni salaire, ni manager", () => { expect(x.toLowerCase()).not.toMatch(/motif|salaire|manager/); });
  it("un flux sans offre reste un XML valide", () => expect(fluxXml([], BASE, new Date())).toContain("</source>"));
});
