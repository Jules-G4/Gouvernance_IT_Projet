import { describe, expect, it } from "vitest";
import { CHEMIN_COOKIE_MESSAGE } from "@/lib/session-constantes";

describe("L-04 : message de décision d'une incohérence", () => {
  it("le cookie est envoyé sur /imports, où la liste est lue", () => {
    const couvre = (chemin: string, page: string) => chemin === "/" || page === chemin || page.startsWith(chemin + "/");
    expect(couvre(CHEMIN_COOKIE_MESSAGE, "/imports")).toBe(true);
    expect(couvre(CHEMIN_COOKIE_MESSAGE, "/administration/incoherences")).toBe(true);
  });
});

import { readFileSync } from "node:fs";
import { listeMobile } from "@/lib/absences/agenda-mobile";
import type { CreneauPartage } from "@/lib/absences/services";

const cr = (debut: string, fin: string): CreneauPartage =>
  ({ idCollaborateur: 1, nom: "N", prenom: "P", debut, fin, debutApresMidi: false, finAMidi: false, libelle: "Absent(e)" } as CreneauPartage);

describe("L-05 : liste « À venir » du widget Agenda", () => {
  it("par défaut : seulement ce qui reste à venir dans la semaine ; en navigant : tous les événements de la semaine affichée", () => {
    const cs = [cr("2026-11-23", "2026-11-23"), cr("2026-11-25", "2026-11-26"), cr("2026-12-07", "2026-12-07")];
    expect(listeMobile(cs, "2026-11-23", false, "2026-11-25")).toEqual([cs[1]]);
    expect(listeMobile(cs, "2026-11-23", true, "2026-12-01")).toEqual([cs[0], cs[1]]);
    expect(listeMobile(cs, "2026-11-16", true, "2026-12-01")).toEqual([]);
  });
  it("les liens du widget ont une cible tactile d'au moins 44 px", () => {
    const css = readFileSync("src/components/accueil/accueil.module.css", "utf8");
    expect(css).toMatch(/\.evenement a \{[^}]*min-height: var\(--jules-cible-tactile\)/);
    expect(css).toMatch(/\.nav a \{[^}]*min-height: var\(--jules-cible-tactile\)/);
  });
});

describe("L-03 et L-07 : liens de l'accueil et de « À valider »", () => {
  it("L-07 : la page vide « À valider » ne renvoie plus vers /agenda", () => {
    expect(readFileSync("src/app/(app)/absences/a-valider/AValiderClient.tsx", "utf8")).not.toContain('href="/agenda"');
  });
  it("D-083 points 2 et 6 : plus aucun bouton « Passer en vue collaborateur » (le sélecteur de vue suffit)", () => {
    for (const f of ["src/app/(app)/page.tsx", "src/app/(app)/absences/MesAbsencesClient.tsx", "src/app/(app)/absences/nouvelle/page.tsx", "src/components/tableau-de-bord/TableauDeBordManager.tsx"]) {
      expect(readFileSync(f, "utf8")).not.toContain("BoutonVueCollaborateur");
    }
  });
  it("D-083 point 6 : « Mes absences » redirige les vues RH et Manager vers « À traiter »", () => {
    expect(readFileSync("src/app/(app)/absences/page.tsx", "utf8")).toContain('redirect("/absences/a-valider")');
  });
});

import { fichierIcs } from "@/lib/absences/ics";

describe("L-08 : fichier .ics", () => {
  it("le point-virgule est échappé et DTSTAMP est l'heure de génération", () => {
    const f = fichierIcs({ idCollaborateur: 1, prenom: "A;B", nom: "C", debut: "2026-12-01", fin: "2026-12-02" }, new Date("2026-11-20T10:15:30Z"));
    expect(f).toContain("DESCRIPTION:A\\;B C");
    expect(f).toContain("DTSTAMP:20261120T101530Z");
  });
});

import { renderToString } from "react-dom/server";
import SectionRepliable, { CLE_SECTION } from "@/app/(app)/absences/SectionRepliable";

describe("D-083 point 5 : historique et brouillons masquables", () => {
  it("l'historique est replié au chargement (contenu masqué), les brouillons sont ouverts ; bouton avec état annoncé", () => {
    const h = renderToString(<SectionRepliable id="historique" titre="Historique" nombre={3} ouvertParDefaut={false}><p>contenu</p></SectionRepliable>);
    expect(h).toMatch(/aria-expanded="false"/);
    expect(h).toMatch(/<div[^>]*hidden/);
    expect(h).toContain("Afficher");
    const b = renderToString(<SectionRepliable id="brouillons" titre="Brouillons" nombre={1} ouvertParDefaut><p>contenu</p></SectionRepliable>);
    expect(b).toMatch(/aria-expanded="true"/);
    expect(b).not.toMatch(/<div[^>]*hidden/);
    expect(b).toContain("Masquer");
  });
  it("l'état est mémorisé sous une clé de l'appareil, sans donnée d'absence", () => {
    expect(CLE_SECTION("historique")).toBe("jules.absences.historique");
  });
});
