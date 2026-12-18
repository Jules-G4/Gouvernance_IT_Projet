/**
 * PDF d'onboarding (RG-REC-33) : « document officiel », sans Jules, texte réel (pas d'image), polices standard Helvetica (WinAnsi),
 * une page A4, noir et blanc. Écrit à la main (aucune dépendance) : un PDF est un fichier texte structuré, suffisant ici.
 * Jamais d'e-mail, de téléphone, de CV, de note d'entretien, de motif de refus, de salaire ni de date de naissance.
 */
import { dateFr, DUREE_ESSAI_MOIS, FICTIF_BANDEAU, TACHES } from "./regles";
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

export class Page {
  private c: Uint8Array[] = [];
  texte(x: number, y: number, t: string, taille = 10, gras = false) {
    this.c.push(octets(`BT /${gras ? "F2" : "F1"} ${taille} Tf ${x} ${y} Td (`, echapper(enWinAnsi(t)), ") Tj ET\n"));
  }
  ligne(x1: number, y1: number, x2: number, y2: number, ep = 0.6) { this.c.push(octets(`${ep} w ${x1} ${y1} m ${x2} ${y2} l S\n`)); }
  /** D-640 : rectangle plein (barre de graphique), gris par défaut. */
  plein(x: number, y: number, l: number, h: number, gris = 0.35) { this.c.push(octets(`${gris} g ${x} ${y} ${l} ${h} re f 0 g\n`)); }
  rect(x: number, y: number, l: number, h: number, ep = 0.8) { this.c.push(octets(`${ep} w ${x} ${y} ${l} ${h} re S\n`)); }
  case(x: number, y: number, cochee: boolean) {
    this.rect(x, y, 10, 10, 0.8);
    if (cochee) { this.ligne(x + 2, y + 2, x + 8, y + 8, 1.2); this.ligne(x + 2, y + 8, x + 8, y + 2, 1.2); }
  }
  flux() { return octets(...this.c); }
}

