/**
 * D-662, RG-REC-IA-15 : export PDF de l'analyse du CV par IA (aide à la lecture du recruteur). Écrit à la main (aucune dépendance), texte réel,
 * Helvetica WinAnsi, A4 noir et blanc, plusieurs pages. Contient : mention « à vérifier », résumé, compétences et critères avec leurs extraits,
 * frise d'expériences, questions d'entretien. Jamais de courriel, de téléphone, de note ni de score. Généré à la demande, jamais conservé.
 */
import { Page, couper, enWinAnsi } from "./pdf";
import { LIBELLE_CATEGORIE, LIBELLE_STATUT, type ResultatIa } from "@/lib/cv/analyse-llm-regles";
import { dateHeure } from "@/lib/format";

export const NOM_PDF_ANALYSE_CV = "analyse-cv.pdf";
export interface DonneesAnalysePdf { nomComplet: string; numero: string | null; offre: string; genereLe: string; modele: string | null; versionPrompt: string | null; resultat: ResultatIa }

const enc = (...p: (string | Uint8Array)[]) => {
  const l = p.map((x) => (typeof x === "string" ? new TextEncoder().encode(x) : x));
  const r = new Uint8Array(l.reduce((n, x) => n + x.length, 0));
  let i = 0; for (const x of l) { r.set(x, i); i += x.length; }
  return r;
};

/** PDF A4 de n pages : une page = un flux de contenu. */
export function assemblerPages(contenus: Uint8Array[]): Uint8Array {
  const parts: Uint8Array[] = []; const off: number[] = []; let pos = 0;
  const ecrire = (...x: (string | Uint8Array)[]) => { const b = enc(...x); parts.push(b); pos += b.length; };
  const n = contenus.length;
  // objets : 1 catalogue, 2 pages, 3 F1, 4 F2, puis (page, contenu) par page
  const idPage = (i: number) => 5 + 2 * i;
  ecrire("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  const obj = (k: number, ...c: (string | Uint8Array)[]) => { off[k] = pos; ecrire(`${k} 0 obj\n`, ...c, "\nendobj\n"); };
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, `<< /Type /Pages /Kids [${contenus.map((_, i) => `${idPage(i)} 0 R`).join(" ")}] /Count ${n} >>`);
  obj(3, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  obj(4, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  contenus.forEach((c, i) => {
    obj(idPage(i), `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${idPage(i) + 1} 0 R >>`);
    obj(idPage(i) + 1, `<< /Length ${c.length} >>\nstream\n`, c, "\nendstream");
  });
  const total = 5 + 2 * n; const xref = pos;
  ecrire(`xref\n0 ${total}\n0000000000 65535 f \n`);
  for (let k = 1; k < total; k++) ecrire(`${String(off[k]).padStart(10, "0")} 00000 n \n`);
  ecrire(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return enc(...parts);
}

export function genererPdfAnalyseCv(d: DonneesAnalysePdf): Uint8Array {
  const pages: Page[] = [new Page()];
  let y = 800;
  const MARGE = 50, BAS = 60;
  const courante = () => pages[pages.length - 1];
  const saut = (h: number) => { if (y - h < BAS) { pages.push(new Page()); y = 800; } };
  const ligne = (t: string, taille = 10, gras = false, x = MARGE, max = 95) => {
    for (const l of couper(t, Math.floor(max * 10 / taille))) { saut(taille + 4); courante().texte(x, y, l, taille, gras); y -= taille + 4; }
  };
  const titre = (t: string) => { y -= 6; saut(30); ligne(t, 12, true); courante().ligne(MARGE, y + 6, 545, y + 6); y -= 2; };
  const r = d.resultat;

  ligne("Analyse du CV par IA : aide à la lecture, à vérifier", 15, true, MARGE, 60);
  ligne(`${d.nomComplet}${d.numero ? ` (${d.numero})` : ""} · offre : ${d.offre}`, 10);
  ligne(`Générée le ${dateHeure(d.genereLe)} · modèle ${d.modele ?? "inconnu"} · prompt ${d.versionPrompt ?? "inconnu"}`, 9);
  ligne("Cette analyse ne note pas, ne classe pas et ne décide de rien. Chaque extrait est vérifié mot pour mot dans le CV ; un critère « non repéré » ne prouve pas une absence. La décision est prise par une personne.", 9);
  if (r.summary) { titre("Résumé"); ligne(r.summary); }
  titre("Compétences repérées");
  if (r.skills.length === 0) ligne("Aucune compétence appuyée par un extrait du CV.");
  for (const s of r.skills) { ligne(`${s.label} (${LIBELLE_CATEGORIE[s.category]})${s.page ? ` · p. ${s.page}` : ""}`, 10, true); ligne(`« ${s.evidence} »`, 9, false, MARGE + 12, 90); }
  if (r.criteria.length > 0) {
    titre("Correspondance avec l'offre, critère par critère");
    for (const c of r.criteria) {
      ligne(`${c.criterion} : ${LIBELLE_STATUT[c.status]}${c.page ? ` · p. ${c.page}` : ""}`, 10, true);
      if (c.evidence) ligne(`« ${c.evidence} »`, 9, false, MARGE + 12, 90);
      if (c.reason) ligne(c.reason, 9, false, MARGE + 12, 90);
    }
  }
  const exp = r.experiences ?? [];
  if (exp.length > 0) {
    titre("Frise d'expériences (dates telles qu'écrites dans le CV)");
    for (const e of exp) {
      ligne(`${[e.start, e.end].filter(Boolean).join(" - ") || "dates non précisées"} · ${e.title}${e.organisation ? `, ${e.organisation}` : ""}${e.page ? ` · p. ${e.page}` : ""}`, 10, true);
      ligne(`« ${e.evidence} »`, 9, false, MARGE + 12, 90);
    }
  }
  if (r.interview_questions.length > 0) { titre("À creuser en entretien"); for (const q of r.interview_questions) ligne(`- ${q}`); }
  const contenus = pages.map((p, i) => enc(p.flux(), `BT /F1 8 Tf 50 30 Td (`, enWinAnsi(`Analyse du CV par IA, aide à la lecture · page ${i + 1} / ${pages.length}`), `) Tj ET\n`));
  return assemblerPages(contenus);
}
