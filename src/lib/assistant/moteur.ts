/**
 * Moteur de choix de Jules (chantier D-099) : de la phrase tapée au sujet. Aucune lecture de donnée, aucune IA, aucun hasard.
 * Ordre :
 *  1. petites phrases (salutations, merci, au revoir…) : seulement si la phrase est presque exactement l'une d'elles ;
 *  2. choix par radicaux du lot D-091 (fiches précises, intentions de données) : inchangé, c'est lui qui garde toutes les anciennes questions ;
 *  3. sinon, proximité avec les formulations de tous les sujets (fautes de frappe et synonymes) : un sujet net, ou une question de précision à deux choix.
 * Une intention de données reconnue sur UN seul radical (« solde », « offre », « candidat »…) cède la place à un sujet net : « Où voir mon solde ? »
 * explique, « Combien de jours me reste-t-il ? » lit le solde.
 * Une question d'identité qui nomme quelqu'un d'autre (mot en trop, numéro) donne la réponse neutre commune.
 */
import { classer, departager, jetons, memeMot, SEUIL, SEUIL_PRECISION, type Candidat } from "./comprehension";
import { contientRadical, mots } from "./normalisation";
import { CONVERSATION, type PhraseConv } from "./conversation";
import { TOUTES_FICHES, formulationsDe } from "./catalogue";
import { choisir, type Fiche } from "./fiches";
import { SUJETS_IDENTITE, type SujetIdentite } from "./identite";
import { estAutorisee, scoreIntention, type Intention } from "./intentions";
import type { ProfilAssistant, VueAssistant } from "./types";

/** Seuil des petites phrases : plus strict que celui des sujets (« merci » ne doit pas capter « merci, comment faire une demande d'absence ? »). */
export const SEUIL_CONVERSATION = 0.85;

export type Compris =
  | { type: "fiche"; fiche: Fiche }
  | { type: "intention"; intention: Intention }
  | { type: "conversation"; phrase: PhraseConv }
  | { type: "identite"; sujet: SujetIdentite; tiers: boolean }
  | { type: "precision"; choix: [Fiche, Fiche] };

type Sujet = { k: "fiche"; fiche: Fiche } | { k: "identite"; sujet: SujetIdentite };

const CANDIDATS: Candidat<Sujet>[] = [
  ...TOUTES_FICHES.map((fiche): Candidat<Sujet> => ({ valeur: { k: "fiche", fiche }, formulations: formulationsDe(fiche) })),
  ...SUJETS_IDENTITE.map((sujet): Candidat<Sujet> => ({ valeur: { k: "identite", sujet }, formulations: [sujet.exemple, ...sujet.formulations] })),
];
const CANDIDATS_CONV: Candidat<PhraseConv>[] = CONVERSATION.map((p) => ({ valeur: p, formulations: p.formulations }));

/** Mots de la question qu'aucune formulation du sujet ne contient : un nom, un numéro, une précision que le sujet ne prévoit pas. */
function motsEnTrop(texte: string, sujet: SujetIdentite): string[] {
  const voulus = [sujet.exemple, ...sujet.formulations].flatMap((f) => jetons(f));
  return jetons(texte).filter((m) => !voulus.some((v) => memeMot(m, v)));
}
/** « n+2 », « n2 » : la question du manager du manager (J-ID-03, retirée) ne reçoit jamais de réponse. */
const NIVEAU_DEUX = /\bn\s*\+?\s*2\b|\bmanager de mon manager\b|\bresponsable de mon responsable\b/i;
const AVEC_NUMERO = /\d{3,}/;

export function comprendre(texte: string, profil: ProfilAssistant, vue: VueAssistant): Compris | null {
  // 1. petites phrases
  const conv = classer(texte, CANDIDATS_CONV)[0];
  if (conv && conv.score >= SEUIL_CONVERSATION) return { type: "conversation", phrase: conv.valeur };

  // 2. radicaux (lot D-091)
  const k = choisir(texte);
  if (k?.type === "fiche") return k;
  const intention = scoreIntention(texte);
  if (k?.type === "intention" && intention && intention.score >= 2) return k;

  // 3. proximité
  const retenir = (s: Sujet) => s.k === "fiche" && estAutorisee(s.fiche, profil, vue);
  // une fiche qui déclare des radicaux « sauf » (« Combien de RTT puis-je poser ? » reste une question de solde) n'est jamais proposée quand ils apparaissent
  const m = mots(texte);
  const ouverts = CANDIDATS.filter((x) => x.valeur.k !== "fiche" || !x.valeur.fiche.sauf?.some((r) => contientRadical(m, r)));
  const d = departager(classer(texte, ouverts), retenir);
  if (d.type === "sujet" && !(k?.type === "intention" && d.score < SEUIL)) {
    const s = d.valeur;
    if (s.k === "fiche") return { type: "fiche", fiche: s.fiche };
    const tiers = motsEnTrop(texte, s.sujet).length > 0 || NIVEAU_DEUX.test(texte) || AVEC_NUMERO.test(texte);
    return { type: "identite", sujet: s.sujet, tiers };
  }
  if (k) return k;
  // question d'identité qui déborde (« Dans quel service est Untel ? ») : la même réponse neutre, jamais une réponse sur quelqu'un d'autre
  const proche = classer(texte, ouverts)[0];
  if (proche && proche.valeur.k === "identite" && proche.score >= SEUIL_PRECISION) return { type: "identite", sujet: proche.valeur.sujet, tiers: true };
  if (NIVEAU_DEUX.test(texte)) return { type: "identite", sujet: SUJETS_IDENTITE[0], tiers: true };
  if (d.type === "precision") {
    const [a, b] = d.choix;
    if (a.k === "fiche" && b.k === "fiche") return { type: "precision", choix: [a.fiche, b.fiche] };
  }
  return null;
}
