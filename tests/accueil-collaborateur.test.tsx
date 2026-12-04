// @vitest-environment node
/**
 * Accueil collaborateur : fil « Jules te rappelle » (A-01, A-06 ; QD-09 ; RJ-01, RJ-06 ; RG-GTA-50, 61, 84, 85).
 * Dépôt en mémoire ; le fil est calculé à la volée, sans rien mémoriser.
 */
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/" }));
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");

import CarteFaireMaintenant from "@/components/accueil/CarteFaireMaintenant";
import { composerCarte, ligneRappel, sourceOk } from "@/lib/accueil-faire-maintenant";
import { texteRappel } from "@/lib/absences/rappels";
import type { RappelCollab } from "@/lib/absences/services";
import { ECRAN } from "@/lib/absences/ecrans";
import { deOuD } from "@/lib/elision";
import { decider, envoyerDemande, rappelsCollaborateur, resumeAccueil, type SaisieNavigateur } from "@/lib/absences/services";
import { contexteAbs, fabriquerDepotAbs, avecArret } from "./aides-absences";

const J = "2026-12-15";
const ok = <T extends { statut: string }>(r: T) => { expect(r.statut).toBe("ok"); return r as Extract<T, { statut: "ok" }>; };
const saisie = (p: Partial<SaisieNavigateur> = {}): SaisieNavigateur => avecArret({
  type: "CP", debut: "2027-01-04", fin: "2027-01-05", debutApresMidi: false, finAMidi: false, commentaire: "", ...p,
});
const monde = () => {
  const m = fabriquerDepotAbs();
  return { ...m, ctx: (id: number, date = J, vue?: "rh" | "manager" | "collaborateur") => contexteAbs(m.depot, id, date, vue) };
};
// D-091 : le fil « Jules te rappelle » est fusionné dans la carte « Mes tâches » (mêmes textes, même service)
const carte = (rappels: RappelCollab[]) => renderToString(<CarteFaireMaintenant carte={composerCarte([sourceOk(rappels.map(ligneRappel))])} />);
const html = (r: Awaited<ReturnType<typeof rappelsCollaborateur>>) => carte(ok(r).rappels);

