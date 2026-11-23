// @vitest-environment node
/** Accueil v2 (D-102, M-ACC-01 à 18) : grande barre « Demande à Jules » (porte d'entrée du tiroir), bloc « Mes tâches » (deux groupes, 5 par groupe, thèmes, halo). */
import { readFileSync } from "node:fs";
import { renderToStaticMarkup as rendre } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock("@/app/(app)/assistant/actions", () => ({ poserQuestionTiroirAction: vi.fn(), rejouerCodeAction: vi.fn(), poserQuestionAction: vi.fn() }));
import BlocAide from "@/components/accueil/BlocAide";
import CarteFaireMaintenant from "@/components/accueil/CarteFaireMaintenant";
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

describe("Bloc « Mes tâches » : groupes, plafond, thèmes, halo, états", () => {
  const sept = ["a", "b", "c", "d", "e", "f", "g"].map((x) => l(x, "/absences/a-valider"));
  it("« À faire » et « En cours » : titres avec le nombre, 5 lignes par groupe puis « et n autres »", () => {
    const x = h(<CarteFaireMaintenant carte={composerCarte([sourceOk([...sept, l("i", "/entretiens", { information: true })])])} />);
    expect(x).toContain("Mes tâches");
    expect(x).toContain("À faire (7)");
    expect(x).toContain("En cours (1)");
    expect((x.match(/<li/g) ?? []).length).toBe(6);
    expect(x).toContain(">et 2 autres</p>");
  });
  it("groupe vide : « Rien à faire pour l'instant » / « Rien en cours »", () => {
    const x = h(<CarteFaireMaintenant carte={composerCarte([sourceOk([l("a", "/entretiens")])])} />);
    expect(x).toContain("Rien en cours");
    expect(h(<CarteFaireMaintenant carte={composerCarte([sourceOk([l("i", "/entretiens", { information: true })])])} />)).toContain("Rien à faire pour l'instant");
  });
  it("un seul bouton par ligne ; retard : mot « En retard » et lecture « Attention : »", () => {
    const x = h(<CarteFaireMaintenant carte={composerCarte([sourceOk([l("a", "/entretiens", { attention: true })])])} />);
    expect((x.match(/<a /g) ?? []).length).toBe(1);
    expect(x).toContain('data-retard="En retard"');
    expect(x).toContain("Attention : ");
  });
  it("bascule « Par urgence / Par thème » : deux boutons, urgence par défaut", () => {
    const x = h(<CarteFaireMaintenant carte={composerCarte([sourceOk([l("a", "/entretiens")])])} />);
    expect(x).toContain("Par urgence");
    expect(x).toContain("Par thème");
    expect(x).toMatch(/aria-pressed="true"[^>]*>Par urgence/);
  });
  it("thèmes : Absences, Entretiens, Recrutement, Données, d'après la page ouverte seulement", () => {
    expect([themeDe("/absences/demande/12"), themeDe("/entretiens?onglet=mes"), themeDe("/recrutement"), themeDe("/imports?onglet=a-traiter"), themeDe("/administration/import/rapports/x")]).toEqual(["Absences", "Entretiens", "Recrutement", "Données", "Données"]);
  });
  it("« Y aller » : seule la page « Demandes à valider » a un chemin accompagné, avec un repère de la liste fermée ; les autres boutons sont inchangés", () => {
    const avec = lienAvecHalo("/absences/a-valider");
    expect(avec).toBe("/absences/a-valider?jules=valider-1");
    expect(repereDepuisParametre(avec.split("jules=")[1])).toEqual({ chemin: "valider", etape: 1 });
    for (const href of ["/entretiens", "/recrutement", "/absences/demande/4", "/imports?onglet=a-traiter"]) expect(lienAvecHalo(href)).toBe(href);
  });
  it("états : à jour (M-ACC-16), panne (jamais « Tout est à jour », M-ACC-17), aucune tâche inventée", () => {
    const ok = h(<CarteFaireMaintenant carte={{ etat: "a_jour" }} />);
    expect(ok).toContain("Tout est à jour. Rien ne t'attend aujourd'hui.");
    expect(ok).not.toContain("<li");
    const panne = h(<CarteFaireMaintenant carte={{ etat: "panne" }} />);
    expect(panne).not.toContain("Tout est à jour");
    expect(panne).toContain("Ce bloc n'a pas pu être chargé");
    expect(composerCarte([{ statut: "panne" }, sourceOk([])])).toEqual({ etat: "panne" });
    expect(composerCarte([sourceOk([])])).toEqual({ etat: "a_jour" });
  });
  it("jamais de donnée sensible dans le bloc : le composant n'ajoute aucun texte (maladie, potentiel, 9-box, salaire)", () => {
    const src = readFileSync("src/components/accueil/CarteFaireMaintenant.tsx", "utf8");
    expect(src).not.toMatch(/maladie|potentiel|9-box|salaire/i);
  });
});

