/**
 * D-166, RG-PAR-01 à 04 : paramètres du site (préférences d'affichage en liste fermée), boutons flottants à la place de la barre du bas.
 */
import { describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
import { lirePreferences, PREFERENCES_PAR_DEFAUT } from "@/lib/preferences";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }), usePathname: () => "/" }));
vi.mock("@/components/collaborateurs/actions-preferences", () => ({ actionEnregistrerPreferences: vi.fn() }));

describe("RG-PAR-01 à 03 : lecture des préférences", () => {
  it("valeurs d'une liste fermée seulement ; tout le reste revient aux valeurs par défaut sans erreur", () => {
    expect(lirePreferences(undefined)).toEqual(PREFERENCES_PAR_DEFAUT);
    expect(lirePreferences("pas du json")).toEqual(PREFERENCES_PAR_DEFAUT);
    expect(lirePreferences(JSON.stringify({ taille: "grande", animations: "reduites", langue: "fr" }))).toEqual({ langue: "fr", taille: "grande", animations: "reduites" });
    expect(lirePreferences({ taille: "énorme", animations: "<script>", langue: "en" })).toEqual(PREFERENCES_PAR_DEFAUT); // l'anglais n'existe pas encore
    expect(lirePreferences([1, 2])).toEqual(PREFERENCES_PAR_DEFAUT);
  });
});

describe("Préférences d'affichage (dans sa fiche, D-171)", () => {
  it("langue (français seul, anglais « bientôt » désactivé), taille du texte, animations", async () => {
    const { default: Formulaire } = await import("@/components/collaborateurs/PreferencesAffichage");
    const h = renderToString(<Formulaire initiales={{ langue: "fr", taille: "grande", animations: "reduites" }} />).replaceAll("<!-- -->", "");
    expect(h).toContain("Langue");
    expect(h).toMatch(/<option value="en" disabled="">English \(bientôt\)<\/option>/);
    expect(h).toContain("Taille du texte");
    expect(h).toMatch(/<option value="grande" selected="">Grande<\/option>/);
    expect(h).toMatch(/type="checkbox"[^>]*checked/);
    expect(h).toContain("Réduire les animations");
  });
});
