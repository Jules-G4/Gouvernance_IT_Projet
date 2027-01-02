import { expect, test } from "vitest";
import { entreesBas, entreesLaterales, estActive } from "../src/components/coquille/navigation";
import { NAVIGATION } from "../src/lib/libelles";

const extras = { aValider: 3, delegation: false };
for (const role of ["RH_ADMIN", "MANAGER", "COLLABORATEUR"] as const) {
  const bureau = entreesLaterales(role, 2, role === "COLLABORATEUR" ? undefined : extras);
  const mobile = entreesBas(role, 2, role === "COLLABORATEUR" ? undefined : extras);
  const chemins = bureau.map((e) => e.href);
  test(role + " conserve son périmètre et son ordre", () => {
    expect(chemins).toEqual(role === "RH_ADMIN"
      ? ["/", "/recrutement", "/onboarding", "/people-analytics", "/absences", "/absences/planning", "/entretiens", "/calendrier", "/collaborateurs"]
      : role === "MANAGER"
        ? ["/", "/absences", "/recrutement", "/entretiens", "/calendrier", "/collaborateurs"]
        : ["/", "/absences", "/recrutement", "/entretiens", "/calendrier"]);
  });
  test(role + " conserve les libellés et les compteurs sur mobile", () => {
    expect(mobile).toEqual(bureau.filter((e) => !["/onboarding", "/people-analytics", "/calendrier", "/absences/planning"].includes(e.href)));
    expect(mobile.length).toBeLessThanOrEqual(5);
    expect(mobile.find((e) => e.href === "/absences")?.compteur).toBe(role === "COLLABORATEUR" ? undefined : 3);
    expect(mobile.find((e) => e.href === "/collaborateurs")?.compteur).toBe(role === "RH_ADMIN" ? 2 : undefined);
  });
  test(role + " indique une seule rubrique active", () => {
    for (const chemin of [...chemins, "/recrutement/offres/1"]) {
      expect(chemins.filter((h) => estActive(h, chemin, chemins))).toHaveLength(1);
    }
  });
}
test("Les titres RH sont regroupés et le suivi des imports reste rattaché à Collaborateurs", () => {
  const rh = entreesLaterales("RH_ADMIN", null);
  const { talents, pilotage, gestion } = NAVIGATION.groupes;
  expect(rh.map((e) => e.groupe)).toEqual([undefined, talents, talents, pilotage, gestion, gestion, gestion, gestion, gestion]);
  expect(estActive("/collaborateurs", "/imports", rh.map((e) => e.href))).toBe(true);
});
