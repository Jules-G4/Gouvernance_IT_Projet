// D-225 : la tâche « arrêt à vérifier » ouvre directement la demande quand il n'y en a qu'une ; sinon la liste ; aucun nom dans la tâche
import { describe, expect, it } from "vitest";
import { sourceDemandesRh } from "@/lib/accueil-faire-maintenant";

const lien = (r: Parameters<typeof sourceDemandesRh>[0]) => {
  const s = sourceDemandesRh(r) as { lignes?: { id: string; lien: { href: string } }[]; taches?: { id: string; lien: { href: string } }[] };
  return JSON.stringify(s);
};
describe("D-225", () => {
  it("un seul arrêt : lien vers la demande (identifiant opaque)", () => {
    expect(lien({ aValider: 0, arretsAVerifier: 1, arretAVerifierId: "11111111-1111-4111-8111-111111111111" })).toContain("/absences/demande/11111111-1111-4111-8111-111111111111");
  });
  it("plusieurs arrêts : lien vers la liste", () => {
    const h = lien({ aValider: 0, arretsAVerifier: 2, arretAVerifierId: null });
    expect(h).toContain('"/absences/a-valider"');
    expect(h).not.toContain("/absences/demande/");
  });
});
