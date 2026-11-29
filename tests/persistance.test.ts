/**
 * Outils de l'enregistrement : masquage (D-026 QR-02) et reconstruction d'une ligne pour revalider
 * une décision sur une incohérence avec les mêmes contrôles que l'import (RG-GTA-32).
 */
import { describe, expect, it } from "vitest";
import { analyserImport } from "@/lib/import/moteur";
import { masquerAnomalie, versCsv } from "@/lib/import/persistance";
import { baseApres, contexte, copieModifiee, importer } from "./aides";

describe("Enregistrement : outils", () => {
  // D-026 QR-02 : salaire fautif masqué dans la valeur ET dans la raison
  it("masque le salaire fautif dans la valeur et la raison", () => {
    const r = importer(copieModifiee({ 1004: { salaire_brut_mensuel: "0" } }));
    const a = masquerAnomalie(r.incoherences[0].anomalies[0]);
    expect(a.valeur).toBe("valeur masquée (salaire)");
    expect(a.raison).not.toMatch(/: 0\./);
  });

  // RG-GTA-32 : une ligne en incohérence corrigée repasse tous les contrôles du moteur
  // Code service inconnu : reste une incohérence (RG-GTA-15, cas non prévu par le CDC ; Interim est rejeté depuis RG-GTA-147)
  it("ligne corrigée (FIN → COMPTA) : importable ; valeur inconnue gardée : toujours en incohérence", () => {
    const r = importer(copieModifiee({ 1042: { code_service: "FIN" } }));
    const l = r.incoherences[0];
    const corrigee = analyserImport(versCsv({ ...l.valeurs, code_service: "COMPTA" }), contexte({ existants: baseApres(r) }));
    expect(corrigee.creations.map((c) => c.id_collaborateur)).toEqual([1042]);
    expect(corrigee.creations[0].code_service).toBe("COMPTA");
    const nonCorrigee = analyserImport(versCsv(l.valeurs), contexte({ existants: baseApres(r) }));
    expect(nonCorrigee.incoherences.length).toBe(1);
  });

  // RG-GTA-08 : une valeur contenant une virgule ou un guillemet reste lisible
  it("versCsv protège virgules et guillemets", () => {
    const r = importer(copieModifiee({ 1042: { code_service: "FIN" } }));
    const v = { ...r.incoherences[0].valeurs, code_service: "COMPTA", competences_cles: 'Excel, "SQL"' };
    const c = analyserImport(versCsv(v), contexte({ existants: baseApres(r) }));
    expect(c.creations[0].competences_cles).toBe('Excel, "SQL"');
  });
});
