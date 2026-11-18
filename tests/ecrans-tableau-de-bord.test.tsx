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
  return renderToString(<TableauDeBordManager prenom={prenom} dateRef={ctx.dateRef} donnees={r} semaine={null} />);
};
const bloc = (html: string, id: string) => {
  const i = html.indexOf(`id="${id}"`);
  const fin = html.indexOf("</section>", i);
  return html.slice(i, fin);
};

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
    expect(html).toContain("Qui est absent cette semaine ?");
    expect(html).toContain("Du 14 au 20 décembre 2026 (cette semaine)");
    expect(html).toContain("Jean ROUSSEL");
    expect(html).toContain("Absent(e)");
    expect(html).toContain("Jours d&#x27;absence en décembre");
    expect(html).toContain("Absences validées, jours à venir compris.");
    expect(html).toContain("Solde moyen de l&#x27;équipe");
    expect(html).toContain("CP 7,3 j · RTT 3,4 j");
    expect(html).toContain("(3 salariés ; freelances et stagiaires non comptés)");
    expect(html).toContain("Exporter en Excel");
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
    const absents = bloc(html, "titre-absents");
    expect(absents).toContain("14/12 au 15/12");
    expect(absents).toContain("18/12");
    expect(absents.match(/Absent\(e\)/g)).toHaveLength(2);
    expect(html).not.toMatch(/Maladie|arrêt|santé/i);
    expect(absents).not.toMatch(/RTT/);
    expect(html).toContain("2 j"); // 1004 : 2 j
  });
  it("RG-GTA-124 : sans absence, « Personne n'est absent(e) cette semaine. » ; sans demande, « Rien à valider aujourd'hui, profite ! » et aucune zone « À faire »", async () => {
    const html = await page(monde().ctx(1002), "Adrien");
    expect(html).toContain("Personne n&#x27;est absent(e) cette semaine.");
    expect(html).toContain("Rien à valider aujourd&#x27;hui, profite !");
    expect(html).toContain("Aucune demande à valider pour le moment.");
    expect(html).not.toContain("À faire");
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
  it("RG-GTA-120 point 5 : le 13/01/2027, à la plus ancienne semaine, « Semaine précédente » est inactive avec son explication", async () => {
    const html = await page(monde().ctx(1002, "2027-01-13"), "Adrien", { semaine: "2026-01-12" });
    expect(html).toContain("Tu ne peux pas remonter avant le 13/01/2026.");
    expect(html).toMatch(/<button[^>]*disabled[^>]*>‹ Semaine précédente/);
    expect(html).toContain("Revenir à cette semaine");
    expect(html).toContain("Personne n&#x27;est absent(e) du 12 au 18 janvier 2026.");
  });
  it("un seul grand Jules par écran, aucun salaire ni donnée personnelle (charte §5.2, RG-GTA-123)", async () => {
    const html = await page(monde().ctx(1002), "Adrien");
    expect(html.match(/mascotte/g)).toHaveLength(1);
    expect(html).not.toMatch(/salaire|naissance|@entreprise/i);
  });
  it("CT-TB-34 : un nom piégé reste du texte (jamais de balise interprétée)", async () => {
    const { ctx, etat } = monde();
    etat.demandes.length = 0;
    poser(etat, 1004, "2026-12-16", "2026-12-16");
    const r = (await tableauDeBord(ctx(1002))) as TableauDeBord;
    r.absents!.lignes[0].nom = "<img src=x onerror=alert(1)>";
    const html = renderToString(<TableauDeBordManager prenom="Adrien" dateRef={J} donnees={r} semaine={null} />);
    expect(html).not.toContain("<img src=x");
    expect(html).toContain("&lt;img src=x onerror=alert(1)&gt;");
  });
});

describe("TB-05 et TB-08 : 1094 (ligne plus large que l'équipe)", () => {
  it("« Mes équipes » par défaut : sélecteur, effectif de 27, 25 lignes sur 27 ; « Toute ma ligne » : 67 personnes, pagination", async () => {
    const { ctx } = monde();
    const eq = await page(ctx(1094), "François");
    expect(eq).toContain("Afficher les chiffres de :");
    expect(eq).toContain("Mes équipes");
    expect(eq).toContain("Ce choix ne change pas « Demandes à valider »");
    expect(eq).toContain("Ton équipe : 27 personnes · dont 25 salariés pris en compte dans les soldes");
    expect(eq).toContain("CP 9,9 j · RTT 3,2 j");
    const ligne = await page(ctx(1094), "François", { perimetre: "ligne" });
    expect(ligne).toContain("Ta ligne hiérarchique : 67 personnes · dont 61 salariés pris en compte dans les soldes");
    expect(ligne).toContain("Affichage de 25 personnes sur 67");
    expect(ligne).toContain("Afficher 25 de plus");
    expect(ligne).toContain("Tu vois maintenant : toute ta ligne hiérarchique (67 personnes).");
  });
});

describe("TB-11 : équipe vide", () => {
  it("1096 quand 1099 devient inactif : message seul, aucun bloc, aucune moyenne, aucun export", async () => {
    const html = await page(monde({ 1099: { dateFin: "2026-10-31" } }).ctx(1096), "Maxime");
    expect(html).toContain("Aucun collaborateur dans ton équipe pour le moment.");
    expect(html).toContain("Poser un congé");
    expect(html).toContain("Passer en Vue collaborateur");
    expect(html).not.toMatch(/Solde moyen|Exporter|Jours d&#x27;absence|Qui est absent/);
    expect(html.match(/mascotte/g)).toHaveLength(1);
  });
});
