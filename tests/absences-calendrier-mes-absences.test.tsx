// @vitest-environment node
/**
 * Retour d'Elsa (D-099) : calendrier devant les brouillons et l'historique sur « Mes absences ».
 * Mes propres absences seulement, sans type ; jours fériés et week-ends ; brouillons et historique repliés ; dates préremplies sans règle nouvelle.
 */
import { readFileSync } from "node:fs";
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");

vi.mock("@/app/(app)/absences/actions", () => ({ actionAnnuler: vi.fn(), actionSupprimerBrouillon: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/" }));

import MesAbsencesClient from "@/app/(app)/absences/MesAbsencesClient";
import { datesPrereremplies } from "@/lib/absences/prefill";
import type { LigneMesAbsences, MesAbsences } from "@/lib/absences/services";

const l = (id: string, type: LigneMesAbsences["type"], debut: string, fin: string, statut: LigneMesAbsences["statut"]): LigneMesAbsences => ({
  id, type, debut, fin, debutApresMidi: false, finAMidi: false, duree: 2, statut, indisponibilite: false, chez: "Adrien FRANCOIS", decideur: null, envoyeeLe: null, decideLe: null,
  motifRefus: null, motifAnnulation: null, annulationOrigine: null, peutAnnuler: true, dejaCommencee: false, apresValidation: null,
});
const donnees = (extra: Partial<MesAbsences> = {}): MesAbsences => ({
  statut: "ok", contrat: "CDI", soldes: { cp: 13.4, rtt: 4 },
  aVenir: [l("a", "Maladie", "2026-12-21", "2026-12-22", "validee"), l("b", "CP", "2026-12-28", "2026-12-29", "en_attente")],
  brouillons: [l("c", "RTT", "2027-01-12", "2027-01-12", "brouillon")], historique: [l("d", "CP", "2026-11-02", "2026-11-03", "refusee")], ...extra,
});
const page = (p: Partial<React.ComponentProps<typeof MesAbsencesClient>> = {}) =>
  renderToString(<MesAbsencesClient donnees={donnees()} brouillonEnregistre={false} aujourdhui="2026-12-15" {...p} />);

describe("Calendrier de « Mes absences »", () => {
  it("est placé juste après le bloc des soldes, avant la section « Brouillons » ; l'historique 12 mois (CDC §5.3) revient en section repliée sous les brouillons (RG-GTA-188, D-436)", () => {
    const h = page();
    const i = h.indexOf('id="calendrier"');
    // RG-GTA-196 : « Mes soldes » est rangé dans la colonne de droite du calendrier (même section), avant les brouillons
    // RG-GTA-197 : « Mes soldes » et « Faire une demande d'absence » sont dans le panneau « Absences et congés », avant le calendrier
    expect(h.indexOf("Mes soldes")).toBeLessThan(i);
    expect(h.indexOf("Mes soldes")).toBeGreaterThan(h.indexOf("Absences et congés"));
    // RG-GTA-198 : le bouton est en haut à droite du panneau, à côté du titre
    expect(h.indexOf("Faire une demande d&#x27;absence")).toBeGreaterThan(h.indexOf("Absences et congés"));
    expect(h.indexOf("Faire une demande d&#x27;absence")).toBeLessThan(i);
    expect(h.indexOf('id="historique"')).toBeGreaterThan(h.indexOf('id="brouillons"'));
    expect(h).toContain("Historique (12 derniers mois)");
  });
  it("RG-GTA-188 : un seul bloc de soldes, « Comprendre son solde » ouvre la date et les demandes ; les phrases retirées n'apparaissent plus", () => {
    const h = page();
    expect((h.match(/id="titre-soldes"/g) ?? []).length).toBe(1);
    expect(h).toContain("Comprendre son solde"); // RG-GTA-198 : libellé de la maquette de Marie-Lou
    expect(h).not.toContain('id="solde-date"');
    for (const phrase of ["Soldes en jours ouvrés. Ils bougent", "Saisis jour, mois et année", "Droits acquis après aujourd"]) expect(h).not.toContain(phrase);
  });
  it("montre mes absences validées, en attente et brouillons avec un mot sous le numéro, et la légende", () => {
    const h = page();
    const cal = h.slice(h.indexOf('id="calendrier"'), h.indexOf('id="a-venir"'));
    expect(cal).toMatch(/lundi 21 décembre 2026[^"]*absence validée/i);
    expect(cal).toMatch(/lundi 28 décembre 2026[^"]*en attente/i);
    expect(cal).not.toContain("Absences posées");
    expect(cal).toContain("Afficher la légende"); // RG-GTA-198 : légende repliée (maquette de Marie-Lou du 16/12, remplace RG-GTA-197)
    // RG-GTA-196 : la légende « Aujourd'hui / Période choisie / Férié / Indisponible » et sa phrase sont supprimées
    for (const mot of ["Période choisie", "Légende :", "Indisponible"]) expect(cal).not.toContain(mot);
    expect(cal).toContain(">validée<");
    expect(cal).toContain(">attente<");
  });
  it("RG-GTA-198 : « Aller à une date », « Aujourd'hui », cartes « À venir » et « Nouvelle demande » ; code CP/RTT seulement, jamais Maladie", () => {
    const h = page({ donnees: donnees({ aVenir: [l("a", "Maladie", "2026-12-21", "2026-12-22", "validee"), l("b", "CP", "2026-12-28", "2026-12-29", "en_attente")] }) });
    expect(h).toContain("Aller à une date");
    expect(h).toContain("Aujourd&#x27;hui");
    expect(h).toContain("Nouvelle demande");
    const cal = h.slice(h.indexOf('id="calendrier"'), h.indexOf('id="a-venir"'));
    expect(cal).toMatch(/>CP<\/span>/);
    expect(cal).not.toMatch(/>Maladie</);
  });
  it("ne montre aucun type d'absence (Maladie, CP, RTT) dans le calendrier, et une absence refusée ne bloque aucun jour", () => {
    const h = page();
    const cal = h.slice(h.indexOf('id="calendrier"'), h.indexOf('id="solde"'));
    expect(cal).not.toMatch(/Maladie|Congés payés|RTT/);
    expect(cal).not.toMatch(/lundi 2 novembre 2026[^"]*(validée|attente|brouillon)/i);
  });
  it("jours fériés signalés ; le libellé « non compté » des week-ends est retiré (retour de recette GTA 01/12/2026)", () => {
    const cal = page();
    expect(cal).toContain(">férié<");
    expect(cal).not.toContain(">non compté<");
  });
  it("sans date du jour fournie par le serveur, pas de calendrier ; en vue sans droit de poser, pas d'invitation à poser un congé", () => {
    expect(page({ aujourdhui: undefined })).not.toContain('id="calendrier"');
    expect(page()).not.toContain("Touche un jour libre"); // RG-GTA-191 : consigne retirée
    expect(page()).not.toContain("Tu ne vois ici que tes propres absences");
  });
  it("Les brouillons sont repliés par défaut, le nombre reste visible dans l'en-tête", () => {
    const h = page();
    expect(h).toMatch(/Brouillons \(visibles par toi seul\) <span[^>]*>\(1\)<\/span>/);
    expect(h).toMatch(/id="brouillons"[\s\S]*aria-expanded="false"/);
    expect(h).toMatch(/<div id="[^"]*" hidden/);
  });
  it("le composant ne lit rien : ni service, ni action serveur, ni paramètre d'adresse (jamais de données de l'équipe)", () => {
    const src = readFileSync("src/components/absences/CalendrierMesAbsences.tsx", "utf8");
    expect(src).not.toMatch(/from "@\/lib\/absences\/services"|actions|searchParams|useSearchParams|fetch\(/);
  });
});

describe("Dates préremplies de « Faire une demande d'absence » (aucune règle nouvelle)", () => {
  it("une date ou une plage valide est reprise ; un jour seul donne fin = début", () => {
    expect(datesPrereremplies("2026-12-22", "2026-12-30")).toEqual({ debut: "2026-12-22", fin: "2026-12-30" });
    expect(datesPrereremplies("2026-12-22", undefined)).toEqual({ debut: "2026-12-22", fin: "2026-12-22" });
  });
  it.each([
    ["2026-13-01", "2026-13-02"], ["abc", undefined], [undefined, "2026-12-01"], ["2025-12-31", undefined], ["2028-01-01", undefined], ["2026-02-30", undefined], ["2026-12-30", "2026-12-22"],
  ])("valeur invalide %s / %s : rien n'est prérempli", (d, f) => {
    expect(datesPrereremplies(d, f)).toBeNull();
  });
});

describe("Sections repliées vraiment masquées", () => {
  it("la feuille de style fait gagner l'attribut hidden sur display: flex", () => {
    expect(readFileSync("src/components/absences/absences.module.css", "utf8")).toMatch(/\.pile\[hidden\] \{ display: none; \}/);
  });
});
