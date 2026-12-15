// @vitest-environment node
/**
 * Accueil copilote : matrice rôle (vue) × état (D-094, D-095). Le composant de mise en page est rendu pour de vrai avec une carte donnée.
 * États : première visite (visite proposée, accueil complet), rien à faire, plus de 3 actions, source en panne.
 */
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/" }));
vi.mock("@/app/(app)/assistant/actions", () => ({ poserQuestionAction: vi.fn() }));
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");

import AccueilCopilote from "@/components/accueil/AccueilCopilote";
import { composerCarte, sourceOk, sourcePanne, type CarteFaire } from "@/lib/accueil-faire-maintenant";
import { suggestionsPour } from "@/lib/assistant/fiches";
import { VARIANTES } from "@/lib/libelles-accueil";
import { visiteDejaVue } from "@/lib/visite-guidee";

const lignes = (n: number) => sourceOk(Array.from({ length: n }, (_, i) => ({ id: `l${i}`, ordre: i + 1, texte: `Ligne ${i + 1}.`, lien: { href: "/x", libelle: "Voir" } })));
const ETATS: Record<string, CarteFaire> = { rien: { etat: "a_jour" }, deux: composerCarte([lignes(2)]), sept: composerCarte([lignes(7)]), panne: composerCarte([sourcePanne]) };
const PROFIL = { collaborateur: "COLLABORATEUR", manager: "MANAGER", rh: "RH_ADMIN" } as const;
const h = (vue: "collaborateur" | "manager" | "rh", carte: CarteFaire | null) => renderToString(
  <AccueilCopilote vue={vue} prenom="Léa" dateIso="2026-12-15" heure={9} carte={carte} texteSolde={vue === "collaborateur" ? "Ton solde : 25 j." : null}
    rechercheDePersonnes={vue !== "collaborateur"} questions={suggestionsPour(PROFIL[vue], vue)} />,
);

describe.each(["collaborateur", "manager", "rh"] as const)("Accueil copilote, vue %s", (vue) => {
  it("rien à faire : phrase d'humour de Jules, Jules bravo, bloc d'aide conservé ; le bloc « À faire » n'est plus affiché", () => {
    const x = h(vue, ETATS.rien);
    expect(vue === "rh" ? x.includes("Ta liste « À faire maintenant » est à jour.") : VARIANTES.toutFait.some((p) => x.includes(p.replace(/'/g, "&#x27;")))).toBe(true); // PR 427 : intro propre à la vue RH
    expect(x).toContain("saute de joie");
    expect(x).toContain('aria-labelledby="titre-aide"');
    expect(x).not.toContain("titre-faire-maintenant");
    expect(x).not.toContain("Tout réafficher");
  });
  it("des tâches (2, 7) ou une panne : aucun bloc « À faire » sur l'accueil, Jules fait coucou, jamais de pose stressée ; les autres blocs s'affichent", () => {
    for (const c of [ETATS.deux, ETATS.sept, ETATS.panne]) {
      const x = h(vue, c);
      expect(x).not.toContain("titre-faire-maintenant");
      expect(x).not.toMatch(/Masquer|Tout réafficher|Reporter|t&#x27;attend/);
      expect(x).toContain('aria-labelledby="titre-aide"');
    }
    expect(h(vue, ETATS.sept)).toContain("fait coucou");
  });
  it("jamais de santé, de 9-box ni de potentiel dans l'accueil, quel que soit l'état", () => {
    for (const c of [...Object.values(ETATS), null]) expect(h(vue, c)).not.toMatch(/maladie|9-box|potentiel/i);
  });
});

describe("Première visite", () => {
  it("aucun indicateur dans le navigateur (ou stockage refusé) : la visite est à proposer ; l'accueil, lui, est complet", () => {
    expect(visiteDejaVue(null)).toBe(false);
    expect(visiteDejaVue({ getItem: () => null, setItem: () => {} })).toBe(false);
    const x = h("manager", ETATS.deux);
    expect(x).toContain("Bonjour Léa");
    expect(x).not.toContain("Revoir la visite"); // D-141 : lien retiré pour tous les rôles
  });
});
