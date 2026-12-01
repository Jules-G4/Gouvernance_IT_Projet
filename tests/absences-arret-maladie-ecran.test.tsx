/** RG-GTA-165 : le bloc « Ton arrêt de travail » apparaît pour une Maladie, avec ses trois champs ; rien pour un CP. */
import { describe, expect, it, vi } from "vitest";

vi.mock("@/app/(app)/absences/actions", () => ({ actionAnnuler: vi.fn(), actionEnvoyer: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/" }));

import { renderToString } from "react-dom/server";
import FormulairePose from "@/app/(app)/absences/nouvelle/FormulairePose";
import DetailClient from "@/app/(app)/absences/demande/[id]/DetailClient";
import { detailDemande, envoyerDemande, preparerPose } from "@/lib/absences/services";
import { contexteAbs, fabriquerDepotAbs } from "./aides-absences";

const ok = <T extends { statut: string }>(r: T) => { expect(r.statut).toBe("ok"); return r as Extract<T, { statut: "ok" }>; };
const texte = (h: string) => h.replaceAll("<!-- -->", "").replaceAll("&#x27;", "'");

describe("RG-GTA-165 écrans", () => {
  it("brouillon de Maladie : trois champs préremplis ; un CP n'affiche aucun bloc d'arrêt", async () => {
    const m = fabriquerDepotAbs();
    const c = contexteAbs(m.depot, 1004, "2026-12-09");
    const b = ok(await envoyerDemande(c, { type: "Maladie", debut: "2026-12-14", fin: "2026-12-15", debutApresMidi: false, finAMidi: false, commentaire: "", arretProlongation: "oui", arretDateEffet: "2026-12-14", arretSortieAutorisee: "non" }, "brouillon"));
    const html = texte(renderToString(<FormulairePose donnees={ok(await preparerPose(c, b.id))} />));
    expect(html).toContain("Ton arrêt de travail");
    expect(html).toContain("Prolongation");
    expect(html).toContain("Date d'effet");
    expect(html).toContain("Sortie autorisée");
    expect(html).toContain('value="2026-12-14"');
    const cp = texte(renderToString(<FormulairePose donnees={ok(await preparerPose(c))} />));
    expect(cp).not.toContain("Ton arrêt de travail");
  });
  it("détail d'une Maladie : la personne lit ses trois champs", async () => {
    const m = fabriquerDepotAbs();
    const c = contexteAbs(m.depot, 1004, "2026-12-09");
    const e = ok(await envoyerDemande(c, { type: "Maladie", debut: "2026-12-14", fin: "2026-12-15", debutApresMidi: false, finAMidi: false, commentaire: "", arretProlongation: "non", arretDateEffet: "2026-12-14", arretSortieAutorisee: "oui" }, "envoyer"));
    const d = ok(await detailDemande(c, e.id));
    const html = texte(renderToString(<DetailClient d={d} />));
    expect(html).toContain("Prolongation");
    expect(html).toContain("14/12/2026");
  });
});
