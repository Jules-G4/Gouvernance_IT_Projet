// D-672 (RG-ENT-94) : alertes de l'accueil RH : nombres seuls, deux lignes au plus, rien quand il n'y a rien à faire.
import { describe, expect, it } from "vitest";
import { lignesPilotageEntretiensRh } from "@/lib/accueil-faire-maintenant";

describe("accueil RH : pilotage des entretiens (RG-ENT-94)", () => {
  it("rien à débloquer, aucun évaluateur en retard → aucune ligne", () => {
    expect(lignesPilotageEntretiensRh({ aDebloquer: 0, evaluateursEnRetard: 0 }, 2)).toEqual([]);
  });
  it("1 entretien à débloquer (évalué 1002, évaluateur parti) → une ligne d'attention vers le bloc « À débloquer »", () => {
    const l = lignesPilotageEntretiensRh({ aDebloquer: 1, evaluateursEnRetard: 0 }, 2);
    expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({ id: "entretiens-a-debloquer", nombre: 1, attention: true, lien: { href: "/entretiens?onglet=pilotage#pilotage-debloquer" } });
    expect(l[0].texte).toContain("1 entretien à débloquer");
  });
  it("4 évaluateurs en retard + 2 entretiens à débloquer → deux lignes ordonnées, texte au pluriel, aucun nom", () => {
    const l = lignesPilotageEntretiensRh({ aDebloquer: 2, evaluateursEnRetard: 4 }, 2);
    expect(l.map((x) => x.id)).toEqual(["entretiens-a-debloquer", "evaluateurs-en-retard"]);
    expect(l[0].ordre).toBeLessThan(l[1].ordre);
    expect(l[1].texte).toContain("4 évaluateurs en retard");
    expect(l[1].lien?.href).toBe("/entretiens?onglet=pilotage#pilotage-managers");
  });
});
