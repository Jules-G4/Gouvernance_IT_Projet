// @vitest-environment node
/**
 * Refonte graphique (D-099, critère R8) : la fiche ne change aucun droit. Les soldes en deux chiffres clés n'apparaissent
 * que pour qui voyait déjà la ligne « Soldes » dans la carte Absences (même donnée, même condition) ; le salaire et la
 * date de naissance restent masqués et le bouton « œil » n'existe que pour qui peut les révéler (RG-GTA-48).
 */
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");

vi.mock("@/app/(app)/absences/actions", () => ({ actionAnnulerParRh: vi.fn() }));
vi.mock("@/app/(app)/collaborateurs/actions", () => ({ actionReveler: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/" }));

import FicheClient from "@/app/(app)/collaborateurs/[id]/FicheClient";
import { lireFiche } from "@/lib/collaborateurs/services";
import { absencesDeLaFiche } from "@/lib/absences/services";
import { baseDepuisCsv, contexteDe } from "./aides-collaborateurs";
import { contexteAbs, fabriquerDepotAbs } from "./aides-absences";

const base = baseDepuisCsv();
async function rendreFiche(qui: number, cible: string) {
  const f = await lireFiche(contexteDe(base, qui).ctx, cible);
  if (f.statut !== "ok") throw new Error("refusé");
  const m = fabriquerDepotAbs();
  const bloc = await absencesDeLaFiche(contexteAbs(m.depot, qui, "2026-12-16"), Number(cible), f.fiche.soldes);
  return renderToString(<FicheClient fiche={f.fiche} soi={qui === Number(cible)} absences={bloc} />);
}

describe("Refonte graphique : fiche, rôle × vue", () => {
  // RG-GTA-44 : même périmètre qu'avant ; les soldes en chiffres clés viennent de la même donnée que la phrase d'avant
  it.each([
    ["RH_ADMIN (1091) sur 1004", 1091, "1004"],
    ["MANAGER (1002) sur son subordonné 1004", 1002, "1004"],
    ["COLLABORATEUR (1004) sur sa propre fiche", 1004, "1004"],
  ])("%s : deux chiffres clés CP et RTT, plus la phrase « Soldes : CP … »", async (_nom, qui, cible) => {
    const html = await rendreFiche(qui, cible);
    expect(html).toMatch(/CP · jours ouvrés/);
    expect(html).toMatch(/RTT · jours ouvrés/);
    expect(html).not.toContain("Soldes : CP");
  });

  it("MANAGER : toujours aucun œil, aucun salaire ni date de naissance", async () => {
    const html = await rendreFiche(1002, "1004");
    expect(html).not.toMatch(/Afficher date|Afficher salaire|Salaire|naissance/i);
  });

  // RG-GTA-48 : seul le RH_ADMIN peut révéler ; le bouton œil porte un nom accessible et la valeur reste masquée
  it("RH_ADMIN : bouton œil nommé « Afficher … », valeur masquée « •••• »", async () => {
    const html = await rendreFiche(1091, "1004");
    expect(html).toMatch(/aria-label="Afficher date de naissance"/);
    expect(html).toContain("••••");
    expect(html).not.toMatch(/1986/);
  });

  it("l'en-tête de la fiche garde un lien de retour avec icône (plus de ◄)", async () => {
    const html = await rendreFiche(1091, "1004");
    expect(html).toContain("Retour à la liste");
    expect(html).not.toContain("◄");
  });
});
