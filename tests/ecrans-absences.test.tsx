// @vitest-environment node
/**
 * Rendu côté serveur des écrans d'absences (ce que la personne lit) : A-03, A-07, A-10, A-13, A-14 ; RG-GTA-61, 85, 86 ; PA-05.
 */
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");

vi.mock("@/app/(app)/absences/actions", () => ({
  actionAnnuler: vi.fn(), actionSupprimerBrouillon: vi.fn(), actionDecider: vi.fn(), actionEnvoyer: vi.fn(),
  actionAnnulerParRh: vi.fn(), actionCreerDelegation: vi.fn(), actionRevoquerDelegation: vi.fn(),
}));
vi.mock("@/app/(app)/collaborateurs/actions", () => ({ actionReveler: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/" }));

import AValiderClient from "@/app/(app)/absences/a-valider/AValiderClient";
import MesAbsencesClient from "@/app/(app)/absences/MesAbsencesClient";
import FormulairePose from "@/app/(app)/absences/nouvelle/FormulairePose";
import DelegationClient from "@/app/(app)/absences/delegation/DelegationClient";
import FicheClient from "@/app/(app)/collaborateurs/[id]/FicheClient";
import { lireFiche } from "@/lib/collaborateurs/services";
import { absencesDeLaFiche, creerDelegation, decider, demandesAValider, ecranDelegation, envoyerDemande, mesAbsences, preparerPose } from "@/lib/absences/services";
import { baseDepuisCsv, contexteDe } from "./aides-collaborateurs";
import { contexteAbs, fabriquerDepotAbs, avecArret, envoyerSoldeRetabli } from "./aides-absences";

const ok = <T extends { statut: string }>(r: T) => { expect(r.statut).toBe("ok"); return r as Extract<T, { statut: "ok" }>; };
const saisie = (p = {}) => avecArret({ type: "CP", debut: "2026-12-21", fin: "2026-12-23", debutApresMidi: false, finAMidi: false, commentaire: "", ...p });

describe("Écrans des absences", () => {
  it("A-03 : 1004 lit ses soldes, sa demande En attente « chez Adrien FRANCOIS » et « Après validation : CP 10,4 j »", async () => {
    const m = fabriquerDepotAbs();
    ok(await envoyerDemande(contexteAbs(m.depot, 1004, "2026-12-15"), saisie(), "envoyer"));
    const d = ok(await mesAbsences(contexteAbs(m.depot, 1004, "2026-12-15")));
    const html = renderToString(<MesAbsencesClient donnees={d} brouillonEnregistre={false} />);
    expect(html).toContain("13,4"); // RG-GTA-198 : solde dans un rond, « jours » dessous
    expect(html).toContain("2,0");
    expect(html).toContain("En attente");
    expect(html).toContain("chez Adrien FRANCOIS");
    expect(html).toContain("Après validation : CP 10,4 j");
    expect(html).toContain("Annuler ma demande");
    // D-099 : plus de liens d'ancrage ; les sections gardent leur identifiant
    for (const ancre of ["solde", "a-venir", "brouillons"]) {
      expect(html).not.toContain(`<a href="#${ancre}"`);
      expect(html).toContain(`id="${ancre}"`);
    }
    expect(html).toContain('id="historique"'); // RG-GTA-188 (D-436) : historique 12 mois remis, section repliée
  });
  it("A-07 : 1002 voit le décompte sur la carte (3 jours, 13,4 j → 10,4 j) avec Valider et Refuser", async () => {
    const m = fabriquerDepotAbs();
    ok(await envoyerDemande(contexteAbs(m.depot, 1004, "2026-12-15"), saisie(), "envoyer"));
    const r = ok(await demandesAValider(contexteAbs(m.depot, 1002, "2026-12-15")));
    const html = renderToString(<AValiderClient cartes={r.cartes} remplacements={r.remplacements} repli={r.repli} rh={false} />);
    expect(html).toContain("Christophe FONTAINE");
    expect(html).toContain("3 jours ouvrés");
    expect(html).toContain("13,4 j → après validation 10,4 j");
    expect(html).toContain(">Valider<");
    expect(html).toContain(">Refuser<");
  });
  it("A-07 : 1009 (CP 1,7) : alerte de solde insuffisant visible par le valideur", async () => {
    const m = fabriquerDepotAbs();
    ok(await envoyerSoldeRetabli(m.etat, 1009, () => envoyerDemande(contexteAbs(m.depot, 1009, "2026-12-15"), saisie({ debut: "2027-01-04", fin: "2027-01-05" }), "envoyer")));
    const r = ok(await demandesAValider(contexteAbs(m.depot, 1002, "2026-12-15")));
    const html = renderToString(<AValiderClient cartes={r.cartes} remplacements={[]} repli={[]} rh={false} />);
    expect(html).toContain("Solde insuffisant (1,7 j pour 2 j)");
  });
  it("A-12 : la carte Maladie du RH propose « Prendre en compte » SANS « Refuser » et sans commentaire", async () => {
    const m = fabriquerDepotAbs();
    ok(await envoyerDemande(contexteAbs(m.depot, 1004, "2026-12-09"), saisie({ type: "Maladie", debut: "2026-12-07", fin: "2026-12-08", commentaire: "secret" }), "envoyer"));
    const r = ok(await demandesAValider(contexteAbs(m.depot, 1091, "2026-12-09")));
    const html = renderToString(<AValiderClient cartes={r.cartes} remplacements={[]} repli={[]} rh />);
    expect(html).toContain("Prendre en compte");
    expect(html).toContain("Un arrêt maladie ne se refuse pas");
    expect(html).not.toContain(">Refuser<");
    expect(html).not.toContain("secret");
    expect(html).not.toMatch(/jules\/jules-/); // aucun Jules sur une page qui contient une Maladie
  });
  it("A-10, D-151 : la fiche de 1004 vue par 1002 affiche le type (Maladie et CP), jamais la pièce jointe", async () => {
    const m = fabriquerDepotAbs();
    const mal = ok(await envoyerDemande(contexteAbs(m.depot, 1004, "2026-12-09"), saisie({ type: "Maladie", debut: "2026-12-07", fin: "2026-12-08" }), "envoyer"));
    ok(await decider(contexteAbs(m.depot, 1091, "2026-12-09"), { id: mal.id, action: "valider" }));
    const cp = ok(await envoyerDemande(contexteAbs(m.depot, 1004, "2026-12-09"), saisie(), "envoyer"));
    ok(await decider(contexteAbs(m.depot, 1002, "2026-12-09"), { id: cp.id, action: "valider" }));
    const base = baseDepuisCsv();
    const f = await lireFiche(contexteDe(base, 1002).ctx, "1004");
    if (f.statut !== "ok") throw new Error("refusé");
    const bloc = await absencesDeLaFiche(contexteAbs(m.depot, 1002, "2026-12-16"), 1004, f.fiche.soldes);
    const html = renderToString(<FicheClient fiche={f.fiche} soi={false} absences={bloc} />);
    // D-151 : le manager voit le type de chaque absence, jamais la pièce jointe ni un motif
    expect(html).toContain("Maladie");
    expect(html).toContain("Congés payés");
    expect(html).not.toMatch(/Absent\(e\)|pi[èe]ce jointe|justificatif/);
    expect(html).not.toContain("Annuler l&#x27;absence");
  });
  it("A-14 : la fiche vue par 1091 montre le type, le statut et « Annuler l'absence » + « Journal »", async () => {
    const m = fabriquerDepotAbs();
    const cp = ok(await envoyerDemande(contexteAbs(m.depot, 1004, "2026-12-09"), saisie(), "envoyer"));
    ok(await decider(contexteAbs(m.depot, 1002, "2026-12-09"), { id: cp.id, action: "valider" }));
    const f = await lireFiche(contexteDe(baseDepuisCsv(), 1091).ctx, "1004");
    if (f.statut !== "ok") throw new Error("refusé");
    const bloc = await absencesDeLaFiche(contexteAbs(m.depot, 1091, "2026-12-16"), 1004, f.fiche.soldes);
    const html = renderToString(<FicheClient fiche={f.fiche} soi={false} absences={bloc} />);
    expect(html).toContain("Congés payés");
    expect(html).toContain("Validée");
    expect(html).toContain("Annuler l&#x27;absence");
    expect(html).toContain("Journal");
  });
  it("A-02 : le formulaire n'a aucun champ caché ; freelance : « Autre » seul et bouton « Déclarer mon indisponibilité »", async () => {
    const m = fabriquerDepotAbs();
    const d = ok(await preparerPose(contexteAbs(m.depot, 1062, "2026-12-01")));
    const html = renderToString(<FormulairePose donnees={d} />);
    expect(html).not.toMatch(/type="hidden"/);
    expect(html).toContain("uniquement des absences de type « Autre »");
    expect(html).toContain("Non applicable (freelance)");
    expect(html).not.toContain("Congés payés");
  });
  it("A-02 : un salarié voit « Congés payés » pré-choisi, ses soldes et « Envoyer à Adrien » une fois les dates choisies", async () => {
    const m = fabriquerDepotAbs();
    const d = ok(await preparerPose(contexteAbs(m.depot, 1004, "2026-12-15")));
    const html = renderToString(<FormulairePose donnees={d} />);
    expect(html).toContain("13,4 j");
    expect(html).toContain("aria-pressed=\"true\"");
    expect(html).toContain("Envoyer à Adrien FRANCOIS");
    expect(html).toContain("Choisis ton premier jour, puis ton dernier jour");
  });
  it("D-099 : Jules explique le calcul en 3 lignes dans sa bulle (avatar), détail replié « Voir le détail »", async () => {
    const m = fabriquerDepotAbs();
    const d = ok(await preparerPose(contexteAbs(m.depot, 1004, "2026-12-15")));
    const html = renderToString(<FormulairePose donnees={d} datesInitiales={{ debut: "2026-12-21", fin: "2026-12-23" }} />).replaceAll("<!-- -->", "").replaceAll("&#x27;", "'");
    expect(html).toContain("data-bulle-jules");
    expect(html).toContain("<img"); // avatar de Jules
    expect(html).toContain("Du 21/12/2026 au 23/12/2026, ça fait <strong>3 jours ouvrés</strong>.");
    expect(html).toContain("Il en reste 10,4 j après ta demande.");
    expect(html).toMatch(/<details[^>]*>\s*<summary>Voir le détail<\/summary>/);
    expect(html).not.toMatch(/<details[^>]*\bopen/);
    expect(html).not.toContain("J'ai fait le calcul");
  });
  it("A-13 : écran de délégation de 1091 : candidats 1014, 1093, 1095, jamais 1015 ni un manager", async () => {
    const m = fabriquerDepotAbs();
    const d = ok(await ecranDelegation(contexteAbs(m.depot, 1091, "2026-12-15")));
    const html = renderToString(<DelegationClient d={d} />);
    expect(html).toContain("RH, COMPTA, JUR, LOG");
    expect(html).toContain("(1093)");
    expect(html).not.toContain("(1015)");
    expect(html).not.toContain("(1002)");
    ok(await creerDelegation(contexteAbs(m.depot, 1091, "2026-12-15"), { delegataire: 1093, debut: "2026-12-21", fin: "2027-01-03" }));
    const d2 = ok(await ecranDelegation(contexteAbs(m.depot, 1091, "2026-12-15")));
    const html2 = renderToString(<DelegationClient d={d2} />);
    expect(html2).toContain("Révoquer");
    expect(html2).toContain("À venir");
  });
});
