// Refonte graphique (D-099, docs/maquettes/refonte-graphique.md) : critères R2, R6, R9 vérifiés sur le code.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const lire = (f: string) => readFileSync(f, "utf8");
function fichiers(dossier: string, ext: RegExp): string[] {
  return readdirSync(dossier).flatMap((n) => {
    const p = join(dossier, n);
    return statSync(p).isDirectory() ? fichiers(p, ext) : ext.test(n) ? [p] : [];
  });
}
const css = fichiers("src", /\.css$/);
const theme = lire("src/app/theme.css");

describe("R2 : tout vient de theme.css", () => {
  it("aucune couleur écrite en dur hors de theme.css", () => {
    for (const f of css.filter((x) => !x.endsWith("theme.css"))) {
      expect(lire(f), f).not.toMatch(/#[0-9A-Fa-f]{3,8}\b|rgba?\(/);
    }
  });
  it("les jetons de la refonte existent, et les ombres sont sur l'encre rgba(42, 38, 34)", () => {
    for (const j of ["--jules-bordure-carte: #E4DBCF", "--jules-surface-entete: #F7F4EC", "--jules-hauteur-ligne-confortable: 56px", "--jules-hauteur-ligne-tableau: 48px", "--jules-hauteur-ligne-compacte: 40px", "--jules-t-carte: 17px"]) {
      expect(theme).toContain(j);
    }
    expect(theme).not.toMatch(/rgba\(51, ?38, ?31/);
  });
  it("H1 700 de 24 à 30 px, H2 700 de 20 px", () => {
    expect(theme).toMatch(/--jules-t-2xl: clamp\(24px, 3vw, 30px\)/);
    expect(theme).toMatch(/--jules-t-xl: 20px/);
    expect(theme).toMatch(/h1, h2, h3 \{[^}]*font-weight: var\(--jules-poids-titre\)/);
    expect(theme).toMatch(/--jules-poids-titre: 700/);
  });
});

describe("R9 : plus de caractère décoratif à la place d'une icône sur les écrans de la refonte", () => {
  it.each([
    "src/app/(app)/collaborateurs/[id]/FicheClient.tsx",
    "src/app/(app)/collaborateurs/ListeClient.tsx",
    "src/components/recrutement/KanbanClient.tsx",
    "src/app/(app)/absences/MesAbsencesClient.tsx",
    "src/app/(app)/absences/nouvelle/FormulairePose.tsx",
    "src/components/absences/Calendrier.tsx",
    "src/components/accueil/CarteFaireMaintenant.tsx",
    "src/components/ui/TableauInteractif.tsx",
  ])("%s", (f) => {
    expect(lire(f)).not.toMatch(/[◄▸⚠‹›▲▼↕↺]/);
  });
  it("la feuille de style de l'accueil n'écrit plus « ⚠ » (\\26A0) en contenu généré", () => {
    expect(lire("src/components/accueil/accueil.module.css")).not.toMatch(/26A0/i);
    expect(lire("src/components/ui/ui.module.css")).not.toMatch(/content: "[▸◄⚠]"/);
  });
});

describe("R6 : le calendrier ne repose pas sur la couleur seule", () => {
  const abs = lire("src/components/absences/absences.module.css");
  it("jour inclus = fond doux + trait bas de 3 px ; bornes = indigo plein ; plus de poudre", () => {
    expect(abs).toMatch(/\.jourInclus \{[^}]*var\(--jules-action-doux\)[^}]*inset 0 calc\(-1 \* var\(--jules-trait-etat\)\)/);
    expect(abs).toMatch(/\.jourBorne \{[^}]*background: var\(--jules-action\);[^}]*color: var\(--jules-blanc\)/);
    expect(abs.slice(abs.indexOf("/* Calendrier (C-15) */"), abs.indexOf("/* Agenda */"))).not.toMatch(/poudre/);
  });
  it("la légende donne forme ET libellé pour 4 états", () => {
    const tsx = lire("src/components/absences/Calendrier.tsx");
    for (const k of ["legendeAujourdhui", "legendePeriode", "legendeFerie", "legendeIndisponible"]) expect(tsx).toContain(k);
  });
});

describe("Exception unique documentée : la barre de Jules est en pilule", () => {
  it("la pilule n'est utilisée que par la barre de Jules dans l'accueil", () => {
    const a = lire("src/components/accueil/accueil.module.css");
    // seule autre forme ronde : la pastille d'icône d'une tâche (36 px, comme un avatar)
    expect((a.match(/radius-pilule/g) ?? []).length).toBe(2);
    expect(a).toMatch(/\.barreJules \{[^}]*radius-pilule/);
    expect(a).toMatch(/\.tachePastille \{[^}]*width: 36px; height: 36px; border-radius: var\(--jules-radius-pilule\)/);
    expect(a).not.toMatch(/\.barreEnvoyer \{[^}]*radius-pilule/);
  });
});

