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
import { calibrer, classer, departager, jetons, memeMot, SEUIL, SEUIL_PRECISION, type Candidat } from "./comprehension";
import { contientRadical, mots } from "./normalisation";
import { CONVERSATION, type PhraseConv } from "./conversation";
import { TOUTES_FICHES, formulationsMoteur } from "./catalogue";
import { choisir, type Fiche } from "./fiches";
import { rechercherContenu } from "./recherche-contenu";
import { SUJETS_IDENTITE, type SujetIdentite } from "./identite";
import { estAutorisee, scoreIntention, type Intention } from "./intentions";
import type { ProfilAssistant, VueAssistant } from "./types";

/** Seuil des petites phrases : plus strict que celui des sujets (« merci » ne doit pas capter « merci, comment faire une demande d'absence ? »). */
export const SEUIL_CONVERSATION = 0.85;
/** D-660 : tournures d'une question d'explication (comment, pourquoi, c'est quoi, où mettre/trouver, je veux/dois + verbe) et seuil de proximité d'une fiche pour l'emporter sur une intention de données. */
const QUESTION_EXPLICATION = /^\s*(comment|pourquoi|c ?est quoi|qu ?est[- ]ce|que (?:se passe|signifie|veut)|a quoi serv|quelle est la (?:duree|difference)|ou (?:je |est |sont |mettre|trouver|voir|puis|peut|faire)|je (?:veux|voudrais|souhaite|dois|cherche a)|j ai (?:recrute|embauche)|en tant que|peut[- ]on|combien de temps)/;
const SEUIL_EXPLICATION = 0.6;
const SEUIL_EXPLICATION_FAIBLE = 0.4;
const SEUIL_EXPLICATION_FORT = 0.85;
const sansAccent = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/['’]/g, " ");

export type Compris =
  | { type: "fiche"; fiche: Fiche }
  | { type: "intention"; intention: Intention }
  | { type: "conversation"; phrase: PhraseConv }
  | { type: "identite"; sujet: SujetIdentite; tiers: boolean }
  | { type: "precision"; choix: [Fiche, Fiche] };

type Sujet = { k: "fiche"; fiche: Fiche } | { k: "identite"; sujet: SujetIdentite };

const CANDIDATS: Candidat<Sujet>[] = [
  ...TOUTES_FICHES.map((fiche): Candidat<Sujet> => ({ valeur: { k: "fiche", fiche }, formulations: formulationsMoteur(fiche) })),
  ...SUJETS_IDENTITE.map((sujet): Candidat<Sujet> => ({ valeur: { k: "identite", sujet }, formulations: [sujet.exemple, ...sujet.formulations] })),
];
/** D-660 : poids des mots calculés sur toutes les formulations des sujets (pas sur les petites phrases). */
calibrer(CANDIDATS.flatMap((c) => c.formulations.map((f) => jetons(f))));
/** D-660 : à proximité égale, un sujet précis (J-REC-07…) l'emporte sur une fiche générale du lot D-091 (FICHE_xx) : elle perd 5 % de score. */
function classerSujets(texte: string, candidats: readonly Candidat<Sujet>[]) {
  return classer(texte, candidats)
    .map((c) => (c.valeur.k === "fiche" && c.valeur.fiche.code.startsWith("FICHE_") ? { ...c, score: c.score * 0.95 } : c))
    .sort((a, b) => b.score - a.score);
}
const CANDIDATS_CONV: Candidat<PhraseConv>[] = CONVERSATION.map((p) => ({ valeur: p, formulations: p.formulations }));

/** Mots de la question qu'aucune formulation du sujet ne contient : un nom, un numéro, une précision que le sujet ne prévoit pas. */
function motsEnTrop(texte: string, sujet: SujetIdentite): string[] {
  const voulus = [sujet.exemple, ...sujet.formulations].flatMap((f) => jetons(f));
  return jetons(texte).filter((m) => !voulus.some((v) => memeMot(m, v)));
}
/** « n+2 », « n2 » : la question du manager du manager (J-ID-03, retirée) ne reçoit jamais de réponse. */
const NIVEAU_DEUX = /\bn\s*\+?\s*2\b|\bmanager de mon manager\b|\bresponsable de mon responsable\b/i;
const AVEC_NUMERO = /\d{3,}/;

/** D-660 : recherche par contenu (mots rares de la question) ; une fiche nette, ou une précision à deux choix, sinon rien. */
const SEUIL_CONTENU = 0.3;
const ECART_CONTENU = 0.07;
export function parContenu(texte: string, profil: ProfilAssistant, vue: VueAssistant, seuil = SEUIL_CONTENU): Compris | null {
  // un prénom et un nom (« Jean Inconnu ») désignent une personne, pas un sujet : jamais de réponse par mots rares
  if (/\p{Lu}\p{Ll}+\s+\p{Lu}[\p{Ll}-]+/u.test(texte.slice(1))) return null;
  const bons = rechercherContenu(texte).filter((x) => x.score >= seuil);
  const [un, deux] = bons;
  if (!un) return null;
  // hors rôle : la fiche reste la première trouvée (réponse neutre du serveur), jamais une autre fiche à la place
  if (!deux || un.score - deux.score >= ECART_CONTENU || !estAutorisee(un.fiche, profil, vue) || !estAutorisee(deux.fiche, profil, vue)) return { type: "fiche", fiche: un.fiche };
  return { type: "precision", choix: [un.fiche, deux.fiche] };
}

function comprendreBase(texte: string, profil: ProfilAssistant, vue: VueAssistant): Compris | null {
  // 1. petites phrases
  const conv = classer(texte, CANDIDATS_CONV)[0];
  if (conv && conv.score >= SEUIL_CONVERSATION) return { type: "conversation", phrase: conv.valeur };

  // 2. radicaux (lot D-091)
  const k = choisir(texte);
  if (k?.type === "fiche") {
    // D-660 : une fiche des radicaux (lot D-091) ne masque pas un sujet nettement plus proche (« refuser un candidat » n'est pas « avancer un candidat »)
    const cl = classerSujets(texte, CANDIDATS.filter((x) => x.valeur.k === "fiche"));
    const mien = cl.find((x) => x.valeur.k === "fiche" && x.valeur.fiche === k.fiche)?.score ?? 0;
    const top = cl[0];
    if (top && top.valeur.k === "fiche" && top.valeur.fiche !== k.fiche && top.score >= 0.8 && top.score - mien >= 0.15 && estAutorisee(top.valeur.fiche, profil, vue)) return { type: "fiche", fiche: top.valeur.fiche };
    return k;
  }
  const intention = scoreIntention(texte);
  // D-660 : une question « comment faire / c'est quoi / où mettre… » est une explication : une fiche proche l'emporte sur une intention de DONNÉES
  // (« Comment annuler une offre ? » ne doit pas lister les recrutements en cours). Une intention reconnue sur UN seul mot (« candidat », « offre »)
  // est une donnée faible : une fiche à demi proche suffit, et sans fiche on ne répond pas par une liste de données.
  if (k?.type === "intention" && intention && QUESTION_EXPLICATION.test(sansAccent(texte))) {
    const faible = intention.score < 2;
    // intention forte (deux mots de données) : seule une fiche presque identique à la question l'emporte (« Comment faire mon entretien ? » reste une donnée)
    const seuil = faible ? SEUIL_EXPLICATION_FAIBLE : SEUIL_EXPLICATION_FORT;
    const cl = classerSujets(texte, CANDIDATS.filter((x) => x.valeur.k === "fiche"));
    const [un, deux] = cl;
    if (un && un.valeur.k === "fiche" && un.score >= seuil) {
      const egal = !!deux && deux.valeur.k === "fiche" && deux.score >= seuil && un.score - deux.score <= 0.04;
      if (egal && faible && deux.valeur.k === "fiche" && estAutorisee(un.valeur.fiche, profil, vue) && estAutorisee(deux.valeur.fiche, profil, vue)) return { type: "precision", choix: [un.valeur.fiche, deux.valeur.fiche] };
      // égalité sur une intention forte : comportement d'origine (la suite du moteur décide)
      if (!egal || faible) return { type: "fiche", fiche: un.valeur.fiche };
    }
    if (faible && (intention.i.code === "CANDIDATS_ATTENTE_ENTRETIEN" || intention.i.code === "RECRUTEMENTS_EN_COURS")) return parContenu(texte, profil, vue);
  }
  // D-660 : une intention sur un seul mot de données (« candidat », « offre ») ne capte pas une question dont une fiche partage nettement plus de contenu
  if (k?.type === "intention" && intention && intention.score < 2 && !QUESTION_EXPLICATION.test(sansAccent(texte)) && (intention.i.code === "CANDIDATS_ATTENTE_ENTRETIEN" || intention.i.code === "RECRUTEMENTS_EN_COURS")) {
    const proche = classerSujets(texte, CANDIDATS.filter((x) => x.valeur.k === "fiche"))[0];
    const c = !proche || proche.score < SEUIL_EXPLICATION ? parContenu(texte, profil, vue, 0.5) : null;
    if (c?.type === "fiche" && DOMAINE.test(c.fiche.code)) return c;
  }
  if (k?.type === "intention" && intention && intention.score >= 2) return k;

  // 3. proximité
  const retenir = (s: Sujet) => s.k === "fiche" && estAutorisee(s.fiche, profil, vue);
  // une fiche qui déclare des radicaux « sauf » (« Combien de RTT puis-je poser ? » reste une question de solde) n'est jamais proposée quand ils apparaissent
  const m = mots(texte);
  const ouverts = CANDIDATS.filter((x) => x.valeur.k !== "fiche" || !x.valeur.fiche.sauf?.some((r) => contientRadical(m, r)));
  const d = departager(classerSujets(texte, ouverts), retenir);
  if (d.type === "sujet" && !(k?.type === "intention" && d.score < (intention && intention.score < 2 ? SEUIL_EXPLICATION : SEUIL))) {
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

/**
 * D-660 : arbitrage Recrutement / Onboarding / Offboarding. Les deux mesures (proximité de la phrase entière, mots rares de la question dans le contenu des fiches)
 * sont additionnées ; quand la meilleure fiche est de ces modules, elle remplace un résultat peu sûr (rien, précision, fiche voisine moins proche).
 * Une fiche presque identique à la question (proximité ≥ 0,9), une donnée forte, une petite phrase ou une identité ne bougent jamais.
 */
const POIDS_CONTENU = 0.4;
const DOMAINE = /^(J-REC|J-ONB|J-OFF|FICHE_01$|FICHE_13$|FICHE_21$)/;
const ECART_ARBITRAGE = 0.08;
export function comprendre(texte: string, profil: ProfilAssistant, vue: VueAssistant): Compris | null {
  const base = comprendreBase(texte, profil, vue);
  if (base && base.type !== "fiche" && base.type !== "precision" && !(base.type === "intention")) return base;
  if (base?.type === "intention" && ((scoreIntention(texte)?.score ?? 0) >= 2 || (base.intention.code !== "CANDIDATS_ATTENTE_ENTRETIEN" && base.intention.code !== "RECRUTEMENTS_EN_COURS"))) return base;
  if (/\p{Lu}\p{Ll}+\s+\p{Lu}[\p{Ll}-]+/u.test(texte.slice(1))) return base;
  const ouvertes = CANDIDATS.filter((x) => x.valeur.k === "fiche");
  const prox = new Map(classer(texte, ouvertes).map((x) => [(x.valeur as { fiche: Fiche }).fiche.code, x.score] as const));
  if (base?.type === "fiche" && (prox.get(base.fiche.code) ?? 0) >= 0.9) return base;
  const contenu = new Map(rechercherContenu(texte).map((x) => [x.fiche.code, x.score] as const));
  const fusion = [...new Set([...prox.keys(), ...contenu.keys()])]
    .map((code) => [code, (1 - POIDS_CONTENU) * (prox.get(code) ?? 0) + POIDS_CONTENU * (contenu.get(code) ?? 0)] as const)
    .sort((a, b) => b[1] - a[1]);
  const [premier, second] = fusion;
  // sans appui dans le contenu (au moins deux mots rares en commun), la proximité seule a déjà décidé : on ne change rien
  if (!premier || !DOMAINE.test(premier[0]) || premier[1] < 0.3 || (contenu.get(premier[0]) ?? 0) < 0.2) return base;
  const fiche = (code: string) => TOUTES_FICHES.find((f) => f.code === code)!;
  if (base?.type === "fiche") {
    if (base.fiche.code === premier[0]) return base;
    const sien = fusion.find((x) => x[0] === base.fiche.code)?.[1] ?? 0;
    return premier[1] - sien >= ECART_ARBITRAGE ? { type: "fiche", fiche: fiche(premier[0]) } : base;
  }
  if (!second || premier[1] - second[1] >= ECART_ARBITRAGE || !DOMAINE.test(second[0]) || !estAutorisee(fiche(premier[0]), profil, vue) || !estAutorisee(fiche(second[0]), profil, vue)) {
    return { type: "fiche", fiche: fiche(premier[0]) };
  }
  return { type: "precision", choix: [fiche(premier[0]), fiche(second[0])] };
}
