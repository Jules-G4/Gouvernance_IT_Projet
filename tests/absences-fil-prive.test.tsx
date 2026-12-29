// @vitest-environment node
/** RG-GTA-218 : fil privé « Fil de mes demandes » sur « Mes absences » : décisions datées, de la plus récente à la plus ancienne, mes demandes seulement. */
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");

vi.mock("@/app/(app)/absences/actions", () => ({ actionAnnuler: vi.fn(), actionSupprimerBrouillon: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/" }));

import MesAbsencesClient from "@/app/(app)/absences/MesAbsencesClient";
import type { LigneMesAbsences, MesAbsences } from "@/lib/absences/services";

const l = (id: string, debut: string, statut: LigneMesAbsences["statut"], decideLe: string | null, decideur: string | null): LigneMesAbsences => ({
  id, type: "CP", debut, fin: debut, debutApresMidi: false, finAMidi: false, duree: 1, statut, indisponibilite: false, chez: null, decideur, envoyeeLe: statut === "en_attente" ? "2026-12-28T10:00:00Z" : null, decideLe,
  motifRefus: null, motifAnnulation: null, annulationOrigine: null, peutAnnuler: false, dejaCommencee: false, apresValidation: null,
});
const donnees = (aVenir: LigneMesAbsences[], historique: LigneMesAbsences[]): MesAbsences => ({ statut: "ok", contrat: "CDI", soldes: { cp: 10, rtt: 2 }, aVenir, brouillons: [], historique });
const page = (d: MesAbsences) => renderToString(<MesAbsencesClient donnees={d} brouillonEnregistre={false} aujourdhui="2026-12-29" />);

describe("RG-GTA-218 : fil privé de mes demandes", () => {
  it("liste les décisions de la plus récente à la plus ancienne, avec la date et la personne", () => {
    const h = page(donnees(
      [l("a", "2027-01-20", "validee", "2026-12-20T09:00:00Z", "Adrien FRANCOIS")],
      [l("b", "2026-11-02", "refusee", "2026-11-01T09:00:00Z", "Adrien FRANCOIS")],
    ));
    const fil = h.slice(h.indexOf('id="fil"'));
    expect(fil).toContain("Fil de mes demandes");
    expect(fil.indexOf("Validée par Adrien FRANCOIS")).toBeGreaterThan(-1);
    expect(fil.indexOf("Validée par")).toBeLessThan(fil.indexOf("Refusée par"));
  });
  it("RG-GTA-228 : une demande en attente apparaît au fil avec « Demande envoyée le… », plus de « Aucune décision »", () => {
    const h = page(donnees([l("a", "2027-01-20", "en_attente", null, null)], []));
    const fil = h.slice(h.indexOf('id="fil"'));
    expect(fil).toContain("Demande envoyée le");
    expect(h).not.toContain("Aucune décision");
  });
});
