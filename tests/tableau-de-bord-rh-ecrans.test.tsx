// @vitest-environment node
/**
 * Rendu côté serveur des cartes du tableau de bord RH (ce que la personne lit) : M-TBRH-01 à 90 ; RG-TBRH-02 à 12.
 * Fichier fictif conforme, date de référence le 15/12/2026. Les valeurs viennent du vrai service serveur (jamais écrites à la main).
 */
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");

vi.mock("@/app/(app)/tableau-de-bord-rh/actions", () => ({ actionCarteTableauRh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/" }));

import CarteTbrh from "@/components/tableau-de-bord-rh/CarteTbrh";
import { lireCarte, type CarteTbrh as NomCarte, type ContexteTbrh } from "@/lib/tableau-de-bord-rh/services";
import { mondeTbrh } from "./aides-tbrh";

const carte = async (nom: NomCarte, ctx: ContexteTbrh) => renderToString(<CarteTbrh carte={nom} initial={(await lireCarte(ctx, nom)) as never} />);

describe("M-TBRH-10 : carte « Effectifs » (RG-TBRH-04)", () => {
  it("73 personnes actives, entrées et sorties du mois, repère « Aujourd'hui », lien vers la liste des collaborateurs", async () => {
    const h = await carte("effectifs", mondeTbrh().ctx(1091));
    expect(h).toContain(">73<");
    expect(h).toContain("personnes actives");
    expect(h).toContain("Entrées : 0 · Sorties : 0 (décembre 2026)");
    expect(h).toContain("Aujourd&#x27;hui");
    expect(h).toContain('href="/collaborateurs"');
    expect(h).toContain('aria-label="Voir le détail, Effectifs"');
  });
  it("une seule personne active : singulier ; aucun nom à l'écran", async () => {
    const tous = Array.from({ length: 200 }, (_, i) => 1000 + i).filter((i) => i !== 1091);
    const h = await carte("effectifs", mondeTbrh({}, tous).ctx(1091));
    expect(h).toContain("personne active");
    expect(h).not.toContain("personnes actives");
  });
  it("base vide avant l'import : message et lien « Importer », sans lien « Voir le détail » (M-TBRH-72)", async () => {
    const tous = Array.from({ length: 200 }, (_, i) => 1000 + i);
    const h = await carte("effectifs", mondeTbrh({}, tous).ctx(1091));
    expect(h).toContain("Aucune donnée pour l&#x27;instant. Importe d&#x27;abord le fichier des collaborateurs.");
    expect(h).toContain('href="/administration/import"');
    expect(h).not.toContain("Voir le détail");
  });
});

describe("M-TBRH-20 à 22 : carte « Répartition » (RG-TBRH-05, 06)", () => {
  it("barres : RH · 7 · 9,6 %, Freelance · 7 · 9,6 % ; résumé pour lecteur d'écran ; un graphique est une liste, jamais une image", async () => {
    const h = await carte("repartition", mondeTbrh().ctx(1091));
    expect(h).toContain("7 · 9,6 %");
    expect(h).toContain("Par service");
    expect(h).toContain("Par type de contrat");
    expect(h).toContain("Répartition par service : VENTES 15 (20,5 %)");
    expect(h).toContain('<ul class="');
    expect(h).not.toContain('role="img"');
    expect(h).toContain(">7<"); // 7 services représentés
    expect(h).toContain("services représentés");
    expect(h).not.toContain("Stage");
  });
  it("dans le fichier remis, JUR et ACHAT sont regroupés : « Autres (effectifs réduits) » + bouton « i » accessible (M-TBRH-21)", async () => {
    const h = await carte("repartition", mondeTbrh().ctx(1091));
    expect(h).toContain("Autres (effectifs réduits)");
    expect(h).not.toContain("JUR");
    expect(h).not.toContain("ACHAT");
    expect(h).toContain('aria-expanded="false"');
    expect(h).toContain("Pour protéger les personnes, les groupes de moins de 5 personnes sont regroupés.");
  });
  it("effectif de 4 : « Effectif trop réduit pour être détaillé. » à la place des barres (M-TBRH-22)", async () => {
    const tous = Array.from({ length: 200 }, (_, i) => 1000 + i).filter((i) => ![1001, 1002, 1003, 1004].includes(i));
    const h = await carte("repartition", mondeTbrh({}, tous).ctx(1091));
    expect(h).toContain("Effectif trop réduit pour être détaillé.");
    expect(h).not.toContain("<ul");
  });
});

describe("M-TBRH-73 : carte indisponible, isolée (RG-TBRH-12 point 5)", () => {
  it("message, bouton « Réessayer » avec le nom de la carte, aucun chiffre, aucun détail technique", () => {
    const h = renderToString(<CarteTbrh carte="effectifs" initial={{ statut: "erreur" }} />);
    expect(h).toContain("Cette carte est momentanément indisponible.");
    expect(h).toContain("Réessayer");
    expect(h).toContain('role="alert"');
    expect(h.replace(/<[^>]*>/g, " ")).not.toMatch(/\d/);
  });
  it("refus : le message neutre, sans chiffre (M-TBRH-90) ; limite : « Réessaie dans un instant. »", () => {
    expect(renderToString(<CarteTbrh carte="effectifs" initial={{ statut: "refuse" }} />)).toContain("Oups, cette page n&#x27;est pas pour toi.");
    expect(renderToString(<CarteTbrh carte="effectifs" initial={{ statut: "limite" }} />)).toContain("Réessaie dans un instant.");
  });
});
