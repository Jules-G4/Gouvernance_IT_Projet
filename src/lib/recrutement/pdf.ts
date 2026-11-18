/**
 * PDF d'onboarding (RG-REC-33) : « document officiel », sans Jules, texte réel (pas d'image), polices standard Helvetica (WinAnsi),
 * une page A4, noir et blanc. Écrit à la main (aucune dépendance) : un PDF est un fichier texte structuré, suffisant ici.
 * Jamais d'e-mail, de téléphone, de CV, de note d'entretien, de motif de refus, de salaire ni de date de naissance.
 */
import { dateFr, FICTIF_BANDEAU, TACHES } from "./regles";
import type { OnboardingVue } from "./onboarding";
import { dateHeure } from "@/lib/format";

const SPECIAUX: Record<string, number> = { "—": 0x97, "–": 0x96, "’": 0x92, "…": 0x85, "œ": 0x9c, "Œ": 0x8c, "€": 0x80, "“": 0x93, "”": 0x94 };

/** Texte → octets WinAnsi (Latin-1 + quelques signes) ; caractère inconnu → « ? ». */
export function enWinAnsi(t: string): Uint8Array {
  const o: number[] = [];
  for (const ch of t.normalize("NFC")) {
    const c = ch.codePointAt(0)!;
    if (SPECIAUX[ch] !== undefined) o.push(SPECIAUX[ch]);
    else if (c >= 0x20 && c <= 0x7e) o.push(c);
    else if (c >= 0xa0 && c <= 0xff) o.push(c);
    else o.push(0x3f);
  }
  return Uint8Array.from(o);
}
const echapper = (b: Uint8Array) => {
  const o: number[] = [];
  for (const x of b) { if (x === 0x28 || x === 0x29 || x === 0x5c) o.push(0x5c); o.push(x); }
  return Uint8Array.from(o);
};
const octets = (...parties: (string | Uint8Array)[]) => {
  const l = parties.map((p) => (typeof p === "string" ? new TextEncoder().encode(p) : p));
  const r = new Uint8Array(l.reduce((n, x) => n + x.length, 0));
  let i = 0;
  for (const x of l) { r.set(x, i); i += x.length; }
  return r;
};

class Page {
  private c: Uint8Array[] = [];
  texte(x: number, y: number, t: string, taille = 10, gras = false) {
    this.c.push(octets(`BT /${gras ? "F2" : "F1"} ${taille} Tf ${x} ${y} Td (`, echapper(enWinAnsi(t)), ") Tj ET\n"));
  }
  ligne(x1: number, y1: number, x2: number, y2: number, ep = 0.6) { this.c.push(octets(`${ep} w ${x1} ${y1} m ${x2} ${y2} l S\n`)); }
  rect(x: number, y: number, l: number, h: number, ep = 0.8) { this.c.push(octets(`${ep} w ${x} ${y} ${l} ${h} re S\n`)); }
  case(x: number, y: number, cochee: boolean) {
    this.rect(x, y, 10, 10, 0.8);
    if (cochee) { this.ligne(x + 2, y + 2, x + 8, y + 8, 1.2); this.ligne(x + 2, y + 8, x + 8, y + 2, 1.2); }
  }
  flux() { return octets(...this.c); }
}

/** Coupe un texte en lignes d'environ `max` caractères (Helvetica ≈ 0,5 × la taille de police par caractère). */
function couper(t: string, max: number): string[] {
  const mots = t.split(/\s+/);
  const l: string[] = [];
  let cur = "";
  for (const m of mots) {
    if ((cur + " " + m).trim().length > max) { if (cur) l.push(cur); cur = m; } else cur = (cur + " " + m).trim();
  }
  if (cur) l.push(cur);
  return l.length ? l : [""];
}

export function libelleEssai(f: OnboardingVue["essai"]): string {
  if (f.genre === "date") return `${dateFr(f.fin)} (durée maximale légale ; la durée réelle est celle du contrat ; renouvellement non géré)`;
  if (f.genre === "selon_contrat") return "Selon le contrat (art. L1242-10 pour le CDD ; art. L6222-16 pour l'apprentissage), non calculée";
  return "Sans objet";
}

