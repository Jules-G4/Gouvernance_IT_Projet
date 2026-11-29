// @vitest-environment node
/**
 * Rendu côté serveur du tableau de bord manager (ce que la personne lit) : TB-01 à TB-11 ; RG-GTA-114 à 129 ; CT-TB-12, 15, 17, 24, 34, 36.
 * Fichier fictif conforme, date de référence le 15/12/2026.
 */
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");

vi.mock("@/app/(app)/absences/actions", () => ({ actionDecider: vi.fn() }));
vi.mock("@/app/(app)/tableau-de-bord/actions", () => ({ actionBlocTableauDeBord: vi.fn() }));
vi.mock("@/app/(app)/collaborateurs/actions", () => ({ actionChangerVue: vi.fn() }));
vi.mock("@/app/(app)/export/actions", () => ({ actionExporter: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/" }));

import TableauDeBordManager from "@/components/tableau-de-bord/TableauDeBordManager";
import CarteFaireMaintenant from "@/components/accueil/CarteFaireMaintenant";
import { composerCarte, sourceDemandesManager } from "@/lib/accueil-faire-maintenant";
import { envoyerDemande, type ContexteAbs, type DemandeLigne } from "@/lib/absences/services";
import { tableauDeBord, type TableauDeBord, type TableauDeBordVide } from "@/lib/tableau-de-bord/services";
import { contexteAbs, fabriquerDepotAbs, type EtatAbs } from "./aides-absences";

const J = "2026-12-15";
const monde = (modifs = {}) => {
  const m = fabriquerDepotAbs(modifs);
  return { ...m, ctx: (id: number, date = J, vue?: ContexteAbs["vue"]) => contexteAbs(m.depot, id, date, vue) };
};
let n = 0;
function poser(etat: EtatAbs, id: number, debut: string, fin: string, partiel: Partial<DemandeLigne> = {}) {
  etat.demandes.push({
    id: `20000000-0000-4000-8000-${String(++n).padStart(12, "0")}`, idCollaborateur: id, type: "CP", debut, fin, debutApresMidi: false, finAMidi: false,
    statut: "validee", duree: null, dureeDecomptee: null, commentaire: null, indisponibilite: false, motifRefus: null, commentaireRefus: null,
    motifAnnulation: null, annulationOrigine: null, decidePar: 1002, decidePourCompteDe: null, decideLe: etat.maintenant, creeLe: etat.maintenant,
    envoyeeLe: etat.maintenant, valideursConnus: [], ...partiel,
  });
}
const saisie = (p = {}) => ({ type: "CP", debut: "2026-12-21", fin: "2026-12-23", debutApresMidi: false, finAMidi: false, commentaire: "", ...p });
const page = async (ctx: ContexteAbs, prenom: string, entree?: unknown) => {
  const r = (await tableauDeBord(ctx, entree)) as TableauDeBord | TableauDeBordVide;
  expect(r.statut).toBe("ok");
  // D-091 : la ligne « demandes en attente » (RG-GTA-118) est maintenant dans la carte « À faire maintenant », juste sous le bonjour
  const carte = <CarteFaireMaintenant carte={composerCarte([sourceDemandesManager(r)])} />;
  return renderToString(<TableauDeBordManager prenom={prenom} dateRef={ctx.dateRef} donnees={r} semaine={null} carte={carte} />);
};
/** Accueil copilote (D-094) : le même tableau, rendu en mode intégré (replié par l'accueil, sans bonjour ni carte ni agenda). */
const pageIntegree = async (ctx: ContexteAbs, entree?: unknown) => {
  const r = (await tableauDeBord(ctx, entree)) as TableauDeBord | TableauDeBordVide;
  expect(r.statut).toBe("ok");
  return renderToString(<TableauDeBordManager integre prenom="Adrien" dateRef={ctx.dateRef} donnees={r} semaine={null} />);
};
const bloc = (html: string, id: string) => {
  const i = html.indexOf(`id="${id}"`);
  const fin = html.indexOf("</section>", i);
  return html.slice(i, fin);
};

describe("TB-01 en mode intégré à l'accueil (D-094) : mêmes chiffres, le bonjour et la carte sont posés par l'accueil", () => {
  it("les chiffres sont ceux du tableau complet (demandes, solde insuffisant, effectif, jours, solde moyen) ; ni bonjour, ni carte, ni recherche, ni Jules", async () => {
    const { ctx, etat } = monde();
    etat.maintenant = "2026-12-14T10:00:00.000Z";
    await envoyerDemande(ctx(1004, "2026-12-14"), saisie(), "envoyer");
    etat.maintenant = "2026-12-15T10:00:00.000Z";
    await envoyerDemande(ctx(1009), saisie({ debut: "2027-01-04", fin: "2027-01-05" }), "envoyer");
    poser(etat, 1010, "2026-12-18", "2026-12-18", { type: "RTT" });
    const complet = await page(ctx(1002), "Adrien");
    const integre = await pageIntegree(ctx(1002));
    for (const t of ["Demandes à valider (2)", "Christophe FONTAINE", "13,4 j → après validation 10,4 j", "Solde insuffisant (1,7 j pour 2 j)",
      "Ton équipe : 3 personnes · dont 3 salariés pris en compte dans les soldes", "Jours d&#x27;absence en décembre", "Solde moyen de l&#x27;équipe", "CP 7,3 j · RTT 3,4 j", ">Exporter<"]) {
      expect(complet).toContain(t);
      expect(integre).toContain(t);
    }
    expect(integre).not.toContain("Salut");
    expect(integre).not.toContain("Bonjour");
    expect(integre).not.toContain("À faire maintenant");
    expect(integre).not.toContain("<h1");
    expect(integre).not.toContain("jules-"); // aucune image de Jules dans le tableau replié
    expect(integre).not.toContain('role="combobox"');
  });
  it("équipe vide (TB-11) : une simple carte, sans second grand Jules, sans bloc à zéro", async () => {
    const html = await pageIntegree(monde({ 1099: { dateFin: "2026-10-31" } }).ctx(1096));
    expect(html).toContain("Aucun collaborateur dans ton équipe pour le moment.");
    expect(html).not.toContain("<img");
    expect(html).not.toMatch(/Solde moyen|Exporter|Jours d&#x27;absence/);
  });
});

describe("TB-01 : tableau de bord de 1002 le 15/12/2026", () => {
  it("lit l'alerte, les cartes avec le décompte, les absents, les jours d'absence, le solde moyen et l'effectif", async () => {
    const { ctx, etat } = monde();
    etat.maintenant = "2026-12-14T10:00:00.000Z";
    await envoyerDemande(ctx(1004, "2026-12-14"), saisie(), "envoyer");
    etat.maintenant = "2026-12-15T10:00:00.000Z";
    await envoyerDemande(ctx(1009), saisie({ debut: "2027-01-04", fin: "2027-01-05" }), "envoyer");
    poser(etat, 1010, "2026-12-18", "2026-12-18", { type: "RTT" });
    const html = await page(ctx(1002), "Adrien");
    expect(html).toContain("Salut Adrien !");
    expect(html).toContain("J&#x27;ai préparé ta journée : 2 demandes d&#x27;absence à valider.");
    expect(html).toContain("2 demandes d&#x27;absence attendent ta décision. La plus ancienne a été envoyée le 14/12/2026.");
    expect(html).toContain("Demandes à valider (2)");
    expect(html).toContain("Christophe FONTAINE");
    expect(html).toContain("13,4 j → après validation 10,4 j");
    expect(html).toContain("Valider");
    expect(html).toContain("Refuser");
    expect(html).toContain("Solde insuffisant (1,7 j pour 2 j)");
    expect(html).toContain("Ton équipe : 3 personnes · dont 3 salariés pris en compte dans les soldes");
    // D-078 : « Absents de la semaine » est remplacé par le widget Agenda de l'accueil (testé dans agenda-widget.test.ts)
    expect(html).not.toContain("Qui est absent cette semaine ?");
    expect(html).toContain("Jours d&#x27;absence en décembre");
    expect(html).toContain("Absences validées, jours à venir compris.");
    expect(html).toContain("Solde moyen de l&#x27;équipe");
    expect(html).toContain("CP 7,3 j · RTT 3,4 j");
    expect(html).toContain("(3 salariés ; freelances et stagiaires non comptés)");
    expect(html).toContain(">Exporter<");
    // 1002 n'a aucun sélecteur de périmètre (RG-GTA-115 point 5)
    expect(html).not.toContain("Toute ma ligne hiérarchique");
    // l'effectif ne le compte pas lui-même ; les inactifs n'y sont pas
    expect(html).not.toMatch(/Adrien FRANCOIS|Pierre ?MARTIN/);
  });
  it("RG-GTA-123 : RTT et Maladie n'apparaissent dans aucun bloc de la semaine ni des jours ; « Absent(e) » pour tous (CT-TB-12, 15)", async () => {
    const { ctx, etat } = monde();
    poser(etat, 1010, "2026-12-18", "2026-12-18", { type: "RTT" });
    poser(etat, 1004, "2026-12-14", "2026-12-15", { type: "Maladie" });
    const html = await page(ctx(1002, "2026-12-14"), "Adrien");
    expect(html).not.toMatch(/Maladie|arrêt|santé/i);
    expect(html).toContain("2 j"); // 1004 : 2 j
  });
  it("RG-GTA-124 : sans absence, « Personne n'est absent(e) cette semaine. » ; sans demande, « Rien à valider aujourd'hui, profite ! » et aucune zone d'alertes ; la carte « À faire maintenant » dit « Tout est à jour. »", async () => {
    const html = await page(monde().ctx(1002), "Adrien");
    expect(html).toContain("Rien à valider aujourd&#x27;hui, profite !");
    expect(html).toContain("Aucune demande à valider pour le moment.");
    expect(html).not.toContain("titre-alertes"); // D-091 : l'ancienne zone « À faire » (maintenant « Alertes ») n'existe pas sans alerte
    expect(html).toContain("Tout est à jour.");
    expect(html).toContain("0 j");
  });
  it("RG-GTA-118 : solde négatif nominatif (une ligne neutre, sans rouge) mais jamais dans le bonjour ; CP moyen 4,4 j", async () => {
    const { ctx, etat } = monde();
    etat.soldes.set(1010, { cp: -2, rtt: 2 });
    const html = await page(ctx(1002), "Adrien");
    expect(html).toContain("Solde négatif : Jean ROUSSEL, CP −2,0 j");
    expect(html).toContain("CP 4,4 j");
    expect(html.slice(0, html.indexOf("titre-alertes"))).not.toContain("ROUSSEL");
  });
  it("RG-GTA-122 : équipe sans salarié, « non applicable », jamais « 0,0 j »", async () => {
    const html = await page(monde({ 1028: { dateFin: "2026-11-30" } }).ctx(1021), "Emmanuel");
    expect(html).toContain("Solde moyen : non applicable.");
    expect(html).not.toContain("0,0 j");
    expect(html).toContain("dont 0 salarié pris en compte");
  });
  it("un seul grand Jules par écran, aucun salaire ni donnée personnelle (charte §5.2, RG-GTA-123)", async () => {
    const html = await page(monde().ctx(1002), "Adrien");
    expect(html.match(/mascotte/g)).toHaveLength(1);
    expect(html).not.toMatch(/salaire|naissance|@entreprise/i);
  });
});

describe("TB-05 et TB-08 : 1094, périmètre unique « Mon équipe » (RG-GTA-142, D-130)", () => {
  it("aucun sélecteur de périmètre ; effectif de 27, 25 lignes sur 27 ; l'ancien lien « ligne » affiche la même équipe", async () => {
    const { ctx } = monde();
    const eq = await page(ctx(1094), "François");
    expect(eq).not.toContain("Afficher les chiffres de :");
    expect(eq).not.toContain("Toute ma ligne hiérarchique");
    expect(eq).toContain("Mon équipe");
    expect(eq).toContain("Ton équipe : 27 personnes · dont 25 salariés pris en compte dans les soldes");
    expect(eq).toContain("CP 9,9 j · RTT 3,2 j");
    expect(eq).toContain("Affichage de 25 personnes sur 27");
    expect(eq).toContain("Afficher 25 de plus");
    const ancienLien = await page(ctx(1094), "François", { perimetre: "ligne" });
    expect(ancienLien).toContain("Ton équipe : 27 personnes · dont 25 salariés pris en compte dans les soldes");
    expect(ancienLien).not.toMatch(/ligne hiérarchique/);
  });
});

describe("TB-11 : équipe vide", () => {
  it("1096 quand 1099 devient inactif : message seul, aucun bloc, aucune moyenne, aucun export", async () => {
    const html = await page(monde({ 1099: { dateFin: "2026-10-31" } }).ctx(1096), "Maxime");
    expect(html).toContain("Aucun collaborateur dans ton équipe pour le moment.");
    expect(html).not.toContain("Poser un congé"); // D-077 : on pose en vue collaborateur
    expect(html).not.toContain("Passer en Vue collaborateur"); // D-083 : le sélecteur de vue suffit
    expect(html).not.toMatch(/Solde moyen|Exporter|Jours d&#x27;absence|Qui est absent/);
    expect(html.match(/mascotte/g)).toHaveLength(1);
  });
});

describe("D-138 : accueil manager conforme au CDC §5.4", () => {
  it("le tableau intégré à l'accueil affiche le bloc « Qui est absent cette semaine ? » fourni par l'accueil, entre l'effectif et les jours d'absence", async () => {
    const { ctx } = monde();
    const r = (await tableauDeBord(ctx(1002), {})) as TableauDeBord;
    const html = rendre(<TableauDeBordManager integre prenom="Adrien" dateRef="2026-12-15" donnees={r} semaine={null} agenda={<h2>Qui est absent cette semaine ?</h2>} />);
    const iEffectif = html.indexOf("Ton équipe :");
    const iAbsents = html.indexOf("Qui est absent cette semaine ?");
    const iJours = html.indexOf("Jours d");
    expect(iEffectif).toBeGreaterThanOrEqual(0);
    expect(iAbsents).toBeGreaterThan(iEffectif);
    expect(iJours).toBeGreaterThan(iAbsents);
  });
});
