/**
 * D-645 (RG-PA-BIB-07, 08) : fabrication des fichiers de la bibliothèque (PDF d'un rapport, PDF ou Excel d'un pack). SERVEUR UNIQUEMENT.
 * RH_ADMIN en vue RH seulement : chaque rapport passe par `executerRapport` (refus neutre tracé, seuils de confidentialité). Le navigateur n'envoie que des CODES
 * (pack, format, service) relus ici ; le fichier est fabriqué en mémoire puis renvoyé, jamais conservé.
 */
import { construireXlsx } from "@/lib/export/xlsx";
import { dateFr } from "@/lib/recrutement/regles";
import { echec, refuse, type CtxRec, type Echec, type Refus } from "@/lib/recrutement/contexte";
import { pdfRapports } from "./bibliotheque-pdf";
import { entreeParTriplet, entreeRapportParCode, feuillesPack, packParCode, type RapportDuPack } from "./bibliotheque-regles";
import { DIRECTIONS } from "./effectifs";
import { executerRapport } from "./rapports";

export type FichierBib = { statut: "ok"; nomFichier: string; mime: string; base64: string };
const MIME = { pdf: "application/pdf", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" } as const;
const base64 = (o: Uint8Array) => Buffer.from(o).toString("base64");
const slug = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** PDF d'un seul rapport (page « rapport » de la bibliothèque). Mêmes filtres que l'écran. */
export async function pdfUnRapport(ctx: CtxRec, brut: { jeu?: unknown; dimension?: unknown; mesure?: unknown; du?: unknown; au?: unknown; service?: unknown }): Promise<FichierBib | Refus | Echec> {
  const r = await executerRapport(ctx, brut);
  if (r.statut !== "ok") return r;
  const e = entreeParTriplet(String(brut.jeu), String(brut.dimension), String(brut.mesure));
  const titre = e?.titre ?? `${r.rapport.libelleMesure} par ${r.rapport.libelleDimension.toLowerCase()}`;
  const octets = pdfRapports(titre, `People analytics · édité le ${dateFr(ctx.dateRef)}`, [], [{ titre, question: e?.question, rapport: r.rapport }]);
  return { statut: "ok", nomFichier: `rapport-${slug(titre)}.pdf`, mime: MIME.pdf, base64: base64(octets) };
}

/** PDF ou Excel d'un pack : tous les rapports sont calculés avec les mêmes droits ; au moindre refus, aucun fichier. */
export async function produirePack(ctx: CtxRec, brut: { pack?: unknown; format?: unknown; service?: unknown }): Promise<FichierBib | Refus | Echec> {
  if (!ctx.estRh) return refuse;
  const pack = typeof brut.pack === "string" ? packParCode(brut.pack) : undefined;
  const format = brut.format === "xlsx" ? "xlsx" : brut.format === "pdf" ? "pdf" : null;
  if (!pack || !format) return echec("REC_VALIDATION", { message: "Choisis un pack et un format de la liste." });
  const svc = typeof brut.service === "string" ? DIRECTIONS.find((d) => d.code === brut.service) : undefined;
  const sorties: RapportDuPack[] = [];
  for (const code of pack.rapports) {
    const entree = entreeRapportParCode(code);
    if (!entree) continue;
    const r = await executerRapport(ctx, { jeu: entree.jeu, dimension: entree.dimension, mesure: entree.mesure, service: svc?.code });
    if (r.statut !== "ok") return r;
    sorties.push({ entree, rapport: r.rapport });
  }
  const infos: [string, string][] = [["Destinataire", pack.destinataire], ["Édité le", dateFr(ctx.dateRef)], ["Périmètre", svc ? `Service : ${svc.libelle}` : "Toute l'entreprise"]];
  const nomFichier = `${slug(pack.titre)}-${ctx.dateRef}.${format}`;
  const octets = format === "pdf"
    ? pdfRapports(pack.titre, `${pack.description} Édité le ${dateFr(ctx.dateRef)}.`, [`Destinataire : ${pack.destinataire}`, `Périmètre : ${svc ? `service ${svc.libelle}` : "toute l'entreprise"}`], sorties.map((s) => ({ titre: s.entree.titre, question: s.entree.question, rapport: s.rapport })))
    : construireXlsx(feuillesPack(pack.titre, sorties, infos));
  return { statut: "ok", nomFichier, mime: MIME[format], base64: base64(octets) };
}
