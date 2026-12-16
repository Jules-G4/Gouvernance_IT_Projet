// D-348 : « Retour » annonce l'écran où il ramène, vocabulaire unique, fil d'Ariane des écrans profonds
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { adresseSansFiche, doitRevenirEnArriere, libelleRetourVers, majPile } from "@/components/ui/RetourIntelligent";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useSearchParams: () => new URLSearchParams() }));

describe("Retour aux offres ne rouvre jamais une fiche candidat (15/12)", () => {
  it("écran précédent inconnu (fiche candidat) : on suit le lien parent", () => {
    expect(doitRevenirEnArriere("/recrutement/offres/o1/candidats/c1", "/recrutement", "/recrutement/offres/o1")).toBe(false);
    expect(doitRevenirEnArriere(undefined, "/recrutement")).toBe(false);
  });
  it("écran précédent = parent ou écran annoncé : retour arrière conservé (D-298)", () => {
    expect(doitRevenirEnArriere("/recrutement?statut=-", "/recrutement", "/recrutement/offres/o1")).toBe(true);
    expect(doitRevenirEnArriere("/recrutement/calendrier", "/recrutement", "/recrutement/offres/o1")).toBe(true);
  });
  it("même page à un autre état d'URL : pas de retour sur place", () => {
    expect(doitRevenirEnArriere("/recrutement/offres/o1?fiche=1", "/recrutement", "/recrutement/offres/o1")).toBe(false);
  });
});

describe("D-348 : libellé du retour d'après l'écran précédent", () => {
  it("écrans connus", () => {
    expect(libelleRetourVers("/recrutement")).toBe("Retour aux offres");
    expect(libelleRetourVers("/recrutement?statut=-")).toBe("Retour aux offres");
    expect(libelleRetourVers("/recrutement/calendrier?vue=mois")).toBe("Retour au calendrier");
    expect(libelleRetourVers("/recrutement/offres/abc?fiche=1")).toBe("Retour à l'offre");
    expect(libelleRetourVers("/onboarding/departs")).toBe("Retour aux départs");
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
    const h = renderToStaticMarkup(<FilAriane chemin={[{ href: "/recrutement", libelle: "Recrutement" }, { href: "/onboarding", libelle: "Onboarding" }, { libelle: "Départs" }]} />);
    expect(h).toContain('aria-label="Fil d&#x27;Ariane"');
    expect(h).toContain('href="/onboarding"');
    expect(h).toContain('aria-current="page">Départs');
    expect(h.match(/<a /g)).toHaveLength(2);
  });
});

describe("D-553 : parcours offres > offre > fiche candidat > fermeture > Retour aux offres", () => {
  it("l'adresse de retour ne contient jamais fiche=, filtres de la liste conservés", () => {
    expect(adresseSansFiche("/recrutement?statut=publiee&fiche=c1")).toBe("/recrutement?statut=publiee");
    expect(adresseSansFiche("/recrutement/offres/o1?fiche=c1")).toBe("/recrutement/offres/o1");
    expect(adresseSansFiche("/recrutement")).toBe("/recrutement");
  });
  it("pile simulée : fiche ouverte, changée, fermée : le retour vise la liste, pas une fiche", () => {
    let pile: string[] = [];
    for (const u of ["/recrutement?statut=publiee", "/recrutement/offres/o1", "/recrutement/offres/o1?fiche=A", "/recrutement/offres/o1?fiche=B", "/recrutement/offres/o1"]) pile = majPile(pile, u);
    const prec = pile[pile.length - 2];
    const cible = doitRevenirEnArriere(prec, "/recrutement", "/recrutement/offres/o1") ? adresseSansFiche(prec) : "/recrutement";
    expect(cible).not.toContain("fiche=");
    expect(cible.startsWith("/recrutement")).toBe(true);
    expect(cible).not.toContain("/offres/");
  });
});
