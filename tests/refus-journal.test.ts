/**
 * Journal des tentatives refusées de l'import (ANO-003 ; matrice §3.8 ; rgpd import-csv §5.3).
 */
import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";

vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => null }));
vi.mock("@/lib/session", () => ({ lireSession: async () => ({ etat: "anonyme" }), rhAdminActif: async () => null }));
import { ACTIONS_REFUSEES, REFUS_MAX_PAR_MINUTE, enregistrerRefus } from "@/lib/refus";

function faux(autorise = (n: number) => n <= REFUS_MAX_PAR_MINUTE) {
  const lignes: Record<string, unknown>[] = [];
  let appels = 0;
  const client = {
    rpc: async (_n: string, _a: unknown) => ({ data: autorise(++appels), error: null }),
    from: () => ({ insert: async (l: Record<string, unknown>) => { lignes.push(l); return { error: null }; } }),
  } as unknown as SupabaseClient;
  return { client, lignes };
}

describe("Tentatives refusées (matrice §3.8)", () => {
  // Matrice §3.8 : une tentative refusée laisse une ligne (identifiant, action), sans valeur libre
  it("écrit une ligne avec l'identifiant et l'action", async () => {
    const { client, lignes } = faux();
    expect(await enregistrerRefus(client, 1004, "import_page")).toBe(true);
    expect(lignes).toEqual([{ id_collaborateur: 1004, action: "import_page" }]);
  });

  // Matrice §3.8 : l'action vient d'une liste fermée, jamais d'un texte libre
  it("refuse une action hors liste", async () => {
    const { client, lignes } = faux();
    expect(await enregistrerRefus(client, 1004, "n'importe quoi <script>" as never)).toBe(false);
    expect(lignes).toEqual([]);
    expect(ACTIONS_REFUSEES.length).toBeGreaterThan(0);
  });

  // rgpd §4.3 : limite de débit, une rafale ne remplit pas la table
  it("n'écrit plus au-delà de la limite par minute", async () => {
    const { client, lignes } = faux();
    for (let i = 0; i < 25; i++) await enregistrerRefus(client, 1002, "import_lancer");
    expect(lignes.length).toBe(REFUS_MAX_PAR_MINUTE);
  });

  // Visiteur sans session : identifiant vide
  it("accepte une personne non identifiée (identifiant vide)", async () => {
    const { client, lignes } = faux();
    await enregistrerRefus(client, null, "import_page");
    expect(lignes[0].id_collaborateur).toBeNull();
  });
});

// RG-TBRH-15 point 4, CT-TBRH-25 : refus du tableau de bord RH, sans aucune valeur
import { enregistrerRefusPeopleInsights, enregistrerRefusTableauRh } from "@/lib/refus";
describe("Refus du tableau de bord RH (CT-TBRH-25, 27)", () => {
  it("écrit « tbrh:{carte}:{code} » avec la personne, rien d'autre", async () => {
    const { client, lignes } = faux();
    expect(await enregistrerRefusTableauRh(client, 1004, "absences", "droit")).toBe(true);
    expect(lignes).toEqual([{ id_collaborateur: 1004, action: "tbrh:absences:droit" }]);
  });
  it("la carte et le code viennent de listes fermées : jamais un texte libre", async () => {
    const { client, lignes } = faux();
    expect(await enregistrerRefusTableauRh(client, 1004, "taux-par-service <script>", "droit")).toBe(false);
    expect(await enregistrerRefusTableauRh(client, 1004, "absences", "Maladie")).toBe(false);
    expect(lignes).toEqual([]);
  });
  it("limite de débit : au plus 10 traces par minute et par personne", async () => {
    const { client, lignes } = faux();
    for (let i = 0; i < 25; i++) await enregistrerRefusTableauRh(client, 1002, "aucune", "exclue");
    expect(lignes.length).toBe(REFUS_MAX_PAR_MINUTE);
  });
});

// RG-PIN-02 point 3, NC-PIN-04, CT-PIN-17 : refus de People Insights, sans paramètre ni valeur
describe("Refus de People Insights (CT-PIN-17)", () => {
  it("écrit « pin:{indicateur}:{code} » avec la personne, rien d'autre", async () => {
    const { client, lignes } = faux();
    expect(await enregistrerRefusPeopleInsights(client, 1004, "absenteisme", "droit")).toBe(true);
    expect(lignes).toEqual([{ id_collaborateur: 1004, action: "pin:absenteisme:droit" }]);
  });
  it("l'indicateur et le code viennent de listes fermées : jamais un texte libre, jamais « Maladie »", async () => {
    const { client, lignes } = faux();
    expect(await enregistrerRefusPeopleInsights(client, 1004, "<img src=x onerror=alert(1)>", "droit")).toBe(false);
    expect(await enregistrerRefusPeopleInsights(client, 1004, "rotation", "Maladie")).toBe(false);
    expect(lignes).toEqual([]);
  });
  it("au plus 10 traces par minute et par personne", async () => {
    const { client, lignes } = faux();
    for (let i = 0; i < 25; i++) await enregistrerRefusPeopleInsights(client, 1002, "inconnu", "exclue");
    expect(lignes.length).toBe(REFUS_MAX_PAR_MINUTE);
  });
});
