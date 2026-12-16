// D-540 : cloche sans « Réafficher », lien vers l'historique ; l'historique est une table serveur seulement (RLS, test securite-rls-toutes-tables).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FAIRE } from "@/lib/libelles";

const cloche = readFileSync("src/components/coquille/Cloche.tsx", "utf8");
describe("cloche D-540", () => {
  it("n'offre plus « Réafficher » mais « Voir l'historique »", () => {
    expect(cloche).not.toMatch(/eafficher/);
    expect(cloche).toContain('href="/notifications"');
    expect(FAIRE.cloche.historique).toBe("Voir l'historique");
  });
  it("la migration crée la table avec RLS et sans droit anon / authenticated", () => {
    const sql = readFileSync("supabase/migrations/20261216000061_notifications_historique.sql", "utf8");
    expect(sql).toMatch(/enable row level security/);
    expect(sql).toMatch(/revoke all on public\.notifications_historique from anon, authenticated/);
  });
});
