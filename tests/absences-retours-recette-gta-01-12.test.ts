/** Retours de recette GTA du 01/12/2026 (Marie-Lou) : « Autre » retiré aux salariés, relance du manager après 7 jours, libellé de la demande. */
import { describe, expect, it } from "vitest";
import { relanceManagerDue, typeDeduitSolde, typesAutorises, TYPES_AUTRES_MOTIFS } from "@/lib/absences/regles";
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
    expect(typesAutorises("CDI")).toHaveLength(13);
    expect(typesAutorises("Alternance")).toHaveLength(15);
  });
  it("RG-GTA-163 : aucun des dix nouveaux types ne touche un solde", () => {
    for (const t of TYPES_AUTRES_MOTIFS) expect(typeDeduitSolde(t)).toBeNull();
  });
});
