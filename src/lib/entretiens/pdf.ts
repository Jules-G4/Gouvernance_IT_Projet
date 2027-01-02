/**
 * PDF d'un entretien SIGNÉ (RG-ENT-10) : « document officiel » signable, sans Jules, texte réel, Helvetica (WinAnsi), plusieurs pages A4,
 * noir et blanc, mention « Document fictif — projet pédagogique ». Écrit à la main (aucune dépendance), comme le PDF d'onboarding.
 * C3 : ne contient JAMAIS le potentiel ni la case 9-box ; aucune donnée de salaire, de naissance ni de santé.
 */
import { dateHeure } from "@/lib/format";
import { enWinAnsi } from "@/lib/recrutement/pdf";
import { admin, tracerRefus, type CtxRec } from "./contexte";
import { droitEntretien, ficheEntretien, listeEntretiens, type EntretienVue } from "./entretien";
import { dateFr, FICTIF_BANDEAU, HORIZONS_SOUHAIT, TYPES_SOUHAIT } from "./regles";
import { dispositifPar, SUIVIS } from "./dispositifs";

const octets = (...parties: (string | Uint8Array)[]) => {
  const l = parties.map((p) => (typeof p === "string" ? new TextEncoder().encode(p) : p));
  const r = new Uint8Array(l.reduce((n, x) => n + x.length, 0));
  let i = 0;
  for (const x of l) { r.set(x, i); i += x.length; }
  return r;
};
const echapper = (b: Uint8Array) => { const o: number[] = []; for (const x of b) { if (x === 0x28 || x === 0x29 || x === 0x5c) o.push(0x5c); o.push(x); } return Uint8Array.from(o); };

export function couper(t: string, max: number): string[] {
  const res: string[] = [];
  for (const para of t.split(/\r?\n/)) {
    let cur = "";
    for (let mot of para.split(/\s+/).filter(Boolean)) {
      // un mot plus long qu'une ligne est coupé (sinon il déborde de la marge)
      const m = Math.max(1, Math.floor(max * 0.6));   // marge : des majuscules sont plus larges que la moyenne
      while (mot.length > m) { if (cur) { res.push(cur); cur = ""; } res.push(mot.slice(0, m)); mot = mot.slice(m); }
      if ((cur + " " + mot).trim().length > max) { if (cur) res.push(cur); cur = mot; } else cur = (cur + " " + mot).trim();
    }
    res.push(cur);
  }
  return res.length ? res : [""];
}

/** Palette « jules. » (charte-graphique.md : action indigo #3F4C8C, fond doux #E4E8F5, texte secondaire) en RVB 0 à 1 pour le PDF. */
export type Rvb = readonly [number, number, number];
export const COULEURS = {
  indigo: [0.247, 0.298, 0.549] as Rvb, fonce: [0.153, 0.188, 0.361] as Rvb, doux: [0.894, 0.91, 0.961] as Rvb, papier: [0.984, 0.965, 0.949] as Rvb,
  encre: [0.2, 0.15, 0.12] as Rvb, gris: [0.38, 0.35, 0.31] as Rvb, filet: [0.8, 0.8, 0.85] as Rvb, blanc: [1, 1, 1] as Rvb,
  vert: [0.18, 0.5, 0.3] as Rvb, ambre: [0.8, 0.5, 0.05] as Rvb, rouge: [0.71, 0.28, 0.16] as Rvb,
};
const rg = (c: Rvb) => `${c[0]} ${c[1]} ${c[2]}`;

