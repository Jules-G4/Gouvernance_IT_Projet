/**
 * Jules expert Recrutement (L3, D-467) : calculs PURS des réponses sur une offre ou un candidat (aucun accès aux données, aucun Next.js).
 * Garde-fous (docs/produit/jules-expert-plan.md §5) : le texte tapé ne sert qu'à CHOISIR une offre ou une carte parmi celles que la personne voit déjà
 * à l'écran (périmètre calculé par les services) ; jamais de note, d'avis détaillé, de motif de refus ni de coordonnées ; aucune décision ni refus
 * automatique ; la recommandation s'appuie UNIQUEMENT sur la correspondance des compétences (D-179, RG-REC-27) et reste une aide au tri.
 * Règles reprises : RG-REC-09 (étapes), RG-REC-116 (jours dans l'étape, seuils SEUILS_ETAPE), RG-REC-118 (avis comptés, jamais agrégés), D-351 (prochaine étape).
 */
import { jetons, memeMot } from "./comprehension";
import { prochaineEtape } from "@/lib/recrutement/prochaine-etape";
import { SEUILS_ETAPE, TYPES_ENTRETIEN, estActive, type Colonne } from "@/lib/recrutement/regles";
import { datesDansLaPhrase } from "./prefill-regles";
import type { ActionJules, CarteSuivi, ChoixJules, FicheResume, OffreSuivi } from "./types";

/** Réponses au plus longues : cinq lignes de diagnostic, trois candidats recommandés (une aide, pas un classement complet). */
export const MAX_DIAG = 5;
export const MAX_RECO = 3;

const pluriel = (n: number, un: string, plus: string) => `${n} ${n > 1 ? plus : un}`;
const complet = (c: CarteSuivi) => `${c.prenom} ${c.nom}`;

/** Mots qui font chercher une offre ou une personne parmi celles de l'écran. Sans l'un d'eux, aucune donnée n'est lue (coût et vie privée). */
const DECLENCHEURS = ["offre", "poste", "candidat", "candidature", "etat", "statut", "fiche", "profil", "dossier", "ouvr", "montr", "conseil", "recommand", "meilleur", "avis", "bloqu", "retard", "avancement", "point", "situation", "aller", "voir", "trier", "tri", "cv", "entretien", "qui"];
/** Une question « comment… » est une explication (fiches de Jules) : on ne cherche pas de nom. */
const EXPLICATION = /^\s*(comment|pourquoi je ne|ou voir|ou trouver)\b/i;