describe("ANO-QA-01 : jamais « Tout est à jour » si une source est en panne, même avec des informations seules", () => {
  it("source en panne + une information : état « panne », message de source manquante, pas de « Tout est à jour »", async () => {
    const { etatDuJour } = await import("@/lib/accueil-phrases");
    const c = composerCarte([{ statut: "panne" }, sourceOk([l("i", "/absences/demande/1", { information: true })])]);
    expect(c).toMatchObject({ etat: "lignes", panne: true });
    expect(etatDuJour(c)).toEqual({ genre: "panne" });
    const x = h(<CarteFaireMaintenant carte={c} />);
    expect(x).toContain("Je n'arrive pas à tout lire pour l'instant.");
    expect(x).not.toContain("Tout est à jour");
    expect(x).toContain("Texte i."); // les autres lignes restent
  });
  it("sans panne, une information seule laisse « à jour » ; avec une action et une panne : les actions sont comptées", async () => {
    const { etatDuJour } = await import("@/lib/accueil-phrases");
    expect(etatDuJour(composerCarte([sourceOk([l("i", "/entretiens", { information: true })])]))).toEqual({ genre: "a_jour" });
    expect(etatDuJour(composerCarte([{ statut: "panne" }, sourceOk([l("a", "/entretiens")])]))).toMatchObject({ genre: "actions", total: 1 });
  });
});

describe("Retour d'Elsa PAYAN : « Où tu en es » et l'état du jour sont DANS « Mes tâches », sans doublon", () => {
  it("l'en-tête du bloc contient l'état du jour (une fois) et la progression, avant les groupes", async () => {
    const { etatDuJour } = await import("@/lib/accueil-phrases");
    const carte = composerCarte([sourceOk([l("a", "/entretiens")])]);
    const x = h(<CarteFaireMaintenant carte={carte} etat={etatDuJour(carte)} progression={<section><h3>Où tu en es</h3><p>5 entretiens signés sur 9</p></section>} />);
    expect((x.match(/1 tâche t'attend/g) ?? []).length).toBe(1);
    expect(x.indexOf("1 tâche t'attend")).toBeLessThan(x.indexOf("Où tu en es"));
    expect(x.indexOf("Où tu en es")).toBeLessThan(x.indexOf("À faire (1)"));
  });
  it("jamais « Tout est à jour » en panne, même dans l'en-tête", async () => {
    const { etatDuJour } = await import("@/lib/accueil-phrases");
    const carte = composerCarte([{ statut: "panne" }, sourceOk([l("i", "/entretiens", { information: true })])]);
    const x = h(<CarteFaireMaintenant carte={carte} etat={etatDuJour(carte)} />);
    expect(x).not.toContain("Tout est à jour");
    expect(x).toContain("Je n'arrive pas à tout lire");
  });
  it("la page ne rend plus la progression dans les cartes de contexte : elle la donne à l'accueil, qui la place dans le bloc", () => {
    const page = readFileSync("src/app/(app)/page.tsx", "utf8");
    expect(page).not.toMatch(/contexte=\{[^}]*<Progression/);
    expect((page.match(/progression=\{<Progression \/>\}/g) ?? []).length).toBe(2); // manager et collaborateur / RH
    const a = readFileSync("src/components/accueil/AccueilCopilote.tsx", "utf8");
    expect(a).toContain("<CarteFaireMaintenant carte={p.carte} etat={etat} progression={p.progression} />");
    expect(a).not.toContain("etat={etat}\n        pose");
  });
});

describe("ANO-RA-02 et ANO-RA-03 : une seule mention quand la bulle de Jules parle déjà", () => {
  const dit = (x: string, mot: string) => x.split(mot).length - 1;
  it("ANO-RA-02 : « Tout est à jour » une seule fois (bulle) ; sans bulle, le paragraphe reste", async () => {
    const { etatDuJour } = await import("@/lib/accueil-phrases");
    const carte = composerCarte([sourceOk([])]);
    const avec = h(<CarteFaireMaintenant carte={carte} etat={etatDuJour(carte)} />);
    expect(dit(avec, "Tout est à jour")).toBe(1);
    expect(dit(h(<CarteFaireMaintenant carte={carte} />), "Tout est à jour")).toBe(1);
  });
  it("ANO-RA-03 : panne seule, ou panne avec informations seules : un seul message d'erreur, jamais « Tout est à jour »", async () => {
    const { etatDuJour } = await import("@/lib/accueil-phrases");
    for (const c of [{ etat: "panne" as const }, composerCarte([{ statut: "panne" }, sourceOk([l("i", "/entretiens", { information: true })])])]) {
      const x = h(<CarteFaireMaintenant carte={c} etat={etatDuJour(c)} />);
      expect(dit(x, "Je n'arrive pas à tout lire")).toBe(1);
      expect(x).not.toContain("Ce bloc n'a pas pu être chargé");
      expect(x).not.toContain("Tout est à jour");
    }
  });
  it("panne partielle avec une action : la bulle compte les actions, le bloc garde l'avertissement de source manquante", async () => {
    const { etatDuJour } = await import("@/lib/accueil-phrases");
    const c = composerCarte([{ statut: "panne" }, sourceOk([l("a", "/entretiens")])]);
    const x = h(<CarteFaireMaintenant carte={c} etat={etatDuJour(c)} />);
    expect(x).toContain("Je n'arrive pas à tout lire pour l'instant. Réessaie dans un instant.");
  });
});