export class Document {
  pages: Uint8Array[][] = [[]];
  y = 800;
  cur() { return this.pages[this.pages.length - 1]; }
  place(h: number) { if (this.y - h < 60) { this.pages.push([]); this.y = 800; } }
  texte(x: number, t: string, taille = 10, gras = false, couleur?: Rvb) {
    this.cur().push(octets(`BT ${couleur ? `${rg(couleur)} rg ` : ""}/${gras ? "F2" : "F1"} ${taille} Tf ${x} ${this.y} Td (`, echapper(enWinAnsi(t)), `) Tj ${couleur ? "0 g " : ""}ET\n`));
  }
  /** Rectangle plein en couleur. */
  fondRvb(x: number, y: number, l: number, h: number, c: Rvb) { this.cur().push(octets(`${rg(c)} rg ${x} ${y} ${l} ${h} re f 0 g\n`)); }
  /** Bandeau d'en-tête pleine largeur (haut de la première page) : titre blanc sur indigo foncé, filet indigo, mention fictive. */
  entete(entreprise: string, titre: string, sousTitre: string, mention: string) {
    this.fondRvb(0, 742, 595, 100, COULEURS.fonce);
    this.fondRvb(0, 738, 595, 4, COULEURS.indigo);
    this.y = 818; this.texte(40, entreprise.toUpperCase(), 8, true, COULEURS.doux);
    this.y = 794; this.texte(40, titre, 21, true, COULEURS.blanc);
    this.y = 774; this.texte(40, sousTitre, 11, false, COULEURS.doux);
    this.y = 754; this.texte(40, mention, 8, true, COULEURS.doux);
    this.y = 722;
  }
  /** Pastille de statut : fond doux et texte foncé (le mot porte l'information, jamais la couleur seule). */
  pastille(x: number, t: string, c: Rvb = COULEURS.doux, texte: Rvb = COULEURS.fonce) {
    const l = Math.max(36, t.length * 5 + 12);
    this.fondRvb(x, this.y - 4, l, 14, c); this.texte(x + 6, t, 8, true, texte);
    return l;
  }
  ligneH(ep = 0.6) { this.cur().push(octets(`${ep} w 40 ${this.y} m 555 ${this.y} l S\n`)); }
  rect(x: number, y: number, l: number, h: number, ep = 0.6) { this.cur().push(octets(`${ep} w ${x} ${y} ${l} ${h} re S\n`)); }
  saut(h: number) { this.y -= h; }
  titre(t: string) {
    this.place(40); this.saut(22);
    this.fondRvb(40, this.y - 6, 515, 20, COULEURS.doux); this.fondRvb(40, this.y - 6, 4, 20, COULEURS.indigo);
    this.texte(52, t, 12, true, COULEURS.fonce); this.saut(8);
  }
  paragraphe(t: string | null, x = 40, max = 100, taille = 10) {
    for (const l of couper(t && t.trim() ? t : "—", max)) { this.place(14); this.saut(14); this.texte(x, l, taille); }
  }
  /** Rectangle plein (gris de 0 = noir à 1 = blanc). */
  fond(x: number, y: number, l: number, h: number, gris: number) { this.cur().push(octets(`${gris} g ${x} ${y} ${l} ${h} re f 0 g\n`)); }
  /** Case à cocher dessinée (aucun caractère spécial : le PDF est en Helvetica WinAnsi). */
  caseACocher(x: number, y: number) { this.rect(x, y, 8, 8, 0.7); }
  nouvellePage() { if (this.cur().length) this.pages.push([]); this.y = 800; }
  champ(k: string, v: string) { this.place(14); this.saut(14); this.texte(40, `${k} :`, 10, true, COULEURS.gris); this.texte(200, v.length > 70 ? `${v.slice(0, 67)}...` : v, 10); }
}

