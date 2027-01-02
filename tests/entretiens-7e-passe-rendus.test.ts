// 7e passe de recette (02/01/2027) : rendus corrigés, sans règle nouvelle. D-672 (plateau), CDC §8.3 (PDF d'un entretien signé).
import { describe, expect, it } from "vitest";
import { plateauEntretien, type DonneesPlateau } from "@/lib/entretiens/plateau";
import { couper } from "@/lib/entretiens/pdf";

const soumis: DonneesPlateau = { role: "evaluateur", annuel: true, statut: "soumis", dateEntretien: "2027-01-12 14:00", preparationFaite: true, vu: false, autre: "ROUSSEL", aujourdhui: "2027-01-13" };

describe("parcours : sous-titre de l'étape Rédaction (7e passe, libellés du parcours)", () => {
  it("une fois l'entretien soumis, l'étape « Fait » ne dit plus « à compléter » ni « rédige », pour les deux rôles", () => {
    for (const role of ["evaluateur", "evalue"] as const) {
      const c = plateauEntretien({ ...soumis, role }).find((x) => x.id === "redaction");
      expect(c).toMatchObject({ etat: "fait", qui: "Fait", sous: "Formulaire envoyé" });
    }
  });
  it("avant l'envoi, les sous-titres d'origine restent (« Formulaire à compléter » / « ROUSSEL rédige »)", () => {
    const a = { ...soumis, statut: "en_cours" as const };
    expect(plateauEntretien(a).find((x) => x.id === "redaction")?.sous).toBe("Formulaire à compléter");
    expect(plateauEntretien({ ...a, role: "evalue" }).find((x) => x.id === "redaction")?.sous).toBe("ROUSSEL rédige");
  });
});

describe("PDF d'un entretien : la colonne « Indicateur » passe à la ligne (anomalie 8)", () => {
  it("« Postes pourvus / postes ouverts sur l'année » tient sur plusieurs lignes, aucune ne dépasse 30 caractères ni ne coupe un mot", () => {
    const t = "Postes pourvus / postes ouverts sur l'année";
    const l = couper(t, 30);
    expect(l.length).toBeGreaterThan(1);
    expect(l.every((x) => x.length <= 30)).toBe(true);
    expect(l.join(" ")).toBe(t);
  });
});
