/** Retours de recette GTA du 01/12/2026 (Marie-Lou) : « Autre » retiré aux salariés, relance du manager après 7 jours, libellé de la demande. */
import { describe, expect, it } from "vitest";
import { circuitRh, FAMILLES_PARTICULIERES, TYPES, relanceManagerDue, typeDeduitSolde, typesAutorises, TYPES_AUTRES_MOTIFS, TYPES_FREQUENTS } from "@/lib/absences/regles";
import { ECRAN } from "@/lib/absences/ecrans";
import { ligneDemandesManager } from "@/lib/accueil-faire-maintenant";

describe("retours de recette GTA du 01/12/2026", () => {
  it("RG-GTA-60 : « Autre » n'est plus proposé aux salariés, il reste le seul type des freelances et stagiaires", () => {
    for (const c of ["CDI", "CDD", "Alternance"]) expect(typesAutorises(c)).not.toContain("Autre");
    expect(typesAutorises("Freelance")).toEqual(["Autre"]);
    expect(typesAutorises("Stage")).toEqual(["TELETRAVAIL", "Autre"]); // RG-GTA-176 : le télétravail est ouvert aux stagiaires
  });
  it("RG-GTA-133 : relance du manager à partir de 7 jours d'attente", () => {
    expect(relanceManagerDue("2026-12-01", "2026-12-07")).toBe(false);
    expect(relanceManagerDue("2026-12-01", "2026-12-08")).toBe(true);
    expect(relanceManagerDue(null, "2026-12-08")).toBe(false);
    expect(ligneDemandesManager(2, "2026-12-01", "2026-12-09")?.texte).toContain("Relance");
    expect(ligneDemandesManager(2, "2026-12-05", "2026-12-09")?.texte).not.toContain("Relance");
  });
  it("le libellé est « Faire une demande d'absence »", () => {
    expect(ECRAN.poser).toBe("Faire une demande d'absence");
    expect(ECRAN.poserCes("2026-12-14", "2026-12-14")).toContain("Faire une demande d'absence le");
  });
  it("RG-GTA-162 / 163 : CP, RTT, Maladie d'abord ; Journée école et Congé révision réservés à l'Alternance", () => {
    expect(typesAutorises("CDI").slice(0, 4)).toEqual(["CP", "RTT", "Maladie", "TELETRAVAIL"]);
    expect(typesAutorises("CDI")).toContain("EVENEMENT_FAMILIAL");
    expect(typesAutorises("CDI")).not.toContain("JOURNEE_ECOLE");
    expect(typesAutorises("CDD")).not.toContain("REVISION");
    expect(typesAutorises("Alternance")).toEqual(expect.arrayContaining(["JOURNEE_ECOLE", "REVISION"]));
    expect(typesAutorises("CDI")).toHaveLength(20);
    expect(typesAutorises("Alternance")).toHaveLength(22);
  });
  it("RG-GTA-163 : aucun des dix nouveaux types ne touche un solde", () => {
    for (const t of TYPES_AUTRES_MOTIFS) expect(typeDeduitSolde(t)).toBeNull();
  });
  it("RG-GTA-179, 180 : chaque type est dans exactement un onglet ; courants = CP, RTT, Maladie, Télétravail, ANR", () => {
    expect(TYPES_FREQUENTS).toEqual(["CP", "RTT", "Maladie", "TELETRAVAIL", "ANR"]);
    const particuliers = FAMILLES_PARTICULIERES.flatMap((f) => f.types);
    expect(new Set(particuliers).size).toBe(particuliers.length);
    for (const t of particuliers) expect(TYPES_FREQUENTS).not.toContain(t);
    expect([...TYPES_FREQUENTS, ...particuliers, "Autre"].sort()).toEqual([...TYPES].sort());
    expect(FAMILLES_PARTICULIERES.map((f) => f.libelle)).toEqual(["Congés", "Famille", "Santé et accident", "Engagement", "Représentation du personnel", "Alternance"]);
  });
  it("RG-GTA-179 : le congé pathologique suit le circuit RH (jamais refusé) ; les autres nouveaux types suivent le circuit manager", () => {
    expect(circuitRh("CONGE_PATHOLOGIQUE")).toBe(true);
    for (const t of ["MECENAT", "ASSOCIATION", "CONGE_EXCEPTIONNEL", "INSTANCES_REPRESENTATIVES", "DELEGATION"] as const) expect(circuitRh(t)).toBe(false);
  });
});