/** Coupe un texte en lignes d'environ `max` caractères (Helvetica ≈ 0,5 × la taille de police par caractère). */
export function couper(t: string, max: number): string[] {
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

export function assembler(contenu: Uint8Array): Uint8Array {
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

// ---------------------------------------------------------------------------
// RG-REC-119 (D-281) : offre de contrat de travail (« promesse d'embauche ») en PDF, une page A4, noir et blanc.
// Mentions de l'offre de contrat (Cass. soc., 21 septembre 2017, n° 16-20.103 et 16-20.104) : emploi, rémunération, date d'entrée en fonction.
// La rémunération et la date d'entrée ne sont pas connues du SIRH : zones à compléter à la main avant envoi (simplification S-REC-30).
// Jamais d'e-mail, de téléphone, de CV, de note d'entretien ni d'adresse.

export interface DonneesOffreContrat {
  nom: string; prenom: string; intitule: string; service: string | null; contrat: string | null; niveau: string | null;
  /** Durée maximale légale de la période d'essai (CDI), ou mention « selon le contrat » / « sans objet ». */ essai: string;
  /** Délai de réponse saisi dans le suivi de l'offre (AAAA-MM-JJ), sinon null : zone à compléter. */ delaiReponse: string | null;
  /** D-334 : conditions saisies avant l'envoi pour signature (rémunération, date d'entrée, lieu) ; absentes = zones à compléter à la main (S-REC-30). */ conditions?: { remuneration: string; dateEntree: string; lieu: string } | null;
  /** D-327 : motif légal, dates et précision du CDD (déjà mis en phrases), sinon null. Absent pour un autre contrat. */ cdd?: { motif: string; dates: string; precision: string | null; /** D-428 : salarié remplacé (motif de remplacement). */ salarie?: string | null } | null;
}

/** RG-REC-119 point 3 : période d'essai affichée (aucune date : l'arrivée n'est pas encore fixée). */
export function essaiOffre(contrat: string | null, categorie: string | null): string {
  if (contrat === "CDD" || contrat === "Alternance") return "Selon le contrat (art. L1242-10 pour le CDD ; art. L6222-16 pour l'apprentissage)";
  if (contrat !== "CDI" || !categorie || !(categorie in DUREE_ESSAI_MOIS)) return "Sans objet";
  const mois = DUREE_ESSAI_MOIS[categorie as keyof typeof DUREE_ESSAI_MOIS];
  return `${mois} mois au plus (durée maximale légale, art. L1221-19 ; la durée réelle est celle du contrat)`;
}

export function genererPdfOffreContrat(d: DonneesOffreContrat, edite: Date, entreprise = "Entreprise fictive (projet SIRH M2)"): Uint8Array {
  return assembler(fluxOffreContrat(d, edite, entreprise, "Page 1 / 1"));
}

/** Contenu de la page de l'offre ; `pied` : « Page 1 / 1 » pour l'offre seule, « Page 1 / 2 » quand la page de preuve est annexée. */
function fluxOffreContrat(d: DonneesOffreContrat, edite: Date, entreprise: string, pied: string): Uint8Array {
  const p = new Page();
  let y = 800;
  p.texte(40, y, entreprise, 11, true);
  p.texte(40, (y -= 22), "Offre de contrat de travail", 18, true);
  p.texte(40, (y -= 18), FICTIF_BANDEAU, 10, true);
  p.texte(40, (y -= 14), `Éditée le ${dateHeure(edite.toISOString())}`, 9);
  p.ligne(40, (y -= 10), 555, y, 1);
  p.texte(40, (y -= 22), `À l'attention de ${d.prenom} ${d.nom}`, 11, true);
  const intro = couper(`Suite à nos échanges, nous avons le plaisir de vous proposer de rejoindre notre entreprise aux conditions suivantes. Cette offre précise l'emploi, la rémunération et la date d'entrée en fonction ; son acceptation dans le délai indiqué vaut accord sur ces conditions, le contrat de travail écrit en reprendra les termes.`, 92);
  y -= 8;
  for (const l of intro) p.texte(40, (y -= 13), l, 10);
  y -= 10;
  const champs: [string, string][] = [
    ["Emploi", d.intitule], ["Service", d.service ?? "Non renseigné"], ["Type de contrat", d.contrat ?? "Non renseigné"],
    ["Classification", d.niveau ?? "Non renseignée"], ["Période d'essai", d.essai],
  ];
  // D-327 (art. L1242-12) : le contrat à durée déterminée mentionne le motif précis du recours
  if (d.contrat === "CDD") {
    champs.push(["Motif du CDD", d.cdd ? d.cdd.motif : "À compléter par le service RH"]);
    if (d.cdd) { champs.push(["Dates prévues", d.cdd.dates]); if (d.cdd.salarie) champs.push(["Salarié remplacé", d.cdd.salarie]); if (d.cdd.precision) champs.push(["Précision", d.cdd.precision]); }
  }
  for (const [k, v] of champs) {
    const lignes = couper(v, 70);
    p.texte(40, (y -= 16), `${k} :`, 10, true); p.texte(190, y, lignes[0], 10);
    for (const l of lignes.slice(1)) p.texte(190, (y -= 12), l, 10);
  }
  // Zones à compléter (S-REC-30) : le SIRH ne connaît ni la rémunération ni la date d'entrée
  const saisies = d.conditions ? [d.conditions.remuneration, dateFr(d.conditions.dateEntree), d.conditions.lieu] : [null, null, null];
  for (const [i, k] of ["Rémunération annuelle brute", "Date d'entrée en fonction", "Lieu de travail"].entries()) {
    p.texte(40, (y -= 20), `${k} :`, 10, true);
    if (saisies[i]) p.texte(190, y, saisies[i] as string, 10); else p.ligne(190, y - 2, 555, y - 2, 0.5);
  }
  p.texte(40, (y -= 20), "Réponse attendue avant le :", 10, true);
  if (d.delaiReponse) p.texte(190, y, dateFr(d.delaiReponse), 10); else p.ligne(190, y - 2, 360, y - 2, 0.5);
  y -= 26;
  const fin = couper("Sans réponse de votre part à cette date, cette offre sera considérée comme caduque. Vous pouvez l'accepter en nous retournant ce document daté et signé.", 92);
  for (const l of fin) p.texte(40, (y -= 13), l, 10);
  y -= 50;
  for (const [i, nom] of ["Pour l'entreprise (service RH)", `${d.prenom} ${d.nom}, « Bon pour accord »`].entries()) {
    const x = 40 + i * 262;
    p.rect(x, y - 50, 252, 70, 0.6);
    p.texte(x + 6, y + 8, nom, 9, true);
    p.texte(x + 6, y - 46, "Date et signature", 7);
  }
  p.texte(270, 30, pied, 9);
  return p.flux();
}

/**
 * RG-REC-119 point 1 : l'offre de contrat se prépare quand la carte est en « Offre envoyée » (ou déjà « Intégré », pour la retrouver).
 * Point 2 : stage (convention tripartite) et freelance (contrat de prestation) ne sont pas des contrats de travail : pas d'offre de contrat.
 */
export const COLONNES_OFFRE_CONTRAT: readonly string[] = ["Offre envoyée", "Intégré"];
export const offreContratPossible = (colonne: string, contrat: string | null) =>
  COLONNES_OFFRE_CONTRAT.includes(colonne) && contrat !== "Stage" && contrat !== "Freelance";

/** Nom du fichier : jamais le nom de la personne (D-212). */
export const NOM_PDF_OFFRE_CONTRAT = "offre-de-contrat.pdf";


// ---------------------------------------------------------------------------
// D-336 (RG-REC-149) : PDF à plusieurs pages (offre + page de preuve de signature)
// ---------------------------------------------------------------------------
export function assemblerPages(contenus: Uint8Array[]): Uint8Array {
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let pos = 0;
  const ecrire = (...x: (string | Uint8Array)[]) => { const b = octets(...x); parts.push(b); pos += b.length; };
  ecrire("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  const objet = (n: number, ...corps: (string | Uint8Array)[]) => { offsets[n] = pos; ecrire(`${n} 0 obj\n`, ...corps, "\nendobj\n"); };
  const nb = contenus.length;
  objet(1, "<< /Type /Catalog /Pages 2 0 R >>");
  objet(2, `<< /Type /Pages /Kids [${contenus.map((_, i) => `${5 + i * 2} 0 R`).join(" ")}] /Count ${nb} >>`);
  objet(3, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  objet(4, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  contenus.forEach((c, i) => {
    objet(5 + i * 2, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6 + i * 2} 0 R >>`);
    objet(6 + i * 2, `<< /Length ${c.length} >>\nstream\n`, c, "\nendstream");
  });
  const total = 5 + nb * 2;
  const xref = pos;
  ecrire(`xref\n0 ${total}\n0000000000 65535 f \n`);
  for (let n = 1; n < total; n++) ecrire(`${String(offsets[n]).padStart(10, "0")} 00000 n \n`);
  ecrire(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return octets(...parts);
}

export interface DonneesPreuve {
  intitule: string; prenomCandidat: string; nomSaisi: string; decision: "signee" | "refusee"; decideLe: string; demandeLe: string; empreinteDocument: string; /** D-337 : le code par courriel était-il exigé pour cette demande ? */ codeRequis: boolean;
  audit: { libelle: string; aLe: string; visiteur: string | null }[];
}

/** Page de preuve annexée à l'offre signée : qui, quand, sur quel document (empreinte), journal horodaté. Jamais d'adresse ni de lien. */
export function pagePreuve(d: DonneesPreuve, numero: number, total: number): Uint8Array {
  const p = new Page();
  p.texte(40, 800, "Certificat de signature électronique", 16, true);
  p.texte(40, 783, FICTIF_BANDEAU, 8);
  p.ligne(40, 776, 555, 776);
  let y = 750;
  const champ = (k: string, v: string) => { p.texte(40, y, `${k} :`, 10, true); const l = couper(v, 70); p.texte(190, y, l[0], 10); for (const x of l.slice(1)) p.texte(190, (y -= 12), x, 10); y -= 20; };
  champ("Document", `Offre de contrat de travail, ${d.intitule}`);
  champ("Candidat", d.prenomCandidat);
  champ("Décision", d.decision === "signee" ? "Offre acceptée" : "Offre refusée");
  champ("Nom saisi", d.nomSaisi || "sans objet");
  champ("Confirmation", d.codeRequis ? "Code à usage unique reçu par courriel" : "Nom saisi et case cochée (aucun code demandé pour cette offre)");
  champ("Date et heure", `${dateHeure(d.decideLe)} (heure de Paris)`);
  champ("Demande envoyée", `${dateHeure(d.demandeLe)} (heure de Paris)`);
  p.texte(40, y, "Empreinte SHA-256 du document signé :", 10, true); y -= 14;
  p.texte(40, y, d.empreinteDocument.slice(0, 32), 10); y -= 13; p.texte(40, y, d.empreinteDocument.slice(32), 10); y -= 28;
  p.texte(40, y, "Journal d'audit horodaté", 11, true); y -= 8; p.ligne(40, y, 555, y, 0.4); y -= 16;
  for (const a of d.audit.slice(0, 22)) { p.texte(40, y, dateHeure(a.aLe), 9); p.texte(160, y, a.libelle, 9); if (a.visiteur) p.texte(420, y, `visiteur ${a.visiteur.slice(0, 8)}`, 8); y -= 14; }
  y -= 10;
  for (const l of couper("Signature électronique de niveau simple (règlement eIDAS n° 910/2014, article 3, point 10) : "+(d.codeRequis ? "le candidat a confirmé son accès à l'adresse de sa candidature par un code à usage unique." : "le candidat a saisi son nom et coché la case de confirmation.")+" L'empreinte permet de vérifier que le document n'a pas été modifié après signature. Ce n'est pas une signature qualifiée.", 92)) p.texte(40, (y -= 12), l, 9);
  p.texte(250, 30, `Annexe de preuve, page ${numero} / ${total}`, 9);
  return p.flux();
}

/** Offre (page 1) suivie de la page de preuve ; l'empreinte reste celle de l'offre seule. */
export function genererPdfOffreSigne(donnees: DonneesOffreContrat, edite: Date, preuve: DonneesPreuve): Uint8Array {
  const un = fluxOffreContrat(donnees, edite, "Entreprise fictive (projet SIRH M2)", "Page 1 / 2");
  return assemblerPages([un, pagePreuve(preuve, 2, 2)]);
}
