// D-681 (RG-ONB-COK-01 à 06) : règles pures du cockpit Onboarding/Offboarding
import { describe, expect, it } from "vitest";
import { aTraiter, bandeauAlertes, chargeParResponsable, friseMultiPersonnes, indicateurs, risqueArrivee, type ArriveeCockpit, type DepartCockpit } from "@/lib/recrutement/onboarding-cockpit-regles";

const REF = "2026-12-19";
const t = (responsable: "Service RH" | "Manager", echeance: string | null, cochee = false) => ({ libelle: "Accès informatiques", responsable, echeance, cochee, sansObjet: false });
const lola: ArriveeCockpit = { id: "a", prenom: "Lola", nom: "GUÉRIN", poste: "CG", arrivee: "2026-12-24", taches: [t("Manager", "2026-12-18"), t("Service RH", "2026-12-24")], pieces: { total: 4, deposees: 1, validees: 0, refusees: 0, aVerifier: 1 }, collaborateurCree: true, avancementPourcent: 16 };
const marie: ArriveeCockpit = { id: "m", prenom: "Marie", nom: "CAMILLE", poste: "F", arrivee: "2027-01-21", taches: [t("Service RH", "2027-01-20")], pieces: null, collaborateurCree: false, avancementPourcent: 20 };
const julie: DepartCockpit = { id: 1, nom: "Julie MORIN", dateDepart: "2027-01-02", statut: "en_cours", faites: 0, total: 9, transmissionFaite: false };

describe("cockpit", () => {
  it("RG-ONB-COK-01 : risque élevé si tâche en retard à moins de 7 jours ; sous contrôle sinon", () => {
    expect(risqueArrivee(lola, REF)).toBe("eleve");
    expect(risqueArrivee(marie, REF)).toBe("maitrise");
  });
  it("RG-ONB-COK-01 : pièce obligatoire non déposée à J-3 = élevé ; pièce refusée = moyen", () => {
    const a = { ...lola, taches: [t("Manager", "2027-01-01")] };
    expect(risqueArrivee({ ...a, arrivee: "2026-12-21" }, REF)).toBe("eleve");
    expect(risqueArrivee({ ...a, arrivee: "2027-02-01", pieces: { total: 4, deposees: 3, validees: 0, refusees: 1, aVerifier: 0 } }, REF)).toBe("moyen");
  });
  it("RG-ONB-COK-02 : indicateurs", () => {
    const i = indicateurs([lola, marie], [julie], REF);
    expect(i).toMatchObject({ arriveesSous30: 2 - 1, arriveesSous5: 1, tachesEnRetard: 1, tachesPlanifiees: 3, departsAVenir: 1, checklistsALHeure: 50 });
  });
  it("RG-ONB-COK-03 : file triée par risque, pièce à vérifier et départ sans passation", () => {
    const f = aTraiter([lola, marie], [julie], REF);
    expect(f[0].cle).toBe("r-a");
    expect(f.map((x) => x.cle)).toEqual(expect.arrayContaining(["v-a", "d-1"]));
    expect(f.find((x) => x.cle === "v-a")?.action).toBe("Vérifier");
    expect(bandeauAlertes(f).length).toBeGreaterThan(0);
  });
  it("RG-ONB-COK-04 : charge par responsable recalculée", () => {
    expect(chargeParResponsable([lola], REF)).toEqual([{ responsable: "Manager", enRetard: 1, total: 1 }, { responsable: "Service RH", enRetard: 0, total: 1 }]);
    const apres = { ...lola, taches: lola.taches.map((x) => ({ ...x, cochee: true })) };
    expect(chargeParResponsable([apres], REF).every((c) => c.enRetard === 0)).toBe(true);
  });
  it("RG-ONB-COK-05 : frise de 7 semaines, plusieurs personnes, marqueurs distincts", () => {
    const fr = friseMultiPersonnes([lola, marie], [julie], REF);
    expect(fr.semaines).toHaveLength(7);
    expect(fr.lignes.length).toBeGreaterThanOrEqual(3);
    const types = new Set(fr.lignes.flatMap((l) => l.marqueurs.map((m) => m.type)));
    expect(types.has("arrivee")).toBe(true); expect(types.has("depart")).toBe(true);
  });
});
