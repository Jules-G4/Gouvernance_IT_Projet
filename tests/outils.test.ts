import { describe, expect, it } from "vitest";
import { ageA, dateDuJourParis, decoderFichier, decouperChamps, lireDate } from "@/lib/import/outils";

describe("Dates (RG-GTA-146, RG-GTA-11)", () => {
  // RG-GTA-146 (D-131) : seul AAAA-MM-JJ est accepté ; JJ/MM/AAAA n'est plus converti
  it("AAAA-MM-JJ accepté ; JJ/MM/AAAA non reconnu (plus aucune conversion)", () => {
    expect(lireDate("2015-09-01")).toEqual({ statut: "ok", iso: "2015-09-01", convertie: false });
    expect(lireDate("03/04/2020").statut).toBe("non_reconnue");
    expect(lireDate("01/09/2015").statut).toBe("non_reconnue");
  });
  // RG-GTA-11 : dates inexistantes
  it("dates inexistantes et formats inconnus", () => {
    expect(lireDate("2015-13-01").statut).toBe("invalide");
    expect(lireDate("2020-02-31").statut).toBe("invalide");
    expect(lireDate("2024-02-29").statut).toBe("ok");
    expect(lireDate("2025-02-29").statut).toBe("invalide");
    expect(lireDate("1900-02-29").statut).toBe("invalide");
    expect(lireDate("2000-02-29").statut).toBe("ok");
    expect(lireDate("1/9/2015").statut).toBe("non_reconnue");
    expect(lireDate("2015.09.01").statut).toBe("non_reconnue");
  });
  // RG-GTA-20 : âge révolu (16 ans le jour même)
  it("âge révolu", () => {
    expect(ageA("2010-03-25", "2026-03-25")).toBe(16);
    expect(ageA("2010-03-25", "2026-03-24")).toBe(15);
  });
  // D-014 : date du jour à Paris
  it("date du jour à Paris", () => {
    expect(dateDuJourParis(new Date("2026-11-29T23:30:00Z"))).toBe("2026-11-30");
  });
});

describe("Encodage et découpage (RG-GTA-05, RG-GTA-06, RG-GTA-08)", () => {
  // RG-GTA-05 : BOM retiré, Windows-1252 détecté
  it("UTF-8 avec BOM et Windows-1252", () => {
    const bom = new Uint8Array([0xef, 0xbb, 0xbf, ...new TextEncoder().encode("id_collaborateur")]);
    expect(decoderFichier(bom)).toEqual({ texte: "id_collaborateur", encodage: "UTF-8", illisible: false });
    const cp1252 = new Uint8Array([0x45, 0x6d, 0x70, 0x6c, 0x6f, 0x79, 0xe9]); // « Employé »
    expect(decoderFichier(cp1252)).toEqual({ texte: "Employé", encodage: "Windows-1252", illisible: false });
  });
  // RG-GTA-06 : guillemets et séparateur dans une valeur
  it("valeur entre guillemets contenant le séparateur", () => {
    expect(decouperChamps('a,"b,c",d', ",")).toEqual(["a", "b,c", "d"]);
    expect(decouperChamps('a,"il dit ""oui""",d', ",")).toEqual(["a", 'il dit "oui"', "d"]);
    expect(decouperChamps('a,"b,c', ",")).toBeNull();
    expect(decouperChamps("Communication|SIRH;x", ";")).toEqual(["Communication|SIRH", "x"]);
  });
});
