// @vitest-environment node
/** Bulle de dialogue de Jules (retour d'Elsa PAYAN, 20/11/2026) : toute phrase de Jules est dite dans une bulle (avatar, queue, corail doux) lisible (≥ 4,5:1). */
import { readFileSync } from "node:fs";
import { renderToStaticMarkup as rendre } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock("@/app/(app)/assistant/actions", () => ({ poserQuestionTiroirAction: vi.fn(), rejouerCodeAction: vi.fn(), poserQuestionAction: vi.fn(), restaurerFilAction: vi.fn() }));
import BulleJules from "@/components/jules/BulleJules";
import { FournisseurJules } from "@/components/jules/ContexteJules";
import TiroirJules from "@/components/jules/TiroirJules";
import EtatDuJour from "@/components/accueil/EtatDuJour";
import BarreRecherche from "@/app/(app)/collaborateurs/BarreRecherche";

const css = readFileSync("src/app/theme.css", "utf8");
const v = (n: string) => css.match(new RegExp(`--jules-${n}:\\s*(#[0-9A-Fa-f]{6})`))![1];
const lum = (h: string) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const html = (e: React.ReactElement) => rendre(e).replaceAll("<!-- -->", "").replaceAll("&#x27;", "'");

describe("Contraste du texte dans la bulle de Jules (corail doux)", () => {
  it("encre, lien (action foncée) et boutons secondaires (blanc, encre) : 4,5:1 au moins", () => {
    const fond = v("corail-doux");
    expect(ratio(v("brun"), fond)).toBeGreaterThanOrEqual(4.5);
    expect(ratio(v("action-fonce"), fond)).toBeGreaterThanOrEqual(4.5);
    expect(ratio(v("blanc"), v("action"))).toBeGreaterThanOrEqual(4.5); // bouton principal « Y aller » dans la bulle
  });
  it("la bulle utilise le corail doux de Jules et une queue de la même couleur, sans couleur écrite en dur", () => {
    const c = readFileSync("src/components/jules/bulle.module.css", "utf8");
    expect(c).toMatch(/\.bulle\s*\{[^}]*background:\s*var\(--jules-corail-doux\)/);
    expect(c).toMatch(/queueGauche::before[^}]*border-right-color:\s*var\(--jules-corail-doux\)/);
    expect(c).toMatch(/queueDroite::before[^}]*border-left-color:\s*var\(--jules-corail-doux\)/);
    expect(c).not.toMatch(/#[0-9a-fA-F]{3,6}\b|rgb\(/);
  });
});

describe("Où Jules parle, il parle dans sa bulle", () => {
  it("composant : avatar (décoratif), bulle avec queue ; sans avatar et queue à droite pour le bandeau", () => {
    const a = html(<BulleJules>Salut</BulleJules>);
    expect(a).toContain("data-bulle-jules");
    expect(a).toContain('alt=""');
    expect(html(<BulleJules sansAvatar queue="droite">Salut</BulleJules>)).not.toContain("<img");
  });
  it("état du jour : dit dans la bulle, icône et mot", () => {
    const h = html(<EtatDuJour etat={{ genre: "a_jour" }} />);
    expect(h).toContain("data-bulle-jules");
    expect(h).toContain("Tout est à jour");
    expect(html(<EtatDuJour etat={{ genre: "panne" }} />)).toContain("Je n'arrive pas à tout lire");
  });
  it("tiroir : réponse, attente et réponse neutre dans la bulle", () => {
    const h = html(<FournisseurJules config={{ exemples: ["Q"] }} ouvertInitial filInitial={[
      { id: 1, question: "a", etat: "attente" }, { id: 2, question: "b", etat: "neutre" },
      { id: 3, question: "c", etat: "ok", reponse: { statut: "ok", texte: "Réponse", lignes: [], lien: null } },
    ]}><TiroirJules /></FournisseurJules>);
    expect((h.match(/data-bulle-jules/g) ?? []).length).toBe(3);
  });
  it("barre de recherche : comme avant (aide en placeholder, nom accessible d'origine, aucune bulle d'invite ni étiquette) ; seul « Je cherche… » est dit dans une petite bulle", () => {
    for (const [pages, personnes] of [[[], true], [[], false]] as const) {
      const repos = html(<BarreRecherche avecInactifs={false} pages={pages as never} personnes={personnes} lienQuestion={false} />);
      expect(repos).not.toContain("data-bulle-jules");
      expect(repos).not.toContain("Dis-moi qui ou quoi");
      expect(repos).not.toMatch(/<label for=/);
      expect(repos).toMatch(/<input[^>]*aria-label="Rechercher"/);
      expect(repos).toContain("placeholder=");
      const attente = html(<BarreRecherche avecInactifs={false} pages={pages as never} personnes={personnes} lienQuestion={false} etatInitial={{ t: "attente", lent: false }} />);
      expect(attente).toContain("data-bulle-jules");
      expect(attente).toContain("Je cherche…");
      expect(attente).toMatch(/role="status"/);
      expect(attente).toContain('width:24px'); // petite tête de Jules
      expect(html(<BarreRecherche avecInactifs={false} pages={pages as never} personnes={personnes} lienQuestion={false} etatInitial={{ t: "attente", lent: true }} />)).toContain("Ça prend plus de temps que prévu…");
    }
  });
  it("page de l'assistant : « Je cherche… » et la réponse sont dits dans la bulle", () => {
    const t = readFileSync("src/app/(app)/assistant/QuestionJules.tsx", "utf8");
    expect(t).toContain("<BulleJules><p>Je cherche…</p></BulleJules>");
    expect((t.match(/<BulleJules>/g) ?? []).length).toBeGreaterThanOrEqual(2);
  });
});