export function assembler(pages: Uint8Array[][]): Uint8Array {
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let pos = 0;
  const ecrire = (...x: (string | Uint8Array)[]) => { const b = octets(...x); parts.push(b); pos += b.length; };
  const n = pages.length;
  ecrire("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  const objet = (num: number, ...corps: (string | Uint8Array)[]) => { offsets[num] = pos; ecrire(`${num} 0 obj\n`, ...corps, "\nendobj\n"); };
  const idPage = (i: number) => 5 + i * 2;
  objet(1, "<< /Type /Catalog /Pages 2 0 R >>");
  objet(2, `<< /Type /Pages /Kids [${pages.map((_, i) => `${idPage(i)} 0 R`).join(" ")}] /Count ${n} >>`);
  objet(3, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  objet(4, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  pages.forEach((p, i) => {
    const pied = octets(
      `${rg(COULEURS.indigo)} RG 0.8 w 40 46 m 555 46 l S 0 G\n`,
      `BT ${rg(COULEURS.gris)} rg /F2 8 Tf 40 32 Td (jules.) Tj /F1 8 Tf (`, echapper(enWinAnsi(` · ${FICTIF_BANDEAU}`)), `) Tj ET\n`,
      `BT ${rg(COULEURS.gris)} rg /F1 8 Tf 505 32 Td (Page ${i + 1} / ${n}) Tj 0 g ET\n`);
    const contenu = octets(...p, pied);
    objet(idPage(i), `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${idPage(i) + 1} 0 R >>`);
    objet(idPage(i) + 1, `<< /Length ${contenu.length} >>\nstream\n`, contenu, "\nendstream");
  });
  const total = 5 + n * 2;
  const xref = pos;
  ecrire(`xref\n0 ${total}\n0000000000 65535 f \n`);
  for (let k = 1; k < total; k++) ecrire(`${String(offsets[k]).padStart(10, "0")} 00000 n \n`);
  ecrire(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return octets(...parts);
}

const COMPT = (n: number | null) => (n === null ? "—" : `${n} / 5`);

export function genererPdfEntretien(e: EntretienVue, edite: Date, entreprise = "Entreprise fictive (projet SIRH M2)"): Uint8Array {
  const d = new Document();
  d.entete(entreprise, "Compte rendu d'entretien", `${e.campagne.typeLibelle} — ${e.campagne.nom}`, `${FICTIF_BANDEAU} · Édité le ${dateHeure(edite.toISOString())}`);
  d.champ("Personne évaluée", e.evalue.nom);
  d.champ("Poste", e.evalue.poste);
  d.champ("Évaluateur", e.evaluateur.nom);
  d.champ("Campagne", `${e.campagne.nom} (du ${dateFr(e.campagne.dateDebut)} au ${dateFr(e.campagne.dateCloture)})`);
  d.champ("Statut", e.statutLibelle);
  const parcours = e.campagne.type === "parcours";
  const pointEtape = e.campagne.type === "mi_annee";   // E-01c (RG-ENT-58) : bilan, avancement des objectifs de l'annuel signé, souhaits

  d.titre(parcours ? "1 — Bilan du parcours" : pointEtape ? "1 — Point d'étape de l'année" : "1 — Bilan de l'année");
  d.saut(16); d.place(30); d.texte(40, "Évaluateur", 9, true); d.paragraphe(e.bilanEvaluateur);
  d.saut(14); d.place(30); d.texte(40, "Personne évaluée", 9, true); d.paragraphe(e.bilanEvalue);
  if (pointEtape) {
    d.titre("2 — Avancement des objectifs de l'année");
    if (!e.objectifsAnnuel?.length) d.paragraphe("Aucun objectif signé pour cette personne.");
    for (const o of e.objectifsAnnuel ?? []) { d.place(16); d.saut(14); d.texte(40, couper(o.intitule, 60)[0], 9); d.texte(450, `${o.pct} %`, 9, true); }
  }
  if (!parcours && !pointEtape) {
    d.titre("2 — Compétences");
    if (!e.competences.length) d.paragraphe("Aucune compétence renseignée.");
    for (const c of e.competences) {
      d.place(28); d.saut(15); d.texte(40, c.competence, 10, true); d.texte(450, COMPT(c.note), 10, true);
      if (c.commentaire) d.paragraphe(c.commentaire, 50, 95, 9);
    }
    d.titre("3 — Objectifs");
    d.place(16); d.saut(14); d.texte(40, "Intitulé", 9, true); d.texte(280, "Indicateur", 9, true); d.texte(430, "Échéance", 9, true); d.texte(500, "Poids", 9, true);
    for (const o of e.objectifs) {
      // 7e passe (anomalie 8) : l'indicateur passe à la ligne comme l'intitulé au lieu d'être coupé en plein mot.
      const lig = couper(o.intitule, 40);
      const ind = couper(o.indicateur ?? "", 30);
      const nb = Math.max(lig.length, ind.length);
      d.place(14 * nb + 4); d.saut(14);
      d.texte(40, lig[0] ?? "", 9); d.texte(280, ind[0] ?? "", 9); d.texte(430, dateFr(o.echeance), 9); d.texte(500, `${o.poids} %`, 9);
      for (let i = 1; i < nb; i++) { d.saut(11); if (lig[i]) d.texte(40, lig[i], 9); if (ind[i]) d.texte(280, ind[i], 9); }
    }
    d.saut(14); d.place(14); d.texte(40, `Total des poids : ${e.objectifs.reduce((n, o) => n + o.poids, 0)} %`, 10, true);
  }
  d.titre(parcours ? "2 — Souhaits d'évolution et de formation" : pointEtape ? "3 — Souhaits d'évolution" : "4 — Souhaits d'évolution");
  d.champ("Mobilité", e.souhaitMobilite ?? "—");
  d.champ("Formation souhaitée", e.souhaitFormation ?? "—");
  d.champ("Évolution de poste", e.souhaitEvolution ?? "—");
  if (e.souhaits) {
    // E-01b / E-03 : souhaits structurés et pistes retenues (RG-ENT-39, 56)
    if (e.souhaits.type) d.champ("Ce que je souhaite", TYPES_SOUHAIT[e.souhaits.type]);
    if (e.souhaits.horizon) d.champ("Horizon", HORIZONS_SOUHAIT[e.souhaits.horizon]);
    if (e.souhaits.poste) d.champ("Poste visé", e.souhaits.poste);
    if (e.souhaits.competences) d.champ("Compétences à développer", e.souhaits.competences);
    if (e.souhaits.commentaire) d.champ("Commentaire", e.souhaits.commentaire);
  }
  if (e.pistes?.length) d.champ("Pistes retenues", e.pistes.map((p) => `${dispositifPar(p.piste)?.nom ?? p.piste} (${SUIVIS[p.suivi]})`).join(" ; "));
  if (parcours) { d.titre("3 — Actions de formation envisagées"); d.paragraphe(e.actionsFormation); }
  else if (!pointEtape) {
    d.titre("5 — Évaluation globale");
    d.saut(16); d.place(16); d.texte(40, e.evaluationLibelle ?? "—", 12, true);
  }
  d.titre("Commentaires de la personne évaluée");
  d.paragraphe(e.commentaireEvalue);
  if (e.accordEvalue) { d.saut(4); d.place(14); d.saut(10); d.texte(40, `Position exprimée : ${e.accordEvalue === "accord" ? "d'accord" : "pas d'accord"}`, 10); }

  d.place(190);                       // « Signatures » reste avec ses cadres : jamais seul en bas de page
  d.titre("Signatures");
  d.saut(14);
  d.texte(40, `Vu et pris connaissance par la personne évaluée le ${e.vuLe ? dateHeure(e.vuLe) : "—"}`, 10);
  d.saut(14); d.texte(40, `Finalisé par l'évaluateur le ${e.finaliseLe ? dateHeure(e.finaliseLe) : "—"}`, 10);
  d.saut(20);
  // 7e passe (anomalie 9) : chaque cadre reprend l'acte enregistré par l'application, pour ne pas paraître vide.
  const actes = [e.vuLe ? `Vu et pris connaissance le ${dateHeure(e.vuLe)}` : "", e.finaliseLe ? `Finalisé le ${dateHeure(e.finaliseLe)}` : ""];
  for (const [i, nom] of [`${e.evalue.nom} (personne évaluée)`, `${e.evaluateur.nom} (évaluateur)`].entries()) {
    const x = 40 + i * 260;
    d.fondRvb(x, d.y - 60, 250, 70, COULEURS.papier); d.rect(x, d.y - 60, 250, 70);
    d.cur().push(octets(`BT /F2 9 Tf ${x + 6} ${d.y} Td (`, echapper(enWinAnsi(nom)), ") Tj ET\n"));
    if (actes[i]) d.cur().push(octets(`BT /F1 8 Tf ${x + 6} ${d.y - 18} Td (`, echapper(enWinAnsi(actes[i])), ") Tj ET\n"));
    d.cur().push(octets(`BT /F1 7 Tf ${x + 6} ${d.y - 54} Td (Date et signature) Tj ET\n`));
  }
  d.saut(75);
  return assembler(d.pages);
}

export async function donneesPdf(ctx: CtxRec, id: unknown): Promise<{ statut: "ok"; entretien: EntretienVue; nom: string } | { statut: "refuse" }> {
  const droit = await droitEntretien(ctx, id, "entretien_pdf");
  if (!droit) return { statut: "refuse" };
  if (droit.e.statut !== "signe") { await tracerRefus(ctx, "entretien_pdf_non_signe", droit.e.id); return { statut: "refuse" }; }
  const f = await ficheEntretien(ctx, id);
  if (f.statut !== "ok") return { statut: "refuse" };
  try { await admin().rpc("ent_tracer", { p_evenement: "export_pdf", p_auteur: ctx.moi.id, p_libelle: ctx.libelle, p_entretien: droit.e.id, p_detail: "pdf" }); } catch { /* la trace ne bloque pas */ }
  const slug = f.entretien.evalue.nom.normalize("NFD").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return { statut: "ok", entretien: f.entretien, nom: `entretien-${slug}-${f.entretien.campagne.dateDebut.slice(0, 4)}.pdf` };
}

// ---------------------------------------------------------------------------
// Récapitulatif « Préparer mes entretiens » (E-08, RG-ENT-64, D-455) : un document pour l'ÉVALUATEUR, un bloc par entretien ouvert dont il est l'évaluateur.
// Reprend le kit de préparation (lecture) et la date de l'entretien ; jamais de potentiel, de 9-box ni d'évaluation du dernier entretien d'un tiers.
// ---------------------------------------------------------------------------
/** Points à aborder par l'ÉVALUATEUR (suggestions de conduite d'entretien, aucune règle de gestion) ; la personne évaluée prépare les siennes avec RG-ENT-44. */
export const POINTS_A_ABORDER = [
  "Comment la personne vit-elle son année ? La laisser parler en premier.",
  "Objectifs en retard ou en avance : qu'est-ce qui bloque, qu'est-ce qui a aidé ?",
  "Compétences : lesquelles consolider pour le poste, lesquelles développer ?",
  "Souhaits d'évolution ou de mobilité : que peut-on envisager, et à quel horizon ?",
  "Accompagnement à prévoir (formation, tutorat, charge de travail).",
] as const;

const jourFr = (c: { jour: string; heure: string; dureeMin: number }) => `${dateFr(c.jour)} à ${c.heure.replace(":", " h ")} (${c.dureeMin} min)`;

/**
 * Fiche « Préparer mes entretiens » (E-08, RG-ENT-64 révisée le 15/12/2026) : page de synthèse (qui, quand, dans quel ordre) puis UNE PAGE par entretien :
 * bandeau personne, date, objectifs en tableau avec barres d'avancement, compétences à cocher, points à aborder, zones de notes et d'actions.
 * Jamais de potentiel, de 9-box ni d'évaluation chiffrée.
 */
export function genererPdfPreparation(fiches: EntretienVue[], edite: Date, entreprise = "Entreprise fictive (projet SIRH M2)"): Uint8Array {
  const d = new Document();
  const date = (e: EntretienVue) => e.creneaux?.find((c) => c.statut === "choisi");
  const ordre = [...fiches].sort((a, b) => {
    const da = date(a), db = date(b);
    if (da && db) return `${da.jour}${da.heure}`.localeCompare(`${db.jour}${db.heure}`);
    return da ? -1 : db ? 1 : a.campagne.dateCloture.localeCompare(b.campagne.dateCloture);
  });
  // ---- Page de synthèse : l'agenda de l'évaluateur d'un coup d'œil ----
  d.entete(entreprise, "Préparer mes entretiens", `${ordre.length} entretien${ordre.length > 1 ? "s" : ""} à conduire`,
    `Confidentiel : réservé à l'évaluateur · ${FICTIF_BANDEAU} · Édité le ${dateHeure(edite.toISOString())}`);
  if (ordre.length === 0) { d.saut(24); d.texte(40, "Aucun entretien à préparer pour l'instant.", 11); return assembler(d.pages); }
  d.saut(8);
  const colonnes: [string, number][] = [["Personne", 40], ["Poste", 190], ["Date de l'entretien", 330], ["Statut", 460]];
  d.saut(12); d.fondRvb(40, d.y - 5, 515, 17, COULEURS.indigo);
  for (const [t, x] of colonnes) d.texte(x + 4, t, 9, true, COULEURS.blanc);
  let rang = 0;
  for (const e of ordre) {
    d.place(22); d.saut(20);
    if (rang++ % 2 === 0) d.fondRvb(40, d.y - 6, 515, 20, COULEURS.papier);
    const cx = date(e);
    d.texte(44, couper(e.evalue.nom, 28)[0], 9, true, COULEURS.fonce);
    d.texte(194, couper(e.evalue.poste, 26)[0], 9);
    d.texte(334, cx ? `${dateFr(cx.jour)} · ${cx.heure.replace(":", " h ")}` : "À planifier", 9, !cx, cx ? undefined : COULEURS.rouge);
    d.texte(464, e.statutLibelle, 9);
  }
  d.saut(28); d.texte(40, "Une page de préparation par entretien suit, dans cet ordre : date d'abord, puis clôture de la campagne.", 9, false, COULEURS.gris);
  d.saut(12); d.texte(40, "Confidentiel : ne transmets pas ce document à la personne évaluée.", 9, true, COULEURS.rouge);

  // ---- Une page par entretien ----
  for (const e of ordre) {
    d.nouvellePage();
    const cx = date(e);
    d.fondRvb(0, 764, 595, 78, COULEURS.fonce); d.fondRvb(0, 760, 595, 4, COULEURS.indigo);
    d.y = 812; d.texte(40, couper(e.evalue.nom, 40)[0], 17, true, COULEURS.blanc);
    d.y = 792; d.texte(40, couper(e.evalue.poste, 60)[0], 11, false, COULEURS.doux);
    d.y = 774; d.texte(40, e.campagne.nom, 9, true, COULEURS.doux);
    d.y = 812; d.texte(400, `Clôture : ${dateFr(e.campagne.dateCloture)}`, 9, true, COULEURS.doux);
    d.y = 740;
    d.texte(40, `Statut : ${e.statutLibelle}`, 10, true, COULEURS.fonce);
    d.saut(15); d.texte(40, "Date de l'entretien :", 10, true);
    d.texte(150, cx ? jourFr(cx) : "à planifier (propose des créneaux depuis l'entretien)", 10, !cx);
    const k = e.kit;
    if (k?.precedent) {
      d.saut(15); d.texte(40, "Dernier entretien signé :", 10, true); d.texte(165, `${k.precedent.campagne}, le ${dateFr(k.precedent.signeLe.slice(0, 10))}`, 10);
      const sh = k.precedent.souhaits;
      if (sh?.type) { d.saut(15); d.texte(40, "Souhait exprimé :", 10, true); d.texte(140, `${TYPES_SOUHAIT[sh.type]}${sh.horizon ? `, ${HORIZONS_SOUHAIT[sh.horizon]}` : ""}${sh.poste ? ` · poste visé : ${sh.poste}` : ""}`.slice(0, 90), 10); }
    }
    // Objectifs : tableau avec barre d'avancement
    d.saut(8); d.titre("Objectifs de l'année");
    const obj = e.objectifsAnnuel ?? (k?.objectifs ?? []).map((o) => ({ ...o, poids: 0, mode: "qualitatif" as const, cible: null, realise: null, unite: null }));
    if (obj.length === 0) d.paragraphe("Aucun objectif signé pour cette personne.", 40, 95, 10);
    else {
      d.saut(8); d.place(20); d.saut(10);
      d.texte(40, "Objectif", 8, true); d.texte(250, "Poids", 8, true); d.texte(290, "Réalisé / cible", 8, true); d.texte(375, "Avancement", 8, true); d.texte(500, "Échéance", 8, true);
      for (const o of obj) {
        d.place(28); d.saut(16);
        d.texte(40, couper(o.intitule, 38)[0], 9, true);
        d.texte(250, o.poids ? `${o.poids} %` : "—", 9);
        d.texte(290, o.mode === "chiffre" && o.cible !== null ? `${o.realise ?? 0} / ${o.cible} ${o.unite ?? ""}`.trim() : o.mode === "etapes" ? "par étapes" : "qualitatif", 8);
        const pct = Math.max(0, Math.min(100, o.pct));
        d.fondRvb(375, d.y - 1, 80, 8, COULEURS.doux); d.fondRvb(375, d.y - 1, (80 * pct) / 100, 8, pct >= 100 ? COULEURS.vert : COULEURS.indigo);
        d.texte(460, `${o.pct} %`, 9, true);
        d.texte(500, o.echeance ? dateFr(o.echeance) : "—", 8);
        d.saut(4); d.ligneH(0.3);
      }
    }
    // Compétences à cocher
    if (k?.competencesPoste.length) {
      d.saut(6); d.titre("Compétences du poste à évoquer");
      for (const c of k.competencesPoste.slice(0, 8)) { d.place(16); d.saut(15); d.caseACocher(42, d.y - 1); d.texte(58, couper(c, 90)[0], 10); }
    }
    // Points à aborder
    d.saut(6); d.titre("Points à aborder");
    POINTS_A_ABORDER.forEach((p, i) => { d.place(16); d.saut(15); d.texte(42, `${i + 1}.`, 10, true); d.texte(58, p, 9); });
    // Notes et actions
    d.saut(8); d.titre("Mes notes et décisions");
    for (let i = 0; i < 8; i++) { d.place(24); d.saut(24); d.ligneH(0.25); }
    d.saut(12); d.place(18); d.texte(40, "Actions convenues (qui, quoi, pour quand) :", 9, true);
    for (let i = 0; i < 3; i++) { d.place(20); d.saut(20); d.ligneH(0.25); }
  }
  return assembler(d.pages);
}

export async function donneesPreparation(ctx: CtxRec): Promise<{ statut: "ok"; fiches: EntretienVue[] } | { statut: "refuse" }> {
  const liste = await listeEntretiens(ctx, "a_realiser");
  if (liste.statut !== "ok") return { statut: "refuse" };
  const ouverts = liste.lignes.filter((l) => l.statut === "brouillon" || l.statut === "en_cours" || l.statut === "soumis").slice(0, 40);
  const fiches: EntretienVue[] = [];
  for (const l of ouverts) {
    const f = await ficheEntretien(ctx, l.id);
    if (f.statut === "ok" && f.entretien.role === "evaluateur") fiches.push(f.entretien);
  }
  return { statut: "ok", fiches };
}
