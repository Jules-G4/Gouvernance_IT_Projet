// @vitest-environment node
/**
 * Corrections des 4 mineures du PV de recette de la refonte graphique (docs/recette/pv-refonte-graphique.md) :
 * ANO-RG-01 (liens d'ancrage de 44 px), ANO-RG-02 (cibles de tableau de 36 px à la souris), ANO-RG-03 (carte « Manager » à sa hauteur),
 * ANO-RG-04 (fil d'Ariane sans caractère typographique).
 */
import { readFileSync } from "node:fs";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import FilAriane from "@/components/pages/FilAriane";

const lire = (f: string) => readFileSync(f, "utf8");

describe("ANO-RG-01 (remplacé, D-099) : la page Absences n'a plus de liens d'ancrage « Solde · À venir · Brouillons · Historique »", () => {
  it("plus de navigation d'ancrage ; les sections gardent leurs titres", () => {
    const src = lire("src/app/(app)/absences/MesAbsencesClient.tsx");
    expect(src).not.toContain("ECRAN.sommaire");
    expect(src).not.toMatch(/<a href="#(solde|a-venir|brouillons|historique)"/);
    expect(lire("src/components/absences/absences.module.css")).not.toContain(".sommaire");
  });
});

describe("ANO-RG-02 : cibles des tableaux et des en-têtes à la souris (≥ 1024 px)", () => {
  it("bouton de tri, lien de nom, « Retour à la liste » : 36 px au moins (avant : 24 px) ; poignée de 36 px de large", () => {
    const ui = lire("src/components/ui/ui.module.css");
    expect(ui).toMatch(/\.boutonTri \{[^}]*min-height: var\(--jules-hauteur-bouton-dense\)/);
    expect(ui).toMatch(/\.poignee \{[^}]*width: var\(--jules-hauteur-bouton-dense\)/);
    expect(lire("src/app/theme.css")).toMatch(/\.lien-autonome \{[^}]*min-height: var\(--jules-hauteur-bouton-dense\)/);
    // D-228 : tous les « Retour » passent par LienRetour, un bouton secondaire de taille normale, à largeur de son texte
    expect(lire("src/components/ui/base.tsx")).toMatch(/export function LienRetour[\s\S]*<RetourIntelligent[^>]*variante: "secondaire"[\s\S]*<Icone nom="retour" \/>/); // D-298
  });
});

describe("ANO-RG-03 : fiche, carte « Manager »", () => {
  it("la grille de la fiche n'étire plus les cartes à la hauteur de leur voisine", () => {
    expect(lire("src/app/(app)/collaborateurs/collaborateurs.module.css")).toMatch(/\.grilleFiche \{[^}]*align-items: start/);
  });
});

describe("ANO-RG-04 : plus de « › » ni de « ‹ » décoratif", () => {
  it("le fil d'Ariane est une liste dont les séparateurs sont des icônes (aria-hidden), la dernière étape est la page courante", () => {
    const h = renderToString(<FilAriane etapes={["Administration", "Import des collaborateurs", "Rapport d'import"]} />);
    expect(h).toContain('aria-label="Fil d&#x27;Ariane"');
    expect(h).toContain('aria-current="page"');
    expect(h.match(/<svg/g)?.length).toBe(2);
    expect(h).not.toMatch(/[›‹]/);
  });
  it.each([
    "src/lib/libelles.ts",
    "src/app/(app)/administration/import/rapports/[id]/page.tsx",
    "src/app/(app)/administration/incoherences/[id]/page.tsx",
    "src/components/pages/FilAriane.tsx",
  ])("%s : aucun « › » ni « ‹ » en dehors du chemin de menu d'Excel", (f) => {
    // seul reste « Fichier › Enregistrer sous › CSV UTF-8 » : une consigne à recopier dans Excel, pas un séparateur d'écran
    const sans = lire(f).replace(/Fichier › Enregistrer sous › « CSV UTF-8 »/g, "");
    expect(sans).not.toMatch(/[‹›]/);
  });
});
