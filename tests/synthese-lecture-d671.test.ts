/** D-671 : « À traiter » et « Lecture de Jules » : chaque phrase cite un chiffre de la vue, rien d'inventé quand la donnée manque (spec UX 19/12, critères 22, 23, 25). */
import { describe, expect, it } from "vitest";
import { lectureJules, pointsATraiter, texteCodir } from "@/lib/tableau-de-bord-rh/synthese-lecture";

const ligne = (etape: string, enCours: number, dureeMoyenne: number | null, ancienneteMoyenne: number | null) => ({ etape, enCours, dureeMoyenne, ancienneteMoyenne, sorties: 10, tauxSuivante: null });
const base = (o: Record<string, unknown> = {}) => ({
  cles: { candidatures: 325, recrutements: 5, delaiMoyen: 17, tauxGlobal: 1.5 },
  goulots: { lignes: [ligne("Nouveau", 123, 7.8, 9)], principal: null },
  qualite: { taux90: null, eligibles90: 0 },
  precedent: { du: "", au: "", cles: { candidatures: 290, recrutements: 7, delaiMoyen: 20, tauxGlobal: 1.5 }, variations: {} },
  equite: { lignes: [{ source: "LinkedIn", candidatures: 50, presel: 54.8, entretien: 5, integre: 1 }, { source: "Autre", candidatures: 20, presel: 4.9, entretien: 0, integre: 0 }], masquees: 0, ecartPresel: 49.9 },
  ...o,
}) as never;

describe("D-671 lecture et points à traiter", () => {
  it("le point « file » reprend le nombre de candidatures en attente de « Nouveau »", () => {
    const p = pointsATraiter(base());
    expect(p[0]).toMatchObject({ id: "file", pastille: "123" });
    expect(p.length).toBeLessThanOrEqual(3);
  });
  it("sans candidature en attente ni écart exploitable, aucun point n'apparaît", () => {
    expect(pointsATraiter(base({ goulots: { lignes: [ligne("Nouveau", 0, null, null)], principal: null }, equite: { lignes: [], masquees: 2, ecartPresel: null } }))).toEqual([]);
  });
  it("chaque phrase cite son chiffre (RG-STA : même vue que la page) et reste à quatre phrases au plus", () => {
    const l = lectureJules(base(), { debut: 88, fin: 93, depuis: "janv. 26" });
    expect(l.length).toBeLessThanOrEqual(4);
    for (const x of l) expect(x.texte).toContain(x.chiffre.replace(".", ","));
    expect(l.find((x) => x.id === "delai")?.texte).toContain("s'améliore de 3 jours");
  });
  it("sans recrue assez ancienne : « pas encore de rétention », jamais un taux inventé", () => {
    const m = lectureJules(base(), null).find((x) => x.id === "maintien");
    expect(m?.texte).toContain("Pas encore de rétention");
  });
  it("le texte CODIR reprend les phrases avec leurs chiffres", () => {
    const l = lectureJules(base(), null);
    const t = texteCodir(l, "Toute l'entreprise", "19/12/2026 à 09:46");
    expect(t).toContain("123");
    expect(t).toContain("19/12/2026");
  });
});
