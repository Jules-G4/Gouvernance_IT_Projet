/** RG-GTA-160 : rendu des vues du calendrier de « Mes absences ». */
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import CalendrierMesAbsences from "@/components/absences/CalendrierMesAbsences";
import { VueAnnee, VueSemaine } from "@/components/absences/VuesCalendrier";

const marques = [{ debut: "2026-12-14", fin: "2026-12-15", statut: "en_attente" as const }];

describe("RG-GTA-160 rendu des vues", () => {
  it("la page propose Semaine, Mois (sélectionné) et Année", () => {
    const html = renderToStaticMarkup(<CalendrierMesAbsences marques={marques} aujourdhui="2026-12-01" peutPoser />);
    expect(html).toContain('aria-label="Affichage du calendrier"');
    expect(html).toMatch(/aria-selected="true"[^>]*>Mois</);
    expect(html).toContain(">Semaine<");
    expect(html).toContain(">Année<");
  });
  it("la vue Semaine montre 7 jours, le 01/01 férié grisé, et marque seulement MES absences", () => {
    const html = renderToStaticMarkup(<VueSemaine jour="2026-12-30" debut="" fin="" premierJour="2026-12-01" marques={[]} peutChoisir onChoisir={() => {}} onSemaine={() => {}} />);
    expect(html).toContain("Semaine du 28/12/2026 au 03/01/2027");
    expect(html.match(/<button[^>]*type="button"[^>]*aria-pressed/g)).toHaveLength(7);
    expect(html).toContain("férié");
    expect(html).not.toContain("validée");
  });
  it("la vue Année affiche 12 mois en lecture seule et le message d'aide", () => {
    const html = renderToStaticMarkup(<VueAnnee annee={2026} marques={marques} onAnnee={() => {}} onMois={() => {}} />);
    expect(html).toContain("Choisis un mois pour sélectionner des jours.");
    expect(html.match(/Voir [A-Z][a-zéû]+ 2026 en détail/g)).toHaveLength(12);
    expect(html).toContain("en attente");
  });
});
