// @vitest-environment node
/**
 * Non-régression des liens (retour d'Elsa PAYAN, point 3) : chaque adresse interne écrite dans le code (liens, boutons, tâches de l'accueil, fiches de Jules,
 * suivi de campagne, offres) mène à une page ou une route qui existe. Les segments dynamiques ([id]) acceptent n'importe quelle valeur.
 */
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";

const lister = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? lister(`${d}/${e.name}`) : [`${d}/${e.name}`]));
const fichiersApp = lister("src/app");
const routes = fichiersApp
  .filter((f) => /\/(page\.tsx|route\.ts)$/.test(f))
  .map((f) => f.replace("src/app", "").replace(/\/(page\.tsx|route\.ts)$/, "").replace(/\/\([^)]+\)/g, "") || "/");
const motif = (r: string) => new RegExp("^" + r.replace(/\[\.\.\.[^\]]+\]/g, ".+").replace(/\[[^\]]+\]/g, "[^/]+") + "$");
const existe = (chemin: string) => routes.some((r) => motif(r).test(chemin));

const sources = [...lister("src/components"), ...lister("src/lib"), ...fichiersApp].filter((f) => /\.(ts|tsx)$/.test(f));
const adresses = new Set<string>();
for (const f of sources) {
  const t = readFileSync(f, "utf8");
  // href="...", href: "...", lien("/x", ...), push("/x"), redirect("/x"), href={`/x/${...}`}
  for (const m of t.matchAll(/(?:href\s*[=:]\s*\{?\s*|lien\(\s*|push\(\s*|redirect\(\s*)(["'`])(\/[^"'`]*)\1/g)) {
    const brut = m[2].replace(/\$\{[^}]*\}/g, "x").split("?")[0].split("#")[0];
    if (brut && !brut.startsWith("//") && !/^\/(jules|api|_next)\b/.test(brut)) adresses.add(brut);
  }
}

describe("Liens internes : aucune adresse écrite dans le code ne mène à une page absente", () => {
  it("les adresses de suivi des campagnes, des offres, des entretiens et de l'accueil existent", () => {
    for (const a of ["/entretiens", "/entretiens/campagnes/x", "/recrutement", "/recrutement/offres/x", "/recrutement/onboarding", "/recrutement/calendrier", "/absences/a-valider", "/imports", "/administration/import/rapports/x"]) {
      expect(existe(a), a).toBe(true);
    }
  });
  it(`les ${adresses.size} adresses du code existent toutes`, () => {
    const absentes = [...adresses].filter((a) => !existe(a)).sort();
    expect(absentes).toEqual([]);
  });
  it("le lien « Voir le suivi » d'une campagne pointe vers la page de suivi de CE même identifiant, réservée au RH", () => {
    const t = readFileSync("src/components/entretiens/CampagnesClient.tsx", "utf8");
    expect(t).toContain("href={`/entretiens/campagnes/${k.id}`}");
    expect(existe("/entretiens/campagnes/00000000-0000-4000-8000-000000000000")).toBe(true);
  });
});

describe("Suivi des campagnes : le lien, par rôle et par vue", () => {
  it("l'onglet « Campagnes » (et donc « Voir le suivi ») n'existe que pour le RH en vue RH ; manager, RH en vue Manager ou Collaborateur, collaborateur : aucun", async () => {
    const { ongletsDisponibles } = await import("@/lib/entretiens/onglets");
    const ctx = (profil: string, vue: string) => ({ moi: { id: 1, profil }, vue, estRh: profil === "RH_ADMIN" && vue === "rh" }) as never;
    expect(ongletsDisponibles(ctx("RH_ADMIN", "rh"))).toContain("campagnes");
    for (const [p, v] of [["MANAGER", "manager"], ["RH_ADMIN", "manager"], ["RH_ADMIN", "collaborateur"], ["MANAGER", "collaborateur"], ["COLLABORATEUR", "collaborateur"]]) expect(ongletsDisponibles(ctx(p, v)), `${p} ${v}`).not.toContain("campagnes");
  });
  it("chaque campagne lancée montre « Voir le suivi » vers sa page, une campagne non lancée « Ouvrir la campagne » vers la même page", async () => {
    const { vi } = await import("vitest");
    vi.doMock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
    vi.doMock("@/app/(app)/entretiens/actions", () => ({ actionCreerCampagne: () => {}, actionLancerCampagne: () => {} }));
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { createElement } = await import("react");
    const { default: CampagnesClient } = await import("@/components/entretiens/CampagnesClient");
    const k = (id: string, lancee: boolean) => ({ id, nom: `C${id}`, etat: lancee ? "en_cours" : "preparation", etatLibelle: "x", typeLibelle: "Annuel", dateDebut: "2026-12-01", dateCloture: "2026-12-31", population: "Tous", lancee, signes: 1, total: 2, pourcent: 50, retardataires: 0, annules: 0 });
    const h = renderToStaticMarkup(createElement(CampagnesClient, { campagnes: [k("11111111-1111-4111-8111-111111111111", true), k("22222222-2222-4222-8222-222222222222", false)] as never }));
    expect(h).toContain('href="/entretiens/campagnes/11111111-1111-4111-8111-111111111111"');
    expect(h).toContain("Voir le suivi");
    expect(h).toContain('href="/entretiens/campagnes/22222222-2222-4222-8222-222222222222"');
    expect(h).toContain("Ouvrir la campagne");
  });
  it("la page de suivi se replie sur les colonnes d'origine si la migration des campagnes annulables manque (jamais une page d'erreur à cause d'elle)", () => {
    const t = readFileSync("src/lib/entretiens/campagnes.ts", "utf8");
    expect(t).toContain('["42703", "PGRST204", "PGRST205"].includes(c.error.code ?? "")');
  });
});
