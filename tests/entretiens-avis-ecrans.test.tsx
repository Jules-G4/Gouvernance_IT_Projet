// @vitest-environment node
/**
 * RG-ENT-99 (D-673, maquette validée le 28/12/2026) : premier rendu des deux écrans de l'avis interne. Pas de DOM navigateur dans ce dépôt :
 * on vérifie ce qui est affiché selon l'état ; les interactions relèvent de la recette E2E.
 */
import { renderToString as rendre } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock("@/app/(app)/entretiens/actions", () => ({ actionChoixAvis: vi.fn(), actionDemanderAvis: vi.fn(), actionAnnulerAvis: vi.fn(), actionRepondreAvis: vi.fn() }));

import AvisInterne from "@/components/entretiens/AvisInterne";
import ReponseAvis from "@/components/entretiens/ReponseAvis";
import { AVIS_BANDEAU_BILAN, AVIS_BANDEAU_COMPLET, jourMois, type VueAvis } from "@/lib/entretiens/avis-libelles";

/** React sépare les textes mêlés à des variables par des commentaires HTML : on les retire pour lire la phrase telle qu'on la voit. */
const renderToString = (el: React.ReactElement) => rendre(el).replace(/<!-- -->/g, "").replace(/[\u202f\u00a0]/g, " ");
const apres = async () => {};
describe("jourMois", () => {
  it("2026-12-28T10:00:00Z devient « 28/12 »", () => { expect(jourMois("2026-12-28T10:00:00Z")).toBe("28/12"); });
});

describe("carte « Avis d'une autre personne » (évaluateur)", () => {
  it("sans avis, entretien ouvert : le bouton « Demander un avis » est proposé", () => {
    const h = renderToString(<AvisInterne id="e1" peutDemander peutAnnuler apres={apres} />);
    expect(h).toContain("Avis d&#x27;une autre personne");
    expect(h).toContain('data-testid="bouton-demander-avis"');
    expect(h).not.toContain("avis-annuler");
  });
  it("sans avis et sans droit de demander : le bouton n'apparaît pas", () => {
    expect(renderToString(<AvisInterne id="e1" peutDemander={false} peutAnnuler apres={apres} />)).not.toContain("bouton-demander-avis");
  });
  it("demande en attente : « Avis demandé à Hugo LEROY le 28/12 » avec un mot et une icône, et « Annuler la demande »", () => {
    const h = renderToString(<AvisInterne id="e1" avis={{ etat: "demande", personne: { id: 1046, nom: "Hugo LEROY" }, le: "2026-12-28" }} peutDemander={false} peutAnnuler apres={apres} />);
    expect(h).toContain("Avis demandé à Hugo LEROY le 28/12");
    expect(h).toContain('data-testid="avis-annuler"');
    expect(h).not.toContain("bouton-demander-avis");
  });
  it("après « Vu » : plus d'annulation ; l'avis reçu est replié (details) et affiché comme du texte", () => {
    const h = renderToString(<AvisInterne id="e1" avis={{ etat: "recu", personne: { id: 1046, nom: "Hugo LEROY" }, le: "2026-12-29", commentaire: "<b>Très bien</b>" }} peutDemander={false} peutAnnuler={false} apres={apres} />);
    expect(h).toContain("Avis reçu de Hugo LEROY le 29/12");
    expect(h).toContain('<details data-testid="avis-lecture">');
    expect(h).not.toContain("<details data-testid=\"avis-lecture\" open");
    expect(h).toContain("&lt;b&gt;Très bien&lt;/b&gt;");
    expect(h).not.toContain("avis-annuler");
  });
});

const vue = (p: Partial<VueAvis> = {}): VueAvis => ({ entretienId: "e1", evalue: "Claire DURAND", campagne: "Annuel 2026", demandeur: "Marc PAGE", bilan: "J'ai mené 12 recrutements.", souhaits: null, souhaitsVisibles: false, commentaire: null, repondu: false, reponduLe: null, ...p });
describe("vue limitée de la personne sollicitée", () => {
  it("hors ligne hiérarchique : bandeau « bilan » seulement, aucun bloc de souhaits", () => {
    const h = renderToString(<ReponseAvis vue={vue()} />);
    expect(h).toContain(AVIS_BANDEAU_BILAN.replace("'", "&#x27;"));
    expect(h).toContain("J&#x27;ai mené 12 recrutements.");
    expect(h).not.toContain('data-testid="avis-souhaits"');
    expect(h).toContain("0 / 1 000");
  });
  it("dans la ligne hiérarchique : souhaits affichés, bandeau complet ; aucune note, évaluation ni potentiel", () => {
    const h = renderToString(<ReponseAvis vue={vue({ souhaitsVisibles: true, souhaits: { type: "mobilite", horizon: "1_2_ans", poste: "Chef de projet", competences: "", commentaire: "" } })} />);
    expect(h).toContain(AVIS_BANDEAU_COMPLET);
    expect(h).toContain('data-testid="avis-souhaits"');
    expect(h).toContain("Chef de projet");
    for (const interdit of ["potentiel", "Potentiel", "9-box", "Évaluation globale", "objectif"]) expect(h).not.toContain(interdit);
  });
  it("avis déjà envoyé : texte repris, compteur à jour, badge « Avis envoyé le 29/12 »", () => {
    const h = renderToString(<ReponseAvis vue={vue({ commentaire: "Très bon travail", repondu: true, reponduLe: "2026-12-29" })} />);
    expect(h).toContain("Très bon travail");
    expect(h).toContain("16 / 1 000");
    expect(h).toContain("Avis envoyé le 29/12");
  });
});
