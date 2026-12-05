// @vitest-environment node
/**
 * Rendu du bloc « Aide à la lecture » (People Insights) : M-PIN-01 à 90 et « Adaptations D-108 » ; RG-PIN-03, 10, 11 ; D-108.
 * Les valeurs viennent du vrai service serveur et du fichier fictif conforme (15/12/2026) : jamais écrites à la main.
 */
import { readFileSync } from "node:fs";
import { isValidElement, type ReactElement, type ReactNode } from "react";
import { renderToString as rendre } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "").replaceAll("&#x27;", "'");

vi.mock("@/app/(app)/people-insights/actions", () => ({ actionIndicateurPin: vi.fn() }));
vi.mock("@/app/(app)/tableau-de-bord-rh/actions", () => ({ actionCarteTableauRh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/" }));
import type { ContexteTbrh } from "@/lib/tableau-de-bord-rh/services";
let etat: { etat: string; ctx?: ContexteTbrh } = { etat: "anonyme" };
vi.mock("@/lib/tableau-de-bord-rh/adaptateurs", () => ({ contexteTbrh: async () => etat }));

import AideALaLecture from "@/components/people-insights/AideALaLecture";
import { CorpsAbsenteisme, CorpsAnciennete, CorpsRotation } from "@/components/people-insights/corps";
import BlocTableauRh from "@/components/tableau-de-bord-rh/BlocTableauRh";
import { PIN } from "@/lib/libelles-people-insights";
import { phraseJulesPin } from "@/lib/people-insights/jules";
import { lireIndicateur, type DonneesAbsenteisme, type DonneesAnciennete, type DonneesRotation } from "@/lib/people-insights/services";
import { poserAbsence, rendreBlocOuvert } from "./aides-tbrh";
import { mondePin } from "./aides-pin";

const texte = (h: string) => h.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
const anc = async (m = mondePin()) => (await lireIndicateur(m.ctxPin(1091), "anciennete")) as DonneesAnciennete;
const abs = async (m = mondePin()) => (await lireIndicateur(m.ctxPin(1091), "absenteisme")) as DonneesAbsenteisme;
const rot = async (m = mondePin()) => (await lireIndicateur(m.ctxPin(1091), "rotation")) as DonneesRotation;

async function resoudre(n: ReactNode): Promise<ReactNode> {
  if (Array.isArray(n)) return Promise.all(n.map(resoudre));
  if (!isValidElement(n)) return n;
  const el = n as ReactElement<{ children?: ReactNode }>;
  if (typeof el.type === "function" && el.type.constructor.name === "AsyncFunction") return resoudre(await (el.type as (p: unknown) => Promise<ReactNode>)(el.props));
  const enfants = el.props.children;
  if (enfants === undefined) return el;
  return { ...el, props: { ...el.props, children: await resoudre(enfants) } } as ReactElement;
}
const MOTS_INTERDITS = /risque|alerte|probable|surveiller|pr[ée]occupant|\bbon\b|\bmauvais\b|talent|fid[ée]lit[ée]|maladie/i;

beforeEach(() => { etat = { etat: "anonyme" }; });

describe("RG-PIN-03, 11 : bloc fermé par défaut, phrase visible, aucun chiffre avant l'ouverture (M-PIN-01, 02)", () => {
  it("fermé : titre-bouton aria-expanded=false, sous-titre, phrase « Aide à la lecture, pas une décision. » ; aucun chiffre ni indicateur", () => {
    const h = renderToString(<AideALaLecture />);
    expect(h).toContain('aria-expanded="false"');
    expect(texte(h)).toContain("Aide à la lecture");
    expect(texte(h)).toContain("Ancienneté, absentéisme par service, rotation sur 12 mois");
    expect(texte(h)).toContain("Aide à la lecture, pas une décision. Ces chiffres décrivent des groupes, jamais une personne.");
    expect(h).not.toContain("<h3");
    expect(texte(h).replace("12 mois", "")).not.toMatch(/\d/); // aucun chiffre tant que le bloc est fermé
    expect(h).not.toContain("personnes prises en compte");
    expect(h).not.toContain("aria-controls"); // rien à contrôler tant que le bloc est fermé
  });
  it("le bouton fait au moins 44 px et le bloc n'utilise que des jetons (aucune couleur ni rayon en dur)", () => {
    const css = readFileSync("src/components/people-insights/pin.module.css", "utf8");
    expect(css).toMatch(/\.bascule\s*\{[^}]*min-height:\s*var\(--jules-cible-tactile\)/);
    expect(css).toMatch(/\.infoBouton\s*\{[^}]*width:\s*var\(--jules-cible-tactile\)[^}]*height:\s*var\(--jules-cible-tactile\)/);
    expect(css.replace(/\/\*[^*]*\*\//g, "")).not.toMatch(/#[0-9a-fA-F]{3,6}\b|rgb\(/);
  });
  it("le bloc suit le tableau de bord RH : présent pour 1091 en Vue RH (sous les 6 cartes), absent sinon (RG-PIN-02, CT-PIN-24)", async () => {
    const m = mondePin();
    etat = { etat: "actif", ctx: m.ctx(1091) };
    const h = renderToString(<div dangerouslySetInnerHTML={{ __html: (await rendreBlocOuvert()) as string }} />);
    expect(h.indexOf("Où en est l'entreprise ?")).toBeLessThan(h.indexOf('aria-expanded="false"'));
    expect(h.lastIndexOf("Onboarding")).toBeLessThan(h.indexOf("pas une décision"));
    expect(h).toContain("Aide à la lecture, pas une décision.");
    for (const [id, vue] of [[1094, "manager"], [1004, "collaborateur"], [1091, "manager"], [1091, "collaborateur"]] as const) {
      etat = { etat: "actif", ctx: m.ctx(id, "2026-12-15", vue) };
      expect(await BlocTableauRh()).toBeNull();
    }
  });
});

describe("M-PIN-10 : ancienneté (RG-PIN-04, 05, 15)", () => {
  it("10,5 ans, 4 barres 15 · 22,7 % / 20 · 30,3 % / 16 · 24,2 % / 15 · 22,7 %, résumé pour lecteur d'écran, listes (jamais une image)", async () => {
    const h = renderToString(<CorpsAnciennete d={await anc()} />);
    expect(h).toContain("10,5 ans");
    for (const v of ["15 · 22,7 %", "20 · 30,3 %", "16 · 24,2 %"]) expect(h).toContain(v);
    expect(h).toContain("Répartition par tranche d'ancienneté : Moins de 5 ans 15 (22,7 %)");
    expect(h).toContain('<ul class="');
    expect(h).not.toContain('role="img"');
  });
  it("effectif trop réduit : « Effectif trop réduit pour être détaillé. » à la place des barres (M-PIN-44)", async () => {
    const tous = Array.from({ length: 200 }, (_, i) => 1000 + i).filter((i) => ![1001, 1002, 1003, 1004].includes(i));
    const h = renderToString(<CorpsAnciennete d={await anc(mondePin({}, tous))} />);
    expect(h).toContain("Effectif trop réduit pour être détaillé.");
    expect(h).not.toContain("ans</p>");
  });
});

describe("Adaptations D-108 : absentéisme par service sans effectif (M-PIN-20)", () => {
  it("lignes « IT · 0,0 », « LOG · 0,0 », « VENTES · 0,0 », « Autres (effectifs réduits) · 0,0 », sans aucun effectif entre parenthèses", async () => {
    const h = renderToString(<CorpsAbsenteisme d={await abs()} />);
    for (const l of ["IT", "LOG", "VENTES", "Autres (effectifs réduits)"]) expect(h).toContain(`>${l}<`);
    expect((h.match(/>0,0</g) ?? []).length).toBe(4);
    expect(texte(h)).not.toMatch(/\(\d+\)|\b(12|11|13|30|66)\b/);
    expect(h).not.toMatch(/DIR|MKT|COMPTA|ACHAT|JUR/);
  });
  it("absences injectées : IT 2,3 ; LOG 1,7 ; VENTES 2,8 ; Autres 0,6 ; échelle commune, barre vide à 0,0, aucun mot « Maladie »", async () => {
    const m = mondePin();
    poserAbsence(m.etat, 1022, "2026-12-09", "2026-12-11");
    poserAbsence(m.etat, 1071, "2026-12-14", "2026-12-15", { type: "Maladie" });
    poserAbsence(m.etat, 1043, "2026-12-07", "2026-12-10");
    poserAbsence(m.etat, 1004, "2026-12-14", "2026-12-15", { type: "Maladie" });
    const h = renderToString(<CorpsAbsenteisme d={await abs(m)} />);
    for (const v of ["2,3", "1,7", "2,8", "0,6"]) expect(h).toContain(`>${v}<`);
    expect(h).not.toMatch(MOTS_INTERDITS);
  });
  it("« Non applicable » + « Pas assez de jours ou de personnes pour calculer. » (M-PIN-45)", () => {
    const h = renderToString(<CorpsAbsenteisme d={{ statut: "non_applicable" }} />);
    expect(h).toContain("Non applicable");
    expect(h).toContain("Pas assez de jours ou de personnes pour calculer.");
  });
});

describe("Adaptations D-108 : rotation « Moins de 5 », sans taux (M-PIN-30)", () => {
  it("fichier conforme : période, « Entrées : 0 », « Moins de 5 sorties sur la période, non détaillé. », ni taux, ni effectif moyen, ni 1,5, ni 66,5", async () => {
    const h = renderToString(<CorpsRotation d={await rot()} />);
    expect(h).toContain("Du 16/12/2025 au 15/12/2026");
    expect(h).toContain("Entrées : 0");
    expect(h).toContain("Moins de 5 sorties sur la période, non détaillé.");
    expect(h).not.toMatch(/Effectif moyen|%|1,5|66,5|Sorties : /);
  });
  it("copie à 5 sorties : « 7,8 % », « Entrées : 0 », « Sorties : 5 », « Effectif moyen : 64,5 »", async () => {
    const fin = { dateFin: "2026-06-30" };
    const t = texte(renderToString(<CorpsRotation d={await rot(mondePin({ 1033: fin, 1075: fin, 1004: fin, 1009: fin }))} />));
    expect(t).toContain("7,8 %");
    expect(t).toContain("Entrées : 0");
    expect(t).toContain("Sorties : 5");
    expect(t).toContain("Effectif moyen : 64,5");
  });
  it("1 entrée : « Moins de 5 entrées sur la période, non détaillé. »", async () => {
    const t = texte(renderToString(<CorpsRotation d={await rot(mondePin({ 1092: { dateEmbauche: "2026-02-02" } }))} />));
    expect(t).toContain("Moins de 5 entrées sur la période, non détaillé.");
  });
});

describe("M-PIN-50 à 52 : bulle de Jules, trois phrases fixes, première condition vraie", () => {
  const ok = { statut: "ok" };
  it("un indicateur en erreur : « Un indicateur n'a pas pu se charger : tu peux réessayer. »", () => {
    expect(phraseJulesPin({ anciennete: ok, absenteisme: { statut: "erreur" }, rotation: ok })).toBe(PIN.jules.indisponible);
  });
  it("« Autres (effectifs réduits) » affiché : « Les petits groupes sont regroupés pour protéger les personnes. »", async () => {
    expect(phraseJulesPin({ anciennete: await anc(), absenteisme: await abs(), rotation: await rot() })).toBe(PIN.jules.petitsGroupes);
  });
  it("aucun regroupement : « Ces chiffres décrivent des groupes : lis-les avec le contexte que tu connais. »", () => {
    const sansGroupe = { statut: "ok", lignes: [{ libelle: "IT", valeur: 0, regroupe: false }] };
    const tranches = { statut: "ok", population: 60, moyenneAns: 5, tranches: { statut: "ok", lignes: [{ libelle: "x", nombre: 60, pourcent: 100, regroupe: false }] } };
    expect(phraseJulesPin({ anciennete: tranches, absenteisme: sansGroupe, rotation: ok })).toBe(PIN.jules.contexte);
  });
  it("tant qu'un indicateur est en chargement : aucune bulle", () => {
    expect(phraseJulesPin({ anciennete: ok, absenteisme: { statut: "attente" }, rotation: ok })).toBeNull();
    expect(phraseJulesPin({ anciennete: null, absenteisme: ok, rotation: ok })).toBeNull();
  });
  it("les phrases ne contiennent ni chiffre, ni nom, ni mot interdit", () => {
    for (const p of Object.values(PIN.jules)) { expect(p).not.toMatch(/\d/); expect(p).not.toMatch(MOTS_INTERDITS); }
  });
});

describe("RG-PIN-11, CT-PIN-22 : aucun mot interdit dans les libellés ; infobulles lisibles sans survol", () => {
  it("libellés de PIN : ni « risque », « alerte », « probable », « surveiller », « bon », « mauvais », ni « Maladie »", () => {
    const tout = JSON.stringify(Object.entries(PIN).filter(([, v]) => typeof v !== "function"));
    expect(tout).not.toMatch(MOTS_INTERDITS);
  });
  it("le seuil de 10 est dit dans l'infobulle de l'absentéisme, le seuil de 5 dans celle de l'ancienneté", () => {
    expect(PIN.absenteisme.info).toContain("moins de 10 personnes");
    expect(PIN.anciennete.info).toContain("moins de 5 personnes");
  });
  it("aucun style de mise en forme dans le code du bloc (la largeur passe par une propriété personnalisée)", () => {
    for (const f of ["AideALaLecture.tsx", "corps.tsx", "Definition.tsx"]) expect(readFileSync(`src/components/people-insights/${f}`, "utf8")).not.toMatch(/style=\{\{(?!\s*"--part")/);
  });
});

describe("D-273 : onglet People Insights de People analytics : chiffres demandés d'emblée, titre = nom de l'onglet", () => {
  it("intégré : titre « People Insights » sans bascule ; phrase RG-PIN-11 conservée", () => {
    const h = renderToString(<AideALaLecture integre />);
    expect(texte(h)).toContain("People Insights");
    expect(h).toMatch(/<h2 id="[^"]+">People Insights<\/h2>/); // titre simple, pas de bouton de bascule
    expect(h).toContain("<h3"); // les 3 indicateurs sont affichés (en chargement) sans clic
    expect(texte(h)).toContain("Aide à la lecture, pas une décision.");
  });
  it("hors de l'onglet, le bloc reste fermé par défaut (RG-PIN-03)", () => {
    expect(renderToString(<AideALaLecture />)).toContain('aria-expanded="false"');
  });
});