describe("Accueil : « Où tu en es » a la même typographie que « À faire » (retour d'Elsa)", () => {
  const a = lire("src/components/accueil/accueil.module.css");
  it("les deux titres portent la classe commune titreGroupe, définie une seule fois", () => {
    expect(lire("src/components/accueil/Progression.tsx")).toMatch(/<h3 id="titre-progression" className=\{st\.titreGroupe\}>/);
    expect(lire("src/components/accueil/CarteFaireMaintenant.tsx")).toMatch(/<h3 id=\{id\} className=\{st\.titreGroupe\}>/);
    expect((a.match(/\.titreGroupe \{/g) ?? []).length).toBe(1);
  });
  it("la classe fixe taille, graisse, interlignage, couleur et marge ; aucune règle ne les redéfinit sur .progression h3 ni .tacheGroupe h3", () => {
    expect(a).toMatch(/\.titreGroupe \{[^}]*margin: 0;[^}]*color: var\(--jules-brun\)[^}]*font-size: var\(--jules-t-action\)[^}]*font-weight: var\(--jules-poids-action\)[^}]*line-height: 1\.35/);
    const rp = a.match(/\.progression h3 \{[^}]*\}/)?.[0] ?? "";
    expect(rp).not.toMatch(/font-size|font-weight|color|line-height|margin/);
    expect(a).not.toMatch(/\.tacheGroupe h3/);
  });
});

describe("Touches de couleur (retour d'Elsa) : le sens des couleurs ne change pas", () => {
  const ui = lire("src/components/ui/ui.module.css");
  it("en-têtes de page et de tableau sur le fond doux d'action, texte foncé dessus", () => {
    expect(ui).toMatch(/\.entetePage \{[^}]*background: var\(--jules-action-doux\)/);
    expect(ui).toMatch(/\.tableau th \{[^}]*background: var\(--jules-action-doux\); color: var\(--jules-action-doux-texte\)/);
  });
  it("cartes compteur : filet indigo, et le filet reprend la couleur du statut (vert succès, rouge erreur, ambre attention)", () => {
    expect(ui).toMatch(/\.compteur \{ border-top: var\(--jules-trait-etat\) solid var\(--jules-action\)/);
    expect(ui).toMatch(/\.compteur\.succes \{[^}]*border-top-color: var\(--jules-succes-texte\)/);
    expect(ui).toMatch(/\.compteur\.erreur \{[^}]*border-top-color: var\(--jules-erreur-texte\)/);
    expect(ui).toMatch(/\.compteur\.attention \{[^}]*border-top-color: var\(--jules-attention-texte\)/);
  });
  it("avatars : trois teintes de la palette, jamais le corail de Jules (poudre, terracotta) ni un statut", () => {
    const bloc = ui.match(/\.avatar\.avatarA[\s\S]*?\.avatar\.avatarC[^\n]*/)?.[0] ?? "";
    expect(bloc).not.toMatch(/poudre|terracotta|succes|erreur|attention/);
  });
  it("le corail ne colore que des éléments de Jules (icône de la barre de Jules)", () => {
    expect(lire("src/components/accueil/accueil.module.css")).toMatch(/\.barreIcone \{ color: var\(--jules-terracotta\)/);
    expect(lire("src/components/absences/absences.module.css")).not.toMatch(/terracotta/);
  });
});

describe("Accueil : le bouton « Envoyer » est rond et dans la barre de Jules (retour d'Elsa, D-099)", () => {
  const a = lire("src/components/accueil/accueil.module.css");
  it("44 px de zone tactile, forme ronde, pas de débordement de la barre", () => {
    const m = a.match(/\.barreEnvoyer \{([^}]*)\}/)?.[1] ?? "";
    expect(m).toContain("width: var(--jules-cible-tactile)");
    expect(m).toContain("height: var(--jules-cible-tactile)");
    expect(m).toContain("border-radius: 50%");
    expect(m).toContain("flex: none");
  });
});

describe("Blocs vides compacts (retour d'Elsa, D-099)", () => {
  it("« Mes tâches » vide : le groupe tient sur une ligne ; carte du tableau de bord sans donnée : padding réduit ; « Tout est à jour » compact", () => {
    const a = lire("src/components/accueil/accueil.module.css");
    expect(a).toMatch(/\.tacheGroupeVide \{[^}]*flex-direction: row/);
    expect(a).toMatch(/\.aJour \{[^}]*padding: var\(--jules-esp-3\)/);
    const t = lire("src/components/tableau-de-bord-rh/tbrh.module.css");
    expect(t).toMatch(/\.carteVide \{[^}]*padding: var\(--jules-esp-3\) var\(--jules-esp-4\)/);
    const carte = lire("src/components/tableau-de-bord-rh/CarteTbrh.tsx");
    expect(carte).toContain("st.carteVide");
    const faire = lire("src/components/accueil/CarteFaireMaintenant.tsx");
    expect(faire).toContain("st.tacheGroupeVide");
  });
});
