// D-348 : « Retour » annonce l'écran où il ramène, vocabulaire unique, fil d'Ariane des écrans profonds
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { libelleRetourVers } from "@/components/ui/RetourIntelligent";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useSearchParams: () => new URLSearchParams() }));

describe("D-348 : libellé du retour d'après l'écran précédent", () => {
  it("écrans connus", () => {
    expect(libelleRetourVers("/recrutement")).toBe("Retour aux offres");
    expect(libelleRetourVers("/recrutement?statut=-")).toBe("Retour aux offres");
    expect(libelleRetourVers("/recrutement/pipeline")).toBe("Retour aux offres par candidature");
    expect(libelleRetourVers("/recrutement/calendrier?vue=mois")).toBe("Retour au calendrier");
    expect(libelleRetourVers("/recrutement/offres/abc?fiche=1")).toBe("Retour à l'offre");
    expect(libelleRetourVers("/recrutement/onboarding/departs")).toBe("Retour aux départs");
    expect(libelleRetourVers("/")).toBe("Retour à l'accueil");
  });
  it("écran inconnu ou absent : le libellé de la page est gardé", () => {
    expect(libelleRetourVers("/autre/chose")).toBeNull();
    expect(libelleRetourVers(undefined)).toBeNull();
  });
});

describe("D-348 : fil d'Ariane", () => {
  it("liens sauf le dernier, qui est la page courante", async () => {
    const { FilAriane } = await import("@/components/ui/base");
    const h = renderToStaticMarkup(<FilAriane chemin={[{ href: "/recrutement", libelle: "Recrutement" }, { href: "/recrutement/onboarding", libelle: "Onboarding" }, { libelle: "Départs" }]} />);
    expect(h).toContain('aria-label="Fil d&#x27;Ariane"');
    expect(h).toContain('href="/recrutement/onboarding"');
    expect(h).toContain('aria-current="page">Départs');
    expect(h.match(/<a /g)).toHaveLength(2);
  });
});
