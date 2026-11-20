/** ANO-D096-02 : le bloc « Demander à Jules » n'a pas le même fond que le bandeau de Jules (retour de recette du 19/11/2026). */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const fond = (css: string, selecteur: string) => new RegExp(`^${selecteur.replace(".", "\\.")} \\{([^}]*)\\}`, "m").exec(css)?.[1].match(/background:\s*([^;]+);/)?.[1].trim();

describe("Accueil : fonds des blocs différenciés", () => {
  it("le fond du bloc « Demander à Jules » diffère de celui du bandeau (hero)", () => {
    const bandeau = fond(readFileSync("src/components/jules/jules.module.css", "utf8"), ".hero") ?? "";
    const aide = fond(readFileSync("src/components/accueil/accueil.module.css", "utf8"), ".aide");
    expect(aide).toBeDefined();
    expect(bandeau).not.toBe("");
    expect(aide).not.toBe(bandeau);
  });
});