describe("Rappels de l'accueil collaborateur", () => {
  it("A-01 : 1004 a une demande en attente : « Ta demande du 04/01 au 05/01/2027 attend la réponse d'Adrien FRANCOIS (manager). » + lien « Voir ma demande »", async () => {
    const { ctx } = monde();
    const e = ok(await envoyerDemande(ctx(1004), saisie(), "envoyer"));
    const r = ok(await rappelsCollaborateur(ctx(1004)));
    expect(r.rappels).toHaveLength(1);
    expect(texteRappel(r.rappels[0])).toBe("Ta demande du 04/01 au 05/01/2027 attend la réponse d'Adrien FRANCOIS (manager).");
    const h = carte(r.rappels);
    expect(h).toContain("Mes tâches");
    expect(h).toContain("Voir ma demande");
    expect(h).toContain(`/absences/demande/${e.id}`);
    expect(h).not.toContain("Tout est à jour.");
  });

  it("A-01 : aucune demande : état vide « Tout est à jour. »", async () => {
    const { ctx } = monde();
    expect(html(await rappelsCollaborateur(ctx(1004)))).toContain("Tout est à jour.");
  });

  it("QM-02, RG-GTA-61 : une Maladie en attente est chez le service RH : formule neutre, aucun type ni nom de la personne RH", async () => {
    const { ctx } = monde();
    ok(await envoyerDemande(ctx(1004, "2026-12-09"), saisie({ type: "Maladie", debut: "2026-12-07", fin: "2026-12-08" }), "envoyer"));
    const r = await rappelsCollaborateur(ctx(1004, "2026-12-09"));
    const h = html(r);
    expect(ok(r).rappels.map(texteRappel)).toEqual(["Ta demande du 07/12 au 08/12/2026 attend la réponse du service RH."]);
    expect(h).not.toMatch(/maladie|arrêt/i);
    expect(JSON.stringify(r)).not.toMatch(/maladie/i); // RJ-06 : le type ne sort pas du service
    expect(JSON.stringify(r)).not.toContain("1091");
  });

  it("QD-09 : validée il y a moins de 7 jours : « Félicitations ! Ta demande d'absence… a été acceptée », visible ; plus de 7 jours : plus de rappel", async () => {
    const m = monde();
    const e = ok(await envoyerDemande(m.ctx(1004), saisie({ debut: "2026-12-21", fin: "2026-12-23" }), "envoyer"));
    m.etat.maintenant = "2026-12-15T10:41:00.000Z";
    ok(await decider(m.ctx(1002), { id: e.id, action: "valider" }));
    const jour = (d: string) => rappelsCollaborateur(m.ctx(1004, d));
    // jour même, 7e jour : visibles ; 8e jour : disparu (rien n'est mémorisé : le même calcul donne un autre résultat)
    expect(ok(await jour("2026-12-15")).rappels.map(texteRappel)).toEqual(["Félicitations ! Ta demande d'absence du 21/12 au 23/12/2026 a été acceptée (par Adrien)."]);
    expect(ok(await jour("2026-12-22")).rappels).toHaveLength(1);
    expect(ok(await jour("2026-12-23")).rappels).toHaveLength(0);
    expect(m.etat.demandes[0].statut).toBe("validee"); // aucune écriture liée au rappel
  });

  it("QD-09, RJ-06 : refusée : « Ta demande d'absence… a été refusée », lien « Voir le motif », mais jamais le motif ni le commentaire dans le fil", async () => {
    const m = monde();
    const e = ok(await envoyerDemande(m.ctx(1004), saisie(), "envoyer"));
    ok(await decider(m.ctx(1002), { id: e.id, action: "refuser", motif: "Autre motif", commentaire: "Projet urgent confidentiel" }));
    const r = await rappelsCollaborateur(m.ctx(1004, "2026-12-18"));
    expect(ok(r).rappels.map(texteRappel)).toEqual(["Ta demande d'absence du 04/01 au 05/01/2027 a été refusée (par Adrien)."]);
    const h = html(r);
    expect(h).toContain("Voir le motif");
    expect(h + JSON.stringify(r)).not.toMatch(/Autre motif|Projet urgent|Nécessités/);
    expect(ok(await rappelsCollaborateur(m.ctx(1004, "2026-12-23"))).rappels).toHaveLength(0);
  });

  it("RG-GTA-61 : une Maladie prise en compte : « Le service RH a pris en compte… », sans le mot Maladie ni le nom du RH", async () => {
    const m = monde();
    const e = ok(await envoyerDemande(m.ctx(1004, "2026-12-09"), saisie({ type: "Maladie", debut: "2026-12-07", fin: "2026-12-08" }), "envoyer"));
    m.etat.maintenant = "2026-12-09T10:00:00.000Z";
    ok(await decider(m.ctx(1091, "2026-12-09"), { id: e.id, action: "valider" }));
    const r = await rappelsCollaborateur(m.ctx(1004, "2026-12-10"));
    expect(ok(r).rappels.map(texteRappel)).toEqual(["Le service RH a pris en compte ta demande du 07/12 au 08/12/2026."]);
    expect(html(r) + JSON.stringify(r)).not.toMatch(/maladie|1091/i);
  });

  it("RG-GTA-50 : un freelance (1062) : texte de A-01 sans solde, jamais « Non applicable » ; une indisponibilité « Autre » validée automatiquement n'est pas une décision à annoncer", async () => {
    const m = monde();
    const resume = ok(await resumeAccueil(m.ctx(1062)));
    expect(resume.soldes.cp).toBeNull();
    expect(ECRAN.accueilTexte(resume.contrat, resume.soldes)).toBe(ECRAN.accueilSansSolde);
    expect(ECRAN.accueilSansSolde).toBe("Tes congés se gèrent hors solde : pose une absence « Autre » quand tu n'es pas disponible.");
    expect(ECRAN.accueilSansSolde).not.toMatch(/non applicable/i);
    ok(await envoyerDemande(m.ctx(1062), saisie({ type: "Autre" }), "envoyer"));
    const r = await rappelsCollaborateur(m.ctx(1062));
    expect(ok(r).rappels).toEqual([]);
    expect(html(r)).toContain("Tout est à jour.");
    expect(html(r)).not.toMatch(/non applicable/i);
  });

  it("RG-GTA-50 : un stagiaire : même texte de A-01 que le freelance, même s'il a des chiffres de solde dans le fichier ; une salariée voit ses soldes", async () => {
    const m = fabriquerDepotAbs({ 1004: { typeContrat: "Stage" } });
    const r = ok(await resumeAccueil(contexteAbs(m.depot, 1004, J)));
    expect(r.contrat).toBe("Stage");
    const t = ECRAN.accueilTexte(r.contrat, r.soldes);
    expect(t).toBe("Tes congés se gèrent hors solde : pose une absence « Autre » quand tu n'es pas disponible.");
    expect(t).not.toMatch(/non applicable|\d/i);
    expect(ECRAN.accueilTexte("Freelance", { cp: null, rtt: null })).toBe(t);
    expect(ECRAN.accueilTexte("CDI", { cp: 13.4, rtt: 2 })).toBe("Ton solde : 13,4 j de CP et 2,0 j de RTT.");
  });

  it("RG-GTA-84, D-006 : seules MES demandes apparaissent ; un manager en Vue collaborateur voit les siennes, pas celles de son équipe", async () => {
    const m = monde();
    ok(await envoyerDemande(m.ctx(1004), saisie(), "envoyer")); // demande de l'équipe de 1002
    ok(await envoyerDemande(m.ctx(1002, J, "collaborateur"), saisie({ debut: "2027-01-11", fin: "2027-01-12" }), "envoyer"));
    const r = ok(await rappelsCollaborateur(m.ctx(1002, J, "collaborateur")));
    expect(r.rappels).toHaveLength(1);
    expect(texteRappel(r.rappels[0])).toMatch(/^Ta demande du 11\/01 au 12\/01\/2027 attend la réponse (d'[AEIOUYHÀ-ÖØ-ß]|de [^AEIOUYH\sÀ-ÖØ-ß])/);
    expect(r.rappels[0].valideur).not.toBeNull();
    // La nuance : « d' » seulement devant voyelle ou h, sinon « de ».
    expect(texteRappel(r.rappels[0])).toContain(`la réponse ${deOuD(r.rappels[0].valideur)}.`);
    expect(r.rappels[0].valideur).not.toMatch(/FONTAINE/);
    expect(ok(await rappelsCollaborateur(m.ctx(1004))).rappels).toHaveLength(1);
  });

  it("RG-GTA-82 : une personne inactive à la date du jour n'a pas de fil (refus neutre)", async () => {
    const m = monde(); // 1011 : stage terminé le 28/06/2024
    expect(await rappelsCollaborateur(m.ctx(1011))).toEqual({ statut: "refuse" });
  });

  it("A-06 : au plus 3 rappels, les demandes en attente d'abord", async () => {
    const m = monde();
    for (const [d, f] of [["2027-01-04", "2027-01-05"], ["2027-01-11", "2027-01-12"], ["2027-01-18", "2027-01-19"], ["2027-01-25", "2027-01-26"]]) {
      ok(await envoyerDemande(m.ctx(1004), saisie({ debut: d, fin: f }), "envoyer"));
    }
    expect(ok(await rappelsCollaborateur(m.ctx(1004))).rappels).toHaveLength(3);
  });

  it("Période sur deux années : les deux années sont écrites", () => {
    expect(texteRappel({ genre: "attente", idDemande: "x", debut: "2026-12-30", fin: "2027-01-04", valideur: null, decideur: null, priseEnCompte: false }))
      .toBe("Ta demande du 30/12/2026 au 04/01/2027 attend la réponse du service RH.");
  });
});
