// D-311 (idée 24) : « Reporter à demain » une tâche de l'accueil (RG-GTA-150, suite)
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { appliquerMasques, type LigneFaire } from "@/lib/accueil-faire-maintenant";

const l = (id: string, nombre?: number): LigneFaire => ({ id, ordre: 1, texte: id, nombre, lien: { href: "/absences", libelle: "x" } });

describe("RG-GTA-150 : report à demain", () => {
  it("reportée : cachée aujourd'hui MÊME si le nombre augmente, puis revient à la date", () => {
    const m = [{ tache: "a", nombre: 2, jusquAu: "2026-12-08" }];
    expect(appliquerMasques([l("a", 5)], m, "2026-12-07").visibles).toHaveLength(0);
    const demain = appliquerMasques([l("a", 5)], m, "2026-12-08");
    expect(demain.visibles).toHaveLength(1);
    expect(demain.perimes).toEqual(["a"]); // le masque échu est effacé
  });
  it("« C'est fait » inchangé : revient seulement si le nombre augmente", () => {
    const m = [{ tache: "a", nombre: 2 }];
    expect(appliquerMasques([l("a", 2)], m, "2026-12-07").visibles).toHaveLength(0);
    expect(appliquerMasques([l("a", 3)], m, "2026-12-07").visibles).toHaveLength(1);
  });
  it("migration non destructive ; lecture tolérante sans la colonne ; la tâche doit exister dans la carte du serveur", () => {
    expect(readFileSync("supabase/migrations/20261206000033_report_taches.sql", "utf8")).toContain("add column if not exists jusqu_au date");
    expect(readFileSync("src/lib/accueil-taches-masquees.ts", "utf8")).toContain("migration 33 pas encore appliquée");
    const a = readFileSync("src/app/(app)/accueil/actions.ts", "utf8");
    expect(a.slice(a.indexOf("actionReporterTache"))).toContain("lignes?.find((x) => x.id === tache)");
  });
});