export function genererPdfOnboarding(f: OnboardingVue, identifiant: number | null, edite: Date, entreprise = "Entreprise fictive (projet SIRH M2)"): Uint8Array {
  const p = new Page();
  let y = 800;
  p.texte(40, y, entreprise, 11, true);
  p.texte(40, (y -= 22), "Fiche d'onboarding", 18, true);
  p.texte(40, (y -= 18), FICTIF_BANDEAU, 10, true);
  p.texte(40, (y -= 14), `Édité le ${dateHeure(edite.toISOString()).replace(" à ", " à ")}`, 9);
  p.ligne(40, (y -= 10), 555, y, 1);
  const champs: [string, string][] = [
    ["Nom et prénom", `${f.nom} ${f.prenom}`],
    ["Identifiant collaborateur", identifiant === null ? "Non créé" : String(identifiant)],
    ["Poste", f.poste], ["Service", f.service], ["Type de contrat", f.contrat], ["Niveau de classification", f.niveau],
    ["Manager", f.manager ?? "Non renseigné"], ["Date d'arrivée", dateFr(f.arrivee)],
  ];
  y -= 6;
  for (const [k, v] of champs) { p.texte(40, (y -= 15), `${k} :`, 10, true); p.texte(190, y, v.length > 68 ? `${v.slice(0, 65)}...` : v, 10); }
  p.texte(40, (y -= 15), "Fin de période d'essai :", 10, true);
  const essai = couper(libelleEssai(f.essai), 78);
  p.texte(190, y, essai[0], 10);
  for (const s of essai.slice(1)) p.texte(190, (y -= 12), s, 10);
  y -= 14;
  p.texte(40, y, "Checklist d'intégration", 13, true);
  y -= 8;
  p.ligne(40, y, 555, y, 0.8);
  p.texte(44, (y -= 14), "Fait", 9, true); p.texte(80, y, "Tâche", 9, true); p.texte(235, y, "Responsable", 9, true); p.texte(305, y, "Date, heure et auteur", 9, true); p.texte(455, y, "Observations", 9, true);
  p.ligne(40, (y -= 5), 555, y, 0.6);
  for (const t of f.taches) {
    y -= 24;
    p.case(46, y + 2, t.cochee);
    p.texte(80, y + 8, t.libelle, 10);
    if (t.etat === "sans_objet") p.texte(80, y - 2, "Sans objet (hors avancement)", 8);
    else if (t.etat === "a_venir") p.texte(80, y - 2, "À venir", 8);
    p.texte(235, y + 8, t.responsable, 9);
    if (t.cochee && t.quand) { p.texte(305, y + 8, dateHeure(t.quand), 8); p.texte(305, y - 2, t.par ?? "", 8); }
    p.rect(453, y - 6, 102, 20, 0.4);
    p.ligne(40, y - 9, 555, y - 9, 0.3);
  }
  y -= 24;
  p.texte(40, y, `Avancement : ${f.avancement.faites} tâche${f.avancement.faites > 1 ? "s" : ""} sur ${f.avancement.total} · ${f.avancement.pourcent} %`, 11, true);
  y -= 50;
  for (const [i, nom] of ["Le nouvel arrivant", "Le manager", "Le service RH"].entries()) {
    const x = 40 + i * 175;
    p.rect(x, y - 40, 165, 60, 0.6);
    p.texte(x + 6, y + 8, nom, 9, true);
    p.texte(x + 6, y - 36, "Date et signature", 7);
  }
  p.texte(270, 30, "Page 1 / 1", 9);
  void TACHES;
  return assembler(p.flux());
}

function assembler(contenu: Uint8Array): Uint8Array {
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let pos = 0;
  const ecrire = (...x: (string | Uint8Array)[]) => { const b = octets(...x); parts.push(b); pos += b.length; };
  ecrire("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  const objet = (n: number, ...corps: (string | Uint8Array)[]) => { offsets[n] = pos; ecrire(`${n} 0 obj\n`, ...corps, "\nendobj\n"); };
  objet(1, "<< /Type /Catalog /Pages 2 0 R >>");
  objet(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  objet(3, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>");
  objet(4, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  objet(5, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  objet(6, `<< /Length ${contenu.length} >>\nstream\n`, contenu, "\nendstream");
  const xref = pos;
  ecrire(`xref\n0 7\n0000000000 65535 f \n`);
  for (let n = 1; n <= 6; n++) ecrire(`${String(offsets[n]).padStart(10, "0")} 00000 n \n`);
  ecrire(`trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return octets(...parts);
}