/** « Où en est … » : « ou » et « en » sont des mots vides pour le moteur, la tournure est donc reconnue sur le texte. */
const OU_EN_EST = /\bou\s+en\s+(est|sont)\b/;
/** D-640 : numéros automatiques OFF-2026-0001 (offre) et CAN-2026-0001 (candidature), insensibles à la casse. */
export const NUMERO = /\b(OFF|CAN)-(\d{4})-(\d{4,})\b/i;
export const numeroDans = (texte: string): { genre: "OFF" | "CAN"; numero: string } | null => {
  const m = NUMERO.exec(texte);
  return m ? { genre: m[1].toUpperCase() as "OFF" | "CAN", numero: `${m[1].toUpperCase()}-${m[2]}-${m[3]}` } : null;
};
/** D-640 : « J'ai recruté X, je veux l'intégrer » : l'intégration d'un candidat recruté, jamais l'ouverture d'une offre. */
export function veutIntegrer(texte: string): boolean {
  const b = texte.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  return /\b(integr|embauch|j ai recrute|j'ai recrute|ai recrute|on a recrute|nous avons recrute|recrute\w* (?:sur|pour)|creer le collaborateur|creer son compte|creer sa fiche)/.test(b);
}
export function declencheRecrutement(texte: string): boolean {
  const brut = texte.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  if (numeroDans(texte)) return true;
  if (EXPLICATION.test(brut)) return false;
  if (OU_EN_EST.test(brut)) return true;
  const m = jetons(texte);
  return DECLENCHEURS.some((d) => (d.length <= 3 ? m.includes(d) : m.some((x) => x.startsWith(d))));
}
const VEUT_CONSEIL = ["conseil", "recommand", "meilleur", "profil", "trier", "tri", "avis", "shortlist", "priorit"];
export const veutUneRecommandation = (texte: string): boolean => { const m = jetons(texte); return VEUT_CONSEIL.some((d) => m.some((x) => x.startsWith(d))); };

/** Mots d\u2019un intitulé ou d\u2019un nom (une lettre seule, comme le « e » de « Chargé(e) », est ignorée). */
const motsCles = (t: string) => jetons(t).filter((x) => x.length > 1);
const tousPresents = (voulus: string[], presents: string[]) => voulus.length > 0 && voulus.every((v) => presents.includes(v));

export type Cible =
  | { genre: "candidat"; offre: OffreSuivi; carte: CarteSuivi }
  | { genre: "offre"; offre: OffreSuivi }
  | { genre: "ambigu"; lignes: string[]; choix: ChoixJules[] };

/**
 * Choisit la cible dans le périmètre : une personne (prénom ET nom présents dans la question) l'emporte sur une offre (tous les mots de l'intitulé présents,
 * l'intitulé le plus long gagne). Plusieurs cibles possibles : « ambigu » avec au plus trois lignes (jamais de choix au hasard). Aucune : null.
 */
export function choisirCible(texte: string, offres: readonly OffreSuivi[]): Cible | null {
  const q = jetons(texte);
  // D-640 : un numéro automatique désigne une offre ou une candidature sans ambiguïté
  const num = numeroDans(texte);
  if (num) {
    const cible = (n: string | null | undefined) => (n ?? "").toUpperCase() === num.numero;
    if (num.genre === "OFF") { const o = offres.find((x) => cible(x.numero)); return o ? { genre: "offre", offre: o } : null; }
    for (const o of offres) { const c = o.cartes.find((x) => cible(x.numero)); if (c) return { genre: "candidat", offre: o, carte: c }; }
    return null;
  }
  let personnes: { offre: OffreSuivi; carte: CarteSuivi }[] = [];
  for (const o of offres) for (const c of o.cartes) if (tousPresents(motsCles(`${c.prenom} ${c.nom}`), q)) personnes.push({ offre: o, carte: c });
  // D-640 : « Elsa Payan Juriste contrat » : l'intitulé (même partiel, un mot de plus de 3 lettres) départage les offres d'une même personne
  if (personnes.length > 1) {
    const avecOffre = personnes.filter((p) => { const m = motsCles(p.offre.intitule).filter((x) => x.length > 3); return m.length > 0 && m.some((x) => q.some((y) => memeMot(x, y))); });
    if (avecOffre.length >= 1 && avecOffre.length < personnes.length) personnes = avecOffre;
  }
  if (personnes.length === 1) return { genre: "candidat", ...personnes[0] };
  if (personnes.length > 1) {
    const p3 = personnes.slice(0, 4);
    return { genre: "ambigu", lignes: p3.map((p) => `${complet(p.carte)} : offre « ${p.offre.intitule} »`),
      choix: p3.map((p) => ({ libelle: `${complet(p.carte)} · ${p.offre.intitule}`, question: `Où en est ${complet(p.carte)} sur l'offre ${p.offre.intitule} ?` })) };
  }
  const trouvees = offres.map((o) => ({ o, mots: motsCles(o.intitule) })).filter((x) => tousPresents(x.mots, q));
  if (trouvees.length === 0) return null;
  const max = Math.max(...trouvees.map((x) => x.mots.length));
  const meilleures = trouvees.filter((x) => x.mots.length === max);
  if (meilleures.length === 1) return { genre: "offre", offre: meilleures[0].o };
  const m4 = meilleures.slice(0, 4);
  return { genre: "ambigu", lignes: m4.map((x) => `Offre « ${x.o.intitule} »`), choix: m4.map((x) => ({ libelle: x.o.intitule, question: `Où en est l'offre ${x.o.intitule} ?` })) };
}

/** D-640 : « cette offre », « mon candidat » sans nom : Jules doit demander de laquelle il s'agit. */
export const parleSansNommer = (texte: string): "offre" | "candidat" | null => {
  const b = texte.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  if (/\b(cette|mon|ma|l|la|notre|une)\s*(offre|annonce)\b/.test(b) && !/\b(creer|nouvelle|ouvrir|publier)\b/.test(b)) return "offre";
  if (/\b(ce|cet|mon|le|un|notre)\s+(candidat)\b|\b(cette|ma|la)\s+candidature\b/.test(b)) return "candidat";
  return null;
};
/** D-640 : les offres du périmètre proposées en choix (au plus six, les plus actives d'abord). */
export function choixOffres(offres: readonly OffreSuivi[]): ChoixJules[] {
  return [...offres].sort((a, b) => b.cartes.length - a.cartes.length).slice(0, 6).map((o) => ({ libelle: o.intitule, question: `Où en est l'offre ${o.intitule} ?` }));
}

/** Adresse de la fiche candidat sur l'écran de l'offre (le paramètre `fiche` est relu par le serveur : droit par offre et par carte). */
export const hrefCandidat = (o: OffreSuivi, c: CarteSuivi) => `/recrutement/offres/${o.id}?fiche=${c.id}`;
export const hrefOffre = (o: OffreSuivi) => `/recrutement/offres/${o.id}`;

const enRetard = (c: CarteSuivi): boolean => {
  const seuil = SEUILS_ETAPE[c.colonne];
  return seuil !== undefined && c.joursEtape !== null && c.joursEtape > seuil;
};

/** « Où en est cette personne ? » : étape, ancienneté dans l'étape, prochaine étape, pièces et entretiens (comptes seulement). */
export function reponseCandidat(c: CarteSuivi, offre: OffreSuivi, f: FicheResume | null, estRh: boolean): { texte: string; lignes: string[] } {
  const etape = c.colonne === "Refusé" ? "refusée" : c.colonne === "Intégré" ? "intégrée" : `à l'étape « ${c.colonne} »`;
  const depuis = c.joursEtape !== null && estActive(c.colonne) ? ` depuis ${pluriel(c.joursEtape, "jour", "jours")}` : "";
  const retard = enRetard(c) ? ` (au-delà du seuil de ${SEUILS_ETAPE[c.colonne]} jours : à traiter)` : "";
  const lignes: string[] = [`Offre : ${offre.intitule}`];
  const suite = estActive(c.colonne) ? etapeSuivante(c.colonne, estRh, f) : null;
  if (suite) lignes.push(`Prochaine étape : ${suite}`);
  if (c.correspondance !== null) lignes.push(`Correspondance des compétences avec l'offre : ${c.correspondance} % (aide à la lecture, pas une décision)`);
  if (f) {
    lignes.push(f.cv ? "CV : présent" : "CV : absent");
    if (f.entretiensAVenir > 0) lignes.push(`Entretiens à venir : ${f.entretiensAVenir}`);
    if (f.entretiensRealises > 0) lignes.push(`Entretiens réalisés : ${f.entretiensRealises}`);
    if (f.grillesTerminees > 0 || f.grillesEnCours > 0) lignes.push(`Grilles d'entretien : ${f.grillesTerminees} terminée${f.grillesTerminees > 1 ? "s" : ""}, ${f.grillesEnCours} en cours`);
    if (f.criteresNonRemplis > 0) lignes.push(`Critères indispensables non remplis : ${f.criteresNonRemplis} (aide au tri, la décision reste humaine)`);
  }
  if (c.motifAPreciser) lignes.push("Refus : le motif est à préciser sur la fiche");
  return { texte: `${complet(c)} est ${etape}${depuis}${retard}.`, lignes: lignes.slice(0, 10) };
}

/** D-351 adapté : la phrase d'aide de la fiche, avec ce que l'on sait sans lire les entretiens en détail. */
function etapeSuivante(colonne: Colonne, rh: boolean, f: FicheResume | null): string | null {
  return prochaineEtape(colonne, { rh, entretienAVenir: (f?.entretiensAVenir ?? 0) > 0, entretienRealiseSansGrille: !!f && f.entretiensRealises > 0 && f.grillesTerminees === 0 });
}

/** Points d'attention d'une offre, du plus important au moins important (nombres seuls). */
export function pointsOffre(o: OffreSuivi): string[] {
  const p: string[] = [];
  if (o.clotureDepassee) p.push("La date de clôture est dépassée : prolonge ou annule l'offre");
  const actives = o.cartes.filter((c) => estActive(c.colonne));
  const n = (col: Colonne) => actives.filter((c) => c.colonne === col);
  const tard = (col: Colonne) => n(col).filter(enRetard).length;
  if (tard("Nouveau")) p.push(`${pluriel(tard("Nouveau"), "candidature à trier", "candidatures à trier")} depuis plus de ${SEUILS_ETAPE["Nouveau"]} jours`);
  if (tard("Présélectionné")) p.push(`${pluriel(tard("Présélectionné"), "présélectionné sans entretien", "présélectionnés sans entretien")} depuis plus de ${SEUILS_ETAPE["Présélectionné"]} jours`);
  if (tard("Entretien planifié")) p.push(`${pluriel(tard("Entretien planifié"), "candidat", "candidats")} en « Entretien planifié » depuis plus de ${SEUILS_ETAPE["Entretien planifié"]} jours : vérifie les grilles et décide`);
  if (tard("Offre envoyée")) p.push(`${pluriel(tard("Offre envoyée"), "offre envoyée", "offres envoyées")} sans réponse depuis plus de ${SEUILS_ETAPE["Offre envoyée"]} jours : relance le candidat`);
  const ap = o.cartes.filter((c) => c.motifAPreciser).length;
  if (ap) p.push(`${pluriel(ap, "refus au motif à préciser", "refus au motif à préciser")}`);
  const nc = o.cartes.filter((c) => c.nonConsultee).length;
  if (nc) p.push(`${pluriel(nc, "fiche jamais ouverte", "fiches jamais ouvertes")}`);
  if (o.statut === "publiee" && o.cartes.length === 0) p.push("Aucune candidature pour le moment : vérifie la diffusion de l'offre");
  if (o.statut === "brouillon") p.push("L'offre est en brouillon : elle n'est pas encore visible, publie-la quand elle est complète");
  return p;
}

/** « Où en est l'offre X ? » : étapes en nombres, puis points d'attention. */
export function reponseOffre(o: OffreSuivi): { texte: string; lignes: string[] } {
  const etapes = (["Nouveau", "Présélectionné", "Entretien planifié", "Offre envoyée", "Intégré"] as const)
    .map((col) => ({ col, n: o.cartes.filter((c) => c.colonne === col).length })).filter((x) => x.n > 0);
  const resume = etapes.length ? etapes.map((x) => `${x.n} en « ${x.col} »`).join(", ") : "aucune candidature";
  const pts = pointsOffre(o);
  return { texte: `Offre « ${o.intitule} » : ${resume}.${pts.length ? "" : " Rien à signaler."}`, lignes: pts.slice(0, MAX_DIAG) };
}

/** Diagnostic de plusieurs offres : celles qui ont le plus de points d'attention d'abord ; une ligne par offre. */
export function diagnosticOffres(offres: readonly OffreSuivi[]): { texte: string; lignes: string[] } {
  const avec = offres.map((o) => ({ o, p: pointsOffre(o) })).filter((x) => x.p.length > 0).sort((a, b) => b.p.length - a.p.length);
  if (avec.length === 0) return { texte: "Aucune offre en retard ni bloquée : tout est à jour.", lignes: [] };
  const plus = avec.length > MAX_DIAG ? ` (${MAX_DIAG} affichées)` : "";
  return { texte: `${pluriel(avec.length, "offre demande", "offres demandent")} de l'attention${plus}.`, lignes: avec.slice(0, MAX_DIAG).map((x) => `${x.o.intitule} : ${x.p[0]}${x.p.length > 1 ? ` (+${x.p.length - 1})` : ""}`) };
}

/**
 * Recommandation expliquée pour une offre : les trois candidatures actives dont les compétences couvrent le mieux celles de l'offre (D-179). Seul critère,
 * affiché en clair ; aucun refus, aucun classement des autres, jamais d'élément personnel. Sans compétence calculable : on le dit.
 */
export function recommandations(o: OffreSuivi): { texte: string; lignes: string[] } {
  const actives = o.cartes.filter((c) => c.colonne === "Nouveau" || c.colonne === "Présélectionné" || c.colonne === "Entretien planifié");
  const calculables = actives.filter((c) => c.correspondance !== null);
  const AIDE = " C'est une aide au tri fondée sur les seules compétences : la décision reste la tienne.";
  if (actives.length === 0) return { texte: `Aucune candidature à examiner pour « ${o.intitule} » pour le moment.`, lignes: [] };
  if (calculables.length === 0) return { texte: `Je ne peux pas comparer les candidatures de « ${o.intitule} » : l'offre ou les candidats n'ont pas de compétences renseignées. Ouvre la fiche de chaque candidat pour comparer.`, lignes: [] };
  const top = [...calculables].sort((a, b) => (b.correspondance ?? 0) - (a.correspondance ?? 0) || (b.joursEtape ?? 0) - (a.joursEtape ?? 0)).slice(0, MAX_RECO);
  return {
    texte: `Pour « ${o.intitule} », voici les ${top.length > 1 ? `${top.length} profils` : "profil"} dont les compétences couvrent le mieux l'offre.${AIDE}`,
    lignes: top.map((c) => `${complet(c)} : ${c.correspondance} % des compétences demandées couvertes, « ${c.colonne} » depuis ${pluriel(c.joursEtape ?? 0, "jour", "jours")}`),
  };
}

// ---- L7 (D-473) : actions après « Confirmer » ----------------------------------------------------------------------------------------------
/** « Présélectionner » : seul déplacement proposé (Nouveau vers Présélectionné) : ni refus (motif obligatoire), ni offre, ni intégration (RG-REC-12 : service RH). */
export function actionPreselection(c: CarteSuivi, o: OffreSuivi): ActionJules | null {
  if (c.colonne !== "Nouveau" || !o.ouverte) return null;
  return {
    type: "deplacer-candidat", id: c.id, libelle: "Présélectionner", recap: `${complet(c)} : passer de « Nouveau » à « Présélectionné »`,
    introduction: "Je vais déplacer cette candidature :", reussite: "C'est fait : la candidature est présélectionnée. Tu peux annuler en la remettant à l'étape précédente depuis le tableau.",
  };
}

const VERBES_PLANIFIER = ["planifier", "planifie", "fixer", "fixe", "organiser", "organise", "programmer", "programme", "caler", "cale", "convoquer", "convoque"];
export interface EntretienDemande { date: string; heure: string; type: (typeof TYPES_ENTRETIEN)[number]; duree: number }
/**
 * « Planifie un entretien visio avec Léa Marchand le 18/12 à 14h30, une heure » : date ET heure exigées (rien n'est deviné) ; type : Téléphonique, Visio
 * ou Présentiel (Visio par défaut, écrit dans le récap) ; durée en minutes ou en heures (60 minutes par défaut, de 15 à 240 par pas de 15).
 */
export function entretienDansLaPhrase(texte: string, dateRef: string): EntretienDemande | null {
  const m = jetons(texte);
  if (!m.some((x) => VERBES_PLANIFIER.includes(x)) || !m.some((x) => x.startsWith("entretien") || x === "rendez" || x === "rdv")) return null;
  const jour = datesDansLaPhrase(texte.replace(/\b(\d{1,2})\s*(?:h|:)\s*(\d{2})?\b/gi, " "), dateRef);
  const h = /\b(\d{1,2})\s*(?:h|:)\s*(\d{2})?(?!\d)/i.exec(texte);
  if (!jour || jour.debut !== jour.fin || !h) return null;
  const hh = Number(h[1]), mm = h[2] ? Number(h[2]) : 0;
  if (hh > 23 || mm > 59) return null;
  const brut = texte.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const type = /\bvisio\b/.test(brut) ? "Visio" : /\btelephon/.test(brut) ? "Téléphonique" : /\bpresentiel\b/.test(brut) ? "Présentiel" : "Visio";
  const min = /\b(\d{2,3})\s*(?:min|minutes)\b/.exec(brut), heure = /\b(?:une|1)\s*heure\b/.test(brut) ? 60 : /\bdemi[- ]heure\b/.test(brut) ? 30 : null;
  const duree = min ? Number(min[1]) : heure ?? 60;
  if (duree < 15 || duree > 240 || duree % 15 !== 0) return null;
  return { date: jour.debut, heure: `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`, type, duree };
}

/** Planifier : service RH en vue RH, étape Nouveau ou Présélectionné, offre ouverte. L'interlocuteur est la personne RH elle-même (ajoutée par le serveur). */
export function actionPlanification(c: CarteSuivi, o: OffreSuivi, e: EntretienDemande): ActionJules | null {
  if ((c.colonne !== "Nouveau" && c.colonne !== "Présélectionné") || !o.ouverte) return null;
  const [a, mo, j] = e.date.split("-");
  return {
    type: "planifier-entretien", id: `${c.id}|${e.date}|${e.heure}|${e.type}|${e.duree}`, libelle: "Planifier",
    recap: `${complet(c)} : entretien ${e.type} le ${j}/${mo}/${a} à ${e.heure.replace(":", " h ")}, ${e.duree} minutes, avec toi comme interlocuteur`,
    introduction: "Je vais planifier cet entretien :", reussite: "C'est planifié. La candidature passe à « Entretien planifié » ; le candidat n'est pas prévenu par l'application (propose-lui le créneau depuis sa fiche).",
  };
}
