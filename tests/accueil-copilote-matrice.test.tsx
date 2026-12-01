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
  it("rien à faire : « Tout est à jour », phrase d'humour, carte « Tout est à jour. », Jules bravo, bloc d'aide conservé", () => {
    const x = h(vue, ETATS.rien);
    expect(x).toContain("Tout est à jour");
    expect(VARIANTES.toutFait.some((p) => x.includes(p.replace(/'/g, "&#x27;")))).toBe(true);
    expect(x).toContain("saute de joie");
    expect(x).toContain('aria-labelledby="titre-aide"');
  });
  it("2 actions puis plus de 3 : l'état annonce le vrai total, les 5 premières actions sont gardées par groupe (accueil v2, D-102) et la carte dit « et 2 autres », pas de pose stressée", () => {
    expect(h(vue, ETATS.deux)).toContain("2 tâches t&#x27;attendent");
    const x = h(vue, ETATS.sept);
    expect(x).toContain("7 tâches t&#x27;attendent");
    expect((x.match(/>Ligne \d\./g) ?? []).length).toBe(5); // le texte de la ligne (la case « C'est fait » le reprend dans son libellé accessible)
    expect(x).toContain("2 autres");
    expect(x).toContain("fait coucou");
    expect(x).not.toContain("Tout est à jour");
  });
  it("source en panne : message honnête et lien « Réessayer », jamais « Tout est à jour », les autres blocs s'affichent", () => {
    const x = h(vue, ETATS.panne);
    expect(x).toContain("Je n&#x27;arrive pas à tout lire pour l&#x27;instant.");
    expect(x).toContain("Réessayer");
    expect(x).not.toContain("Tout est à jour");
    expect(x).toContain('aria-labelledby="titre-aide"');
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
