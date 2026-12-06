// D-315 (RG-ONB-MGR-01, 02) : arrivées à préparer pour le manager
import { describe, expect, it } from "vitest";
import { arriveesAPreparer, texteArrivee } from "@/lib/recrutement/arrivees-manager-regles";

const b = (o: Partial<Parameters<typeof arriveesAPreparer>[0][number]>) => ({ offreId: "o1", prenom: "Léa", nom: "Durand", arrivee: "2026-12-10", collaborateurCree: false, faites: [] as number[], ...o });
describe("D-315 arrivées à préparer", () => {
  it("garde la fenêtre J à J+14 et exclut les collaborateurs déjà créés", () => {
    const r = arriveesAPreparer([b({}), b({ arrivee: "2026-12-30" }), b({ arrivee: "2026-12-01" }), b({ collaborateurCree: true })], "2026-12-06");
    expect(r).toHaveLength(1);
    expect(r[0].jours).toBe(4);
  });
  it("liste les préparatifs restants dans l'ordre accès, matériel, équipe", () => {
    expect(arriveesAPreparer([b({})], "2026-12-06")[0].restants).toEqual(["accès informatiques", "matériel", "présentation de l'équipe"]);
    expect(arriveesAPreparer([b({ faites: [3] })], "2026-12-06")[0].restants).toEqual(["matériel", "présentation de l'équipe"]);
  });
  it("rien à faire quand tout est prêt", () => {
    expect(arriveesAPreparer([b({ faites: [2, 3, 4] })], "2026-12-06")).toEqual([]);
  });
  it("texte : demain, aujourd'hui, dans N jours", () => {
    const t = (arr: string) => texteArrivee(arriveesAPreparer([b({ arrivee: arr })], "2026-12-06")[0]);
    expect(t("2026-12-06")).toContain("aujourd'hui");
    expect(t("2026-12-07")).toContain("demain");
    expect(t("2026-12-10")).toContain("dans 4 jours (10/12)");
  });
});
