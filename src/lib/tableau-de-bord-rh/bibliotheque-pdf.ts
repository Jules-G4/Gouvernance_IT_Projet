/**
 * D-650 (RG-PA-BIB-08) : PDF d'un rapport ou d'un pack de la bibliothèque People analytics. Écrit à la main, sans dépendance (CLAUDE.md §5) : A4, texte réel (pas d'image),
 * polices standard Helvetica, barres pleines en gris. Le rapport reçu est DÉJÀ confidentialisé (groupes < 5 réunis ou masqués) : rien n'est recalculé ni ajouté ici.
 * Jamais de nom, d'e-mail ni de commentaire : le jeu « absences » est déjà réduit à des motifs regroupés.
 */
import { assemblerPages, couper, Page } from "@/lib/recrutement/pdf";
import { formaterValeur, lireRapport } from "./bibliotheque-regles";
import type { Rapport } from "./rapports-regles";

export interface BlocPdf { titre: string; question?: string; rapport: Rapport }
const LARGEUR = 595, GAUCHE = 40, HAUT = 800, BAS = 62, LIGNES_MAX = 16;
const coupe = (t: string, n: number) => (t.length > n ? `${t.slice(0, n - 1)}…` : t);

export function pdfRapports(titre: string, sousTitre: string, infos: string[], blocs: BlocPdf[], entreprise = "Entreprise fictive (projet SIRH M2)"): Uint8Array {
  const pages: Page[] = [];
  let p = new Page(), y = HAUT;
  pages.push(p);
  p.texte(GAUCHE, y, entreprise, 9); y -= 22;
  p.texte(GAUCHE, y, titre, 17, true); y -= 18;
  p.texte(GAUCHE, y, sousTitre, 10); y -= 14;
  for (const i of infos) for (const l of couper(i, 100)) { p.texte(GAUCHE, y, l, 9); y -= 12; }
  p.ligne(GAUCHE, y, LARGEUR - GAUCHE, y); y -= 20;
  for (const b of blocs) {
    const r = b.rapport, lec = lireRapport(r);
    const lignes = r.lignes.slice(0, LIGNES_MAX);
    const retenir = lec.retenir.flatMap((t) => couper(t, 95));
    const vig = lec.vigilance.flatMap((t) => couper(t, 95));
    const hauteur = 18 + (b.question ? 12 : 0) + 14 + (lignes.length + 1) * 14 + (retenir.length ? 14 + retenir.length * 11 : 0) + vig.length * 11 + 24;
    if (y - hauteur < BAS) { p = new Page(); pages.push(p); y = HAUT; }
    p.texte(GAUCHE, y, coupe(b.titre, 70), 12, true); y -= 15;
    if (b.question) { p.texte(GAUCHE, y, coupe(b.question, 100), 9); y -= 12; }
    if (r.perimetre) for (const l of couper(r.perimetre, 105).slice(0, 2)) { p.texte(GAUCHE, y, l, 8); y -= 10; }
    y -= 4;
    p.texte(GAUCHE, y, r.libelleDimension, 9, true); p.texte(420, y, `${r.libelleMesure}`.slice(0, 22), 9, true); p.texte(515, y, "Eff.", 9, true); y -= 4;
    p.ligne(GAUCHE, y, LARGEUR - GAUCHE, y, 0.4); y -= 11;
    const max = Math.max(1, ...lignes.map((l) => l.valeur ?? 0));
    for (const l of lignes) {
      p.texte(GAUCHE, y, coupe(l.libelle, 34), 9);
      if (l.valeur !== null && l.valeur > 0) p.plein(200, y - 1, Math.max(1, (l.valeur / max) * 200), 8);
      p.texte(420, y, formaterValeur(l.valeur, r.unite), 9); p.texte(515, y, String(l.effectif), 9);
      y -= 14;
    }
    if (r.lignes.length > lignes.length) { p.texte(GAUCHE, y, `… ${r.lignes.length - lignes.length} autre(s) ligne(s) dans l'export Excel`, 8); y -= 12; }
    p.ligne(GAUCHE, y + 10, LARGEUR - GAUCHE, y + 10, 0.4);
    p.texte(GAUCHE, y, "Total", 9, true); p.texte(420, y, formaterValeur(r.total.valeur, r.unite), 9, true); p.texte(515, y, String(r.total.effectif), 9, true); y -= 16;
    if (retenir.length) { p.texte(GAUCHE, y, "À retenir", 9, true); y -= 11; for (const l of retenir) { p.texte(GAUCHE + 8, y, l, 9); y -= 11; } }
    for (const l of vig) { p.texte(GAUCHE, y, l, 8); y -= 11; }
    y -= 14;
  }
  pages.forEach((pg, i) => { pg.texte(GAUCHE, 30, "Groupes de moins de 5 personnes regroupés ou masqués (confidentialité).", 8); pg.texte(500, 30, `Page ${i + 1} / ${pages.length}`, 8); });
  return assemblerPages(pages.map((x) => x.flux()));
}
