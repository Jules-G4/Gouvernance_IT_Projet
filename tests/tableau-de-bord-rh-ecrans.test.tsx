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
    expect(h).toContain('href="/collaborateurs?statut=actif"'); // D-099 : le détail arrive avec le filtre « actifs » (bandeau sur la liste)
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

import { poserAbsence } from "./aides-tbrh";
const texte = (h: string) => h.replace(/<[^>]*>/g, " ").replace(/&#x27;/g, "'").replace(/\s+/g, " ");

describe("M-TBRH-30, 31 : carte « Absences » (RG-TBRH-07, 08, 13)", () => {
  it("15/12/2026 : 0,0 % « taux d'absence du mois », « Absents aujourd'hui : 0 », repère « Décembre 2026 »", async () => {
    const h = await carte("absences", mondeTbrh().ctx(1091));
    expect(texte(h)).toContain("0,0 %");
    expect(texte(h)).toContain("taux d'absence du mois");
    expect(texte(h)).toContain("Absents aujourd'hui : 0");
    expect(texte(h)).toContain("Décembre 2026");
    expect(h).toContain('href="/absences"');
  });
  it("Maladie prise en compte : le taux bouge (0,3 %), 1 absent, et aucun mot de santé ni de type n'apparaît à l'écran (RG-TBRH-07, 08)", async () => {
    const m = mondeTbrh();
    poserAbsence(m.etat, 1004, "2026-12-14", "2026-12-15", { type: "Maladie" });
    const h = texte(await carte("absences", m.ctx(1091)));
    expect(h).toContain("0,3 %");
    expect(h).toContain("Absents aujourd'hui : 1");
    expect(h).not.toMatch(/maladie|arr[eê]t|sant[eé]|RTT|CP|dont|1004/i);
  });
  it("25/12/2026 : « Jour non ouvré » ; 02/01/2027 : « Non applicable » avec sa légende, jamais « 0 % » (M-TBRH-31)", async () => {
    expect(texte(await carte("absences", mondeTbrh().ctx(1091, "2026-12-25")))).toContain("Jour non ouvré");
    const h = texte(await carte("absences", mondeTbrh().ctx(1091, "2027-01-02")));
    expect(h).toContain("Non applicable");
    expect(h).toContain("Pas assez de jours ou de personnes pour calculer.");
    expect(h).not.toContain("0,0 %");
  });
  it("population de moins de 5 personnes : taux et absents « Non applicable » (NC-TBRH-01)", async () => {
    const tous = Array.from({ length: 200 }, (_, i) => 1000 + i).filter((i) => ![1001, 1002, 1003, 1004].includes(i));
    const h = texte(await carte("absences", mondeTbrh({}, tous).ctx(1091)));
    expect(h).toContain("Non applicable");
    expect(h).toContain("Absents aujourd'hui : non applicable");
  });
});

describe("M-TBRH-40 : carte « Recrutement » (RG-TBRH-09)", () => {
  const offres = (m: ReturnType<typeof mondeTbrh>) => {
    m.offres = [{ id: "o1", statut: "publiee", datePublication: "2026-12-14" }, { id: "o2", statut: "publiee", datePublication: "2026-12-14" }];
    m.cartes = [{ offreId: "o1", colonne: "Entretien planifié", integreLe: null }, { offreId: "o1", colonne: "Nouveau", integreLe: null }];
  };
  it("2 offres ouvertes, 2 candidats en cours, barres par étape avec la valeur écrite, délai « — » sans offre pourvue", async () => {
    const m = mondeTbrh();
    offres(m);
    const h = await carte("recrutement", m.ctx(1091, "2026-12-20"));
    const t = texte(h);
    expect(t).toContain("offres ouvertes");
    expect(t).toContain("2 candidatures en cours");
    expect(t).toContain("Délai moyen : —");
    expect(t).toContain("Candidats par étape : Nouveau 1, Présélectionné 0, Entretien planifié 1, Offre envoyée 0.");
    expect(h).toContain('href="/recrutement"');
    expect(t).not.toMatch(/Léa|Karim|source|motif|note/);
  });
  it("offre pourvue le 22/12 (publiée le 14/12) : « Délai moyen : 8,0 jours (1 offre) » et plus aucune offre ouverte (« Aucune offre ouverte. »)", async () => {
    const m = mondeTbrh();
    m.offres = [{ id: "o1", statut: "pourvue", datePublication: "2026-12-14" }];
    m.cartes = [{ offreId: "o1", colonne: "Intégré", integreLe: "2026-12-22" }];
    const t = texte(await carte("recrutement", m.ctx(1091, "2027-01-05")));
    expect(t).toContain("Aucune offre ouverte.");
    expect(t).toContain("Délai moyen : 8,0 jours (1 offre)");
    expect(t).not.toContain("Nouveau");
  });
});

import BulleTbrh from "@/components/tableau-de-bord-rh/BulleTbrh";
import { phraseJulesTableauRh, type CartesLues } from "@/lib/tableau-de-bord-rh/jules";

describe("M-TBRH-50 : carte « Entretiens » (RG-TBRH-10)", () => {
  const vente = (m: ReturnType<typeof mondeTbrh>) => {
    m.entretiens = [...Array(2).fill("signe"), ...Array(11).fill("en_cours")].map((statut) => ({ statut, dateCloture: "2027-03-31", campagneId: "c1", campagneAnnulee: false }));
  };
  it("15 % « d'entretiens signés », 1 campagne suivie, jauge avec sa valeur écrite", async () => {
    const m = mondeTbrh();
    vente(m);
    const h = await carte("entretiens", m.ctx(1091, "2027-03-15"));
    const t = texte(h);
    expect(t).toContain("15 %");
    expect(t).toContain("d'entretiens signés");
    expect(t).toContain("1 campagne suivie");
    expect(t).toContain("0 entretien en retard");
    expect(t).toContain("En cours");
    expect(h).toContain('href="/entretiens"');
    expect(h).not.toContain("polygon"); // pas d'icône de retard quand il n'y a aucun retard
  });
  it("le 01/04/2027 : « 11 entretiens en retard » avec l'icône triangle et le mot (jamais la couleur seule)", async () => {
    const m = mondeTbrh();
    vente(m);
    const h = await carte("entretiens", m.ctx(1091, "2027-04-01"));
    expect(texte(h)).toContain("11 entretiens en retard");
    expect(h).toContain("m21.73 18-8-14"); // icône « attention » (triangle)
  });
  it("aucune campagne suivie : « Aucune campagne en cours. », sans chiffre ni jauge", async () => {
    const t = texte(await carte("entretiens", mondeTbrh().ctx(1091)));
    expect(t).toContain("Aucune campagne en cours.");
    expect(t).not.toMatch(/\d %/);
  });
  it("aucun nom, évaluateur ni statut individuel à l'écran", async () => {
    const m = mondeTbrh();
    vente(m);
    expect(texte(await carte("entretiens", m.ctx(1091, "2027-04-01")))).not.toMatch(/évaluateur|brouillon|soumis|potentiel|9-box|note/i);
  });
});

describe("M-TBRH-60 : carte « Onboarding » (RG-TBRH-11)", () => {
  it("1 fiche en cours, avancement moyen 0 % ; puis 3 tâches sur 6 : 50 %", async () => {
    const m = mondeTbrh();
    m.onboardings = [{ faites: 0, total: 6 }];
    expect(texte(await carte("onboarding", m.ctx(1091)))).toContain("Avancement moyen : 0 %");
    m.onboardings = [{ faites: 3, total: 6 }];
    const h = texte(await carte("onboarding", m.ctx(1091)));
    expect(h).toContain("1 fiche en cours");
    expect(h).toContain("Avancement moyen : 50 %");
  });
  it("toutes les tâches cochées : « Aucun onboarding en cours. » (pas de « 0 fiche »)", async () => {
    const m = mondeTbrh();
    m.onboardings = [{ faites: 6, total: 6 }];
    const h = texte(await carte("onboarding", m.ctx(1091)));
    expect(h).toContain("Aucun onboarding en cours.");
    expect(h).not.toContain("0 fiche");
  });
});

describe("M-TBRH-80 à 84 : bulle de Jules, cinq phrases fixes dans l'ordre de priorité", () => {
  const eff = { statut: "ok", actifs: 73, entrees: 0, sorties: 0, mois: "décembre 2026" };
  const sain = { statut: "ok", services: { statut: "ok", lignes: [{ libelle: "RH", nombre: 7, pourcent: 100, regroupe: false }] }, contrats: { statut: "ok", lignes: [] }, nbServices: 1 };
  const base: CartesLues = { effectifs: eff, repartition: sain, recrutement: { statut: "ok", offresOuvertes: 0 }, entretiens: { statut: "aucune" }, onboarding: { statut: "aucun" } };
  const avec = (o: Partial<CartesLues>) => phraseJulesTableauRh({ ...base, ...o } as CartesLues);
  it("1 : entretiens en retard", () => expect(avec({ entretiens: { statut: "ok", enRetard: 3 } })).toBe("Des entretiens dépassent la date de clôture : tu les retrouves dans « À faire »."));
  it("2 : une répartition contient « Autres (effectifs réduits) »", () => {
    const r = { ...sain, services: { statut: "ok", lignes: [{ libelle: "Autres (effectifs réduits)", nombre: 6, pourcent: 8, regroupe: true }] } };
    expect(avec({ repartition: r })).toBe("Les petits groupes sont regroupés pour protéger les personnes.");
  });
  it("3 : des onboardings en cours", () => expect(avec({ onboarding: { statut: "ok", enCours: 1, avancementMoyen: 0 } })).toBe("Des arrivées sont en cours : l'avancement est dans la carte Onboarding."));
  it("4 : des offres ouvertes", () => expect(avec({ recrutement: { statut: "ok", offresOuvertes: 2 } })).toBe("Des offres sont ouvertes : regarde où en sont les candidatures."));
  it("5 : sinon « Tout est calme ce mois-ci : 73 personnes actives. »", () => expect(avec({})).toBe("Tout est calme ce mois-ci : 73 personnes actives."));
  it("l'ordre de priorité est respecté (retard avant regroupement, regroupement avant arrivées…)", () => {
    expect(avec({ entretiens: { statut: "ok", enRetard: 1 }, onboarding: { statut: "ok", enCours: 1 }, recrutement: { statut: "ok", offresOuvertes: 1 } })).toContain("entretiens dépassent");
    expect(avec({ onboarding: { statut: "ok", enCours: 1 }, recrutement: { statut: "ok", offresOuvertes: 1 } })).toContain("arrivées");
  });
  it("carte indisponible ou absente : sa condition est fausse ; sans effectifs, pas de bulle", () => {
    expect(avec({ entretiens: null, onboarding: { statut: "erreur" } })).toBe("Tout est calme ce mois-ci : 73 personnes actives.");
    expect(avec({ effectifs: null })).toBeNull();
  });
  it("la phrase ne cite ni nom, ni type d'absence, ni chiffre d'action de Mes tâches ; rendue en role=\"status\"", async () => {
    const h = renderToString(<BulleTbrh cartes={base} />);
    expect(h).toContain('role="status"');
    expect(texte(h)).not.toMatch(/demande|candidature.*nouveau|maladie/i);
  });
  it("avec le fichier remis, la répartition regroupe JUR et ACHAT : la bulle dit « Les petits groupes sont regroupés… »", async () => {
    const m = mondeTbrh();
    const c = m.ctx(1091);
    const cartes = { effectifs: await lireCarte(c, "effectifs"), repartition: await lireCarte(c, "repartition"), recrutement: null, entretiens: null, onboarding: null };
    expect(phraseJulesTableauRh(cartes as CartesLues)).toBe("Les petits groupes sont regroupés pour protéger les personnes.");
  });
});
