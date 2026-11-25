/**
 * CV FICTIFS de démonstration du recrutement : partie pure (aucun accès réseau), testée dans tests/precharger-cv-demo.test.ts.
 * Aucune donnée réelle : le PDF ne contient que « Document fictif — projet pédagogique » et le nom du candidat fictif.
 */
import { controlerFichierCv } from "@/lib/recrutement/regles";

export const CANDIDATS_DEMO_CV = [
  { prenom: "Léa", nom: "MARCHAND" },
  { prenom: "Karim", nom: "BENALI" },
  { prenom: "Julie", nom: "ROUSSEAU" },
  { prenom: "Hugo", nom: "LEROY" },
] as const;

export const LIBELLE_PRECHARGEMENT = "Pré-chargement de démonstration";

/** Octets en Windows-1252 (suffisant pour les accents français et le tiret cadratin = 0x97). */
function octetsTexte(t: string): number[] {
  return [...t].map((c) => (c === "—" ? 0x97 : c.charCodeAt(0) < 256 ? c.charCodeAt(0) : 0x3f));
}
const echapperTexte = (t: string) => t.replace(/[\\()]/g, (c) => `\\${c}`);

/** PDF minimal valide (1 page A4, police Helvetica standard, table xref exacte). */
export function genererPdfFictif(prenom: string, nom: string): Uint8Array {
  const flux = `BT /F1 16 Tf 60 760 Td (${echapperTexte("Document fictif — projet pédagogique")}) Tj 0 -30 Td (${echapperTexte(`Candidat fictif : ${prenom} ${nom}`)}) Tj ET`;
  const fluxOctets = octetsTexte(flux);
  const enc = (s: string) => octetsTexte(s);
  const objets: number[][] = [
    enc("<< /Type /Catalog /Pages 2 0 R >>"),
    enc("<< /Type /Pages /Kids [3 0 R] /Count 1 >>"),
    enc("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>"),
    [...enc(`<< /Length ${fluxOctets.length} >>\nstream\n`), ...fluxOctets, ...enc("\nendstream")],
    enc("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"),
  ];
  const sortie: number[] = [...enc("%PDF-1.4\n")];
  const positions: number[] = [];
  objets.forEach((o, i) => {
    positions.push(sortie.length);
    sortie.push(...enc(`${i + 1} 0 obj\n`), ...o, ...enc("\nendobj\n"));
  });
  const debutXref = sortie.length;
  const ligne = (n: number) => `${String(n).padStart(10, "0")} 00000 n \n`;
  sortie.push(...enc(`xref\n0 ${objets.length + 1}\n0000000000 65535 f \n${positions.map(ligne).join("")}trailer\n<< /Size ${objets.length + 1} /Root 1 0 R >>\nstartxref\n${debutXref}\n%%EOF\n`));
  return Uint8Array.from(sortie);
}

export interface CarteCv { id: string; offre_id: string; nom: string; prenom: string; colonne: string; cv_type: string | null }

export interface Choix {
  aTraiter: CarteCv[];
  dejaCv: CarteCv[];
  /** Cartes « Refusé » / « Intégré » : rec_definir_cv les refuse (REC_CARTE_FERMEE), on ne contourne pas la règle. */
  fermees: CarteCv[];
  /** Candidats attendus mais absents de la base (pré-chargement du recrutement non effectué ?). */
  introuvables: string[];
}

const FERMEES = new Set(["Refusé", "Intégré"]);

export function choisirCandidats(cartes: CarteCv[]): Choix {
  const r: Choix = { aTraiter: [], dejaCv: [], fermees: [], introuvables: [] };
  for (const c of CANDIDATS_DEMO_CV) {
    const carte = cartes.find((x) => x.nom === c.nom && x.prenom === c.prenom);
    if (!carte) r.introuvables.push(`${c.prenom} ${c.nom}`);
    else if (carte.cv_type) r.dejaCv.push(carte);
    else if (FERMEES.has(carte.colonne)) r.fermees.push(carte);
    else r.aTraiter.push(carte);
  }
  return r;
}

/** Vrai si le PDF généré passe le même contrôle que le téléversement d'un vrai CV (extension, taille, « %PDF- »). */
export function pdfAcceptable(octets: Uint8Array): boolean {
  return controlerFichierCv("cv-fictif.pdf", octets) === "ok" && octets.length < 100 * 1024;
}
