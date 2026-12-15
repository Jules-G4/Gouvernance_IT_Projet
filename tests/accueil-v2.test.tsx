// @vitest-environment node
/** Accueil v2 (D-102, M-ACC-01 à 18) : grande barre « Demande à Jules » (porte d'entrée du tiroir), thèmes et halo des tâches (le bloc « À faire » de l'accueil est supprimé). */
import { readFileSync } from "node:fs";
import { renderToStaticMarkup as rendre } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock("@/app/(app)/assistant/actions", () => ({ poserQuestionTiroirAction: vi.fn(), rejouerCodeAction: vi.fn(), poserQuestionAction: vi.fn() }));
import BlocAide from "@/components/accueil/BlocAide";
import { repereDepuisParametre } from "@/lib/assistant/accompagnement";
import { composerCarte, lienAvecHalo, sourceOk, themeDe, type LigneFaire } from "@/lib/accueil-faire-maintenant";
import { suggestionsPour } from "@/lib/assistant/fiches";

const h = (e: React.ReactElement) => rendre(e).replaceAll("<!-- -->", "").replaceAll("&#x27;", "'");
const l = (id: string, href: string, extra: Partial<LigneFaire> = {}): LigneFaire => ({ id, ordre: 1, texte: `Texte ${id}.`, lien: { href, libelle: `Faire ${id}` }, ...extra });

describe("Grande barre « Demande à Jules » (M-ACC-04 à 06) : les 3 rôles, les 3 vues", () => {
  for (const [nom, profil, vue] of [["RH", "RH_ADMIN", "rh"], ["manager", "MANAGER", "manager"], ["collaborateur", "COLLABORATEUR", "collaborateur"], ["RH en vue Collaborateur", "RH_ADMIN", "collaborateur"]] as const) {
    it(`${nom} : libellé, indice, bouton rond « Envoyer » (libellé accessible), un exemple de fiche du rôle, aucune recherche de personne`, () => {
      const q = suggestionsPour(profil, vue);
      const x = h(<BlocAide questions={q} />);
      expect(x).toContain('id="question-jules"');
      expect(x).toContain("Demande à Jules");
      expect(x).toContain("Demande n'importe quoi à Jules…");
      // D-099 : bouton rond dans la barre, icône + libellé accessible « Envoyer »
      expect(x).toMatch(/<button[^>]*type="submit"[^>]*aria-label="Envoyer"/);
      expect(x).toContain(`Par exemple : ${q[0]}`);
      expect(x).not.toMatch(/Chercher une personne|<kbd/);
    });
  }
  it("la barre n'est qu'une porte d'entrée : elle ouvre le tiroir et pose la question par le contexte du tiroir, sans action serveur propre", () => {
    const t = readFileSync("src/components/accueil/BlocAide.tsx", "utf8");
    expect(t).toContain("jules?.ouvrir(bouton)");
    expect(t).toContain("jules?.poser(q)");
    expect(t).not.toContain("poserQuestionAction");
    expect(t).toMatch(/useJulesSiPresent/); // sans tiroir (page d'exemple, test) : aucune erreur
  });
});

describe("Tâches : thèmes, halo, états (logique pure, utilisée par la cloche et Jules)", () => {
  it("thèmes : Absences, Entretiens, Recrutement, Données, d'après la page ouverte seulement", () => {
    expect([themeDe("/absences/demande/12"), themeDe("/entretiens?onglet=mes"), themeDe("/recrutement"), themeDe("/imports?onglet=a-traiter"), themeDe("/administration/import/rapports/x")]).toEqual(["Absences", "Entretiens", "Recrutement", "Données", "Données"]);
  });
  it("« Y aller » : seule la page « Demandes à valider » a un chemin accompagné, avec un repère de la liste fermée ; les autres boutons sont inchangés", () => {
    const avec = lienAvecHalo("/absences/a-valider");
    expect(avec).toBe("/absences/a-valider?jules=valider-1");
    expect(repereDepuisParametre(avec.split("jules=")[1])).toEqual({ chemin: "valider", etape: 1 });
    for (const href of ["/entretiens", "/recrutement", "/absences/demande/4", "/imports?onglet=a-traiter"]) expect(lienAvecHalo(href)).toBe(href);
  });
  it("états : à jour, panne (jamais « à jour » si une source est en panne, ANO-QA-01)", async () => {
    const { etatDuJour } = await import("@/lib/accueil-phrases");
    expect(composerCarte([{ statut: "panne" }, sourceOk([])])).toEqual({ etat: "panne" });
    expect(composerCarte([sourceOk([])])).toEqual({ etat: "a_jour" });
    const c = composerCarte([{ statut: "panne" }, sourceOk([l("i", "/absences/demande/1", { information: true })])]);
    expect(c).toMatchObject({ etat: "lignes", panne: true });
    expect(etatDuJour(c)).toEqual({ genre: "panne" });
    expect(etatDuJour(composerCarte([sourceOk([l("i", "/entretiens", { information: true })])]))).toEqual({ genre: "en_cours", total: 1 });
    expect(etatDuJour(composerCarte([{ statut: "panne" }, sourceOk([l("a", "/entretiens")])]))).toMatchObject({ genre: "actions", total: 1 });
  });
  it("le bloc « À faire » n'est plus affiché à l'accueil ; la page ne donne plus de progression", () => {
    const page = readFileSync("src/app/(app)/page.tsx", "utf8");
    expect(page).not.toMatch(/Progression/);
    const a = readFileSync("src/components/accueil/AccueilCopilote.tsx", "utf8");
    expect(a).not.toContain("CarteFaireMaintenant");
  });
});
