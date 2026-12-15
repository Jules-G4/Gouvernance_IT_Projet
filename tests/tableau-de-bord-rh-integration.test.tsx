// @vitest-environment node
/**
 * Intégration du tableau de bord RH à l'accueil de la Vue RH (D-104, M-TBRH-01 à 03, 70 à 73) : présence selon le rôle et la vue,
 * ordre des 6 cartes, états, accessibilité, grille 3/2/1 colonnes, appel direct par l'action serveur.
 * Les valeurs viennent du vrai service serveur et du fichier fictif conforme (15/12/2026).
 */
import { readFileSync } from "node:fs";
import { isValidElement, type ReactElement, type ReactNode } from "react";
import { renderToString as rendre } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");
const texte = (h: string) => h.replace(/<[^>]*>/g, " ").replace(/&#x27;/g, "'").replace(/\s+/g, " ");

import type { ContexteTbrh } from "@/lib/tableau-de-bord-rh/services";
let etat: { etat: string; ctx?: ContexteTbrh } = { etat: "anonyme" };
vi.mock("@/lib/tableau-de-bord-rh/adaptateurs", () => ({ contexteTbrh: async () => etat }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/" }));

import BlocTableauRh, { SqueletteCarte } from "@/components/tableau-de-bord-rh/BlocTableauRh";
import { actionCarteTableauRh } from "@/app/(app)/tableau-de-bord-rh/actions";
import { mondeTbrh, poserAbsence, rendreBlocOuvert } from "./aides-tbrh";

/** Résout les composants SERVEUR asynchrones d'un arbre (ce que fait Next en flux) pour pouvoir le rendre d'un bloc. */
async function resoudre(n: ReactNode): Promise<ReactNode> {
  if (Array.isArray(n)) return Promise.all(n.map(resoudre));
  if (!isValidElement(n)) return n;
  const el = n as ReactElement<{ children?: ReactNode }>;
  if (typeof el.type === "function" && el.type.constructor.name === "AsyncFunction") return resoudre(await (el.type as (p: unknown) => Promise<ReactNode>)(el.props));
  const enfants = el.props.children;
  if (enfants === undefined) return el;
  return { ...el, props: { ...el.props, children: await resoudre(enfants) } } as ReactElement;
}
const bloc = rendreBlocOuvert;

beforeEach(() => { etat = { etat: "anonyme" }; });

describe("RG-TBRH-01 : le bloc n'existe que pour un RH_ADMIN en Vue RH", () => {
  const cas: [string, number, "rh" | "manager" | "collaborateur"][] = [
    ["MANAGER 1002 en vue manager", 1002, "manager"], ["COLLABORATEUR 1004", 1004, "collaborateur"],
    ["RH_ADMIN 1091 en vue manager", 1091, "manager"], ["RH_ADMIN 1091 en vue collaborateur", 1091, "collaborateur"],
  ];
  for (const [nom, id, vue] of cas) {
    it(`${nom} : aucun bloc dans la page (ni bloc grisé, ni message) et aucune lecture`, async () => {
      const m = mondeTbrh();
      etat = { etat: "actif", ctx: m.ctx(id, "2026-12-15", vue) };
      expect(await BlocTableauRh()).toBeNull();
      expect(m.lectures).toEqual([]);
    });
  }
  it("personne non connectée, session en erreur : aucun bloc", async () => {
    for (const e of ["anonyme", "inactif", "erreur"]) {
      etat = { etat: e };
      expect(await BlocTableauRh()).toBeNull();
    }
  });
  it("D-267 : le bloc a quitté l'accueil ; la page People analytics l'appelle et refuse tout autre profil que RH_ADMIN en vue RH ; D-141 : plus de carte séparée de rappel d'entretiens", () => {
    const page = readFileSync("src/app/(app)/page.tsx", "utf8");
    expect(page).not.toContain("<BlocEffectifsRh");
    const pa = readFileSync("src/app/(app)/people-analytics/page.tsx", "utf8");
    expect(pa).toContain("<BlocEffectifsRh filtres={serviceCommun && !q.directions ? { ...q, directions: serviceCommun } : q} titre=\"Effectifs\" base=\"/people-analytics?onglet=effectifs\" />"); // D-273
    expect(pa).toContain("if (!g.ctx.estRh) return <AccesRefuse />");
    expect(page).not.toContain("<RappelEntretiens");
    const accueil = readFileSync("src/components/accueil/AccueilCopilote.tsx", "utf8");
    expect(accueil).not.toContain("<CarteFaireMaintenant");
  });
});

describe("RG-TBRH-02 : 6 cartes dans l'ordre figé, une région, des titres ; M-TBRH-01 : phrase de liaison", () => {
  it("1091 en Vue RH le 15/12/2026 : titre du bloc, liaison, 6 cartes dans l'ordre, bulle de Jules", async () => {
    etat = { etat: "actif", ctx: mondeTbrh().ctx(1091) };
    const h = (await bloc()) as string;
    const t = texte(h);
    expect(h).toContain('aria-labelledby="tbrh-titre"');
    expect(h).toContain('<h2 id="tbrh-titre">Où en est l&#x27;entreprise ?</h2>');
    expect(t).toContain("« À faire » te dit quoi faire. Ici, tu vois où en est l'entreprise.");
    const titres = [...h.matchAll(/<h3 id="[^"]*">([^<]+)<\/h3>/g)].map((x) => x[1]);
    expect(titres).toEqual(["Effectifs", "Répartition", "Absences", "Recrutement", "Entretiens", "Onboarding"]);
    expect(t).toContain("73"); // effectifs
    expect(t).toContain("Les petits groupes sont regroupés pour protéger les personnes."); // JUR et ACHAT regroupés
    expect([...h.matchAll(/data-carte="/g)].length).toBe(6); // 6 cartes, pas une de plus (RG-TBRH-02, RG-PIN-03 point 2)
    expect([...h.matchAll(/<section /g)].length).toBe(8); // le bloc + 6 cartes + le bloc dépliable « Aide à la lecture » (fermé, RG-PIN-03)
  });
  it("module Entretiens retiré : 5 cartes et aucune mention « Entretiens » (RG-TBRH-02)", async () => {
    const m = mondeTbrh();
    etat = { etat: "actif", ctx: { ...m.ctx(1091), modules: { recrutement: true, entretiens: false } } };
    const h = (await bloc()) as string;
    expect([...h.matchAll(/<h3 /g)].length).toBe(5);
    expect(texte(h)).not.toContain("Entretiens");
    expect(texte(h)).not.toContain("campagne");
  });
  it("aucun doublon avec « Mes tâches » : ni demandes en attente, ni candidatures « Nouveau » en chiffre isolé (RG-TBRH-14)", async () => {
    const m = mondeTbrh();
    m.offres = [{ id: "o1", statut: "publiee", datePublication: "2026-12-14" }];
    m.cartes = [{ offreId: "o1", colonne: "Nouveau", integreLe: null }];
    poserAbsence(m.etat, 1004, "2026-12-21", "2026-12-23", { statut: "en_attente" });
    etat = { etat: "actif", ctx: m.ctx(1091) };
    const t = texte((await bloc()) as string);
    expect(t).not.toMatch(/en attente|à valider|à traiter/i);
  });
});

describe("M-TBRH-70 à 73 : états", () => {
  it("squelette : titre réel, aria-busy, texte de chargement, aucun chiffre", () => {
    const h = renderToString(<SqueletteCarte carte="absences" />);
    expect(h).toContain('aria-busy="true"');
    expect(h).toContain(">Absences<");
    expect(texte(h)).toContain("Chargement de la carte");
    expect(texte(h)).not.toMatch(/\d/);
  });
  it("une panne de la carte Entretiens seule : les 5 autres s'affichent, la carte annonce son indisponibilité (CT-TBRH-30)", async () => {
    const m = mondeTbrh();
    m.panne.add("entretiens");
    etat = { etat: "actif", ctx: m.ctx(1091) };
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const h = (await bloc()) as string;
    const t = texte(h);
    expect(t).toContain("Cette carte est momentanément indisponible.");
    expect([...t.matchAll(/momentanément indisponible/g)].length).toBe(1);
    expect(t).toContain("73"); // Effectifs toujours là
    expect(t).not.toMatch(/panne|erreur|Error/);
    expect(JSON.stringify(spy.mock.calls)).not.toMatch(/1091|PAYAN/); // le journal serveur ne reçoit ni nom ni valeur
    spy.mockRestore();
  });
  it("base vide avant l'import : le bloc reste affiché, cartes 1 à 3 avec le lien « Importer »", async () => {
    const m = mondeTbrh({}, Array.from({ length: 200 }, (_, i) => 1000 + i));
    etat = { etat: "actif", ctx: m.ctx(1091) };
    const h = (await bloc()) as string;
    expect([...h.matchAll(/Importe d&#x27;abord le fichier des collaborateurs\./g)].length).toBe(3);
    expect([...h.matchAll(/href="\/administration\/import"/g)].length).toBe(3);
    expect(texte(h)).toContain("Aucune offre ouverte.");
  });
});

describe("Accessibilité et responsive (M-TBRH, §7)", () => {
  const css = readFileSync("src/components/tableau-de-bord-rh/tbrh.module.css", "utf8");
  it("grille de 3 colonnes dès 1024 px, 2 en tablette (768 px), 1 en dessous", () => {
    expect(css).toMatch(/\.grille \{[^}]*grid-template-columns: minmax\(0, 1fr\)/);
    expect(css).toMatch(/@media \(min-width: 768px\) \{ \.grille \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
    expect(css).toMatch(/@media \(min-width: 1024px\) \{ \.grille \{ grid-template-columns: repeat\(3, minmax\(0, 1fr\)\)/);
  });
  it("cartes : padding 24 / 20 / 16 selon la largeur, aucun survol animé, cibles de 44 px, jetons seulement", () => {
    expect(css).toMatch(/\.carte \{[^}]*padding: var\(--jules-esp-4\)/);
    expect(css).toMatch(/min-width: 768px\) \{ \.carte \{ padding: var\(--jules-esp-5\)/);
    expect(css).toMatch(/min-width: 1280px\) \{ \.carte \{ padding: var\(--jules-esp-6\)/);
    expect(css).not.toMatch(/\.carte:hover|transition|animation/);
    expect(css).toMatch(/\.lien \{[^}]*min-height: var\(--jules-cible-tactile\)/);
    expect(css).toMatch(/\.infoBouton \{[^}]*width: var\(--jules-cible-tactile\)[^}]*height: var\(--jules-cible-tactile\)/);
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgb\(|hsl\(/);
    expect(css).not.toMatch(/(?<!-)font-size: \d|border-radius: \d/);
  });
  it("les graphiques sont des listes avec résumé écrit ; chaque ligne a sa valeur en texte ; aucun tabindex positif ; liens nommés", async () => {
    const m = mondeTbrh();
    m.entretiens = [{ statut: "en_cours", dateCloture: "2026-12-01", campagneId: "c1", campagneAnnulee: false }];
    etat = { etat: "actif", ctx: m.ctx(1091) };
    const h = (await bloc()) as string;
    expect(h).not.toMatch(/tabindex="[1-9]/);
    expect(h).not.toContain('role="img"');
    expect([...h.matchAll(/class="sr-only"/g)].length).toBeGreaterThanOrEqual(3);
    for (const c of ["Effectifs", "Répartition", "Absences", "Recrutement", "Entretiens", "Onboarding"]) expect(h).toContain(`aria-label="Voir le détail, ${c}"`);
    expect(h).toContain("m21.73 18-8-14"); // le retard : icône triangle + mot
    expect(texte(h)).toContain("1 entretien en retard");
  });
  it("lien « Voir le détail » : un écran existant, filtre simple par code (D-099), jamais nominatif ni identifiant", async () => {
    etat = { etat: "actif", ctx: mondeTbrh().ctx(1091) };
    const h = (await bloc()) as string;
    const liens = [...h.matchAll(/href="([^"]+)"[^>]*>Voir le détail/g)].map((x) => x[1]);
    expect(liens).toEqual(["/collaborateurs?statut=actif", "/collaborateurs?statut=actif", "/absences", "/recrutement", "/entretiens", "/onboarding"]);
    for (const l of liens) expect(l).not.toMatch(/\d{4}/); // aucun identifiant, aucune date, aucun nom
    for (const l of liens.filter((x) => x.includes("?"))) expect(l).toMatch(/^\/collaborateurs\?(service|contrat|statut)=[A-Za-z]+(&statut=actif)?$/);
  });
});

describe("Appel direct par l'action serveur : un appel par carte, mêmes contrôles que l'écran (CT-TBRH-01 à 08)", () => {
  it("1091 en Vue RH : la carte demandée est lue", async () => {
    etat = { etat: "actif", ctx: mondeTbrh().ctx(1091) };
    expect(await actionCarteTableauRh("effectifs")).toMatchObject({ statut: "ok", actifs: 73 });
  });
  it("personne non connectée ou inactive : « session » sans donnée ; erreur de contexte : « erreur » sans détail", async () => {
    etat = { etat: "anonyme" };
    expect(await actionCarteTableauRh("effectifs")).toEqual({ statut: "session" });
    etat = { etat: "inactif" };
    expect(await actionCarteTableauRh("effectifs")).toEqual({ statut: "session" });
    etat = { etat: "erreur" };
    expect(await actionCarteTableauRh("effectifs")).toEqual({ statut: "erreur" });
  });
  it("MANAGER, COLLABORATEUR, RH en vue manager ou collaborateur : le même refus sans donnée, pour chaque carte", async () => {
    for (const [id, vue] of [[1002, "manager"], [1004, "collaborateur"], [1091, "manager"], [1091, "collaborateur"]] as const) {
      const m = mondeTbrh();
      etat = { etat: "actif", ctx: m.ctx(id, "2026-12-15", vue) };
      for (const c of ["effectifs", "repartition", "absences", "recrutement", "entretiens", "onboarding", "carte-9", "taux-par-service"]) {
        expect(await actionCarteTableauRh(c)).toEqual({ statut: "refuse" });
      }
      expect(await actionCarteTableauRh("effectifs", { periode: "x" })).toEqual({ statut: "refuse" });
      expect(m.lectures).toEqual([]);
    }
  });
  it("panne de lecture : « erreur » sans chiffre ni détail technique", async () => {
    const m = mondeTbrh();
    m.panne.add("personnes");
    etat = { etat: "actif", ctx: m.ctx(1091) };
    expect(await actionCarteTableauRh("effectifs")).toEqual({ statut: "erreur" });
  });
});

describe("Accueil RH : le tableau de bord est replié par défaut (retour d'Elsa, D-099)", () => {
  it("1091 en Vue RH : bouton « Voir le tableau de bord » fermé, aucune carte, aucune lecture de chiffres au chargement de la page", async () => {
    const m = mondeTbrh();
    etat = { etat: "actif", ctx: m.ctx(1091) };
    const racine = (await BlocTableauRh()) as ReactElement<{ cartes: string[] }>;
    expect(racine.props.cartes).toHaveLength(6);
    expect(m.lectures).toEqual([]); // le serveur ne lit rien tant que le tableau n'est pas ouvert
    const h = renderToString(racine);
    expect(h).toContain('aria-expanded="false"');
    expect(texte(h)).toContain("Voir le tableau de bord");
    expect(h).not.toContain("data-carte=");
    expect(h).not.toContain("Aide à la lecture");
    expect(h).not.toContain("aria-controls"); // rien à contrôler tant que le bloc est fermé
  });
  it("ouvert : le bouton propose de masquer, les 6 cartes et l'aide à la lecture sont là", async () => {
    etat = { etat: "actif", ctx: mondeTbrh().ctx(1091) };
    const h = (await bloc()) as string;
    expect(h).toContain('aria-expanded="true"');
    expect(texte(h)).toContain("Masquer le tableau de bord");
    expect([...h.matchAll(/data-carte="/g)].length).toBe(6);
  });
  it("l'état est mémorisé dans la session du navigateur seulement, et les chiffres ne sont demandés qu'à la première ouverture", () => {
    const src = readFileSync("src/components/tableau-de-bord-rh/TableauRhRepliable.tsx", "utf8");
    expect(src).toContain("sessionStorage");
    expect(src).not.toContain("localStorage");
    expect(src).toMatch(/if \(suite\) charger\(\)/);
    expect(src).toMatch(/if \(demande\.current\) return/);
  });
});
