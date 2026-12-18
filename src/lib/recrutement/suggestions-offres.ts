/**
 * Offres internes suggérées au collaborateur (D-143, RG-SUG-01 à 05) : fonctions PURES, testées dans tests/suggestions-offres.test.ts.
 * Une offre est suggérée si au moins une RAISON existe ; chaque raison est affichée (jamais un score opaque) :
 *  - une compétence de sa fiche (competences_cles) figure dans les compétences de l'offre (égalité sans casse ni accents) ;
 *  - l'offre est dans son service (mobilité dans son service) ;
 *  - SEULEMENT avec son accord (RG-SUG-03) : un mot de ses souhaits de mobilité ou d'évolution (entretien) commence un mot de l'intitulé
 *    ou d'une compétence de l'offre (mots de 4 lettres et plus, mots vides exclus).
 * Ordre : nombre de raisons, puis ordre alphabétique de l'intitulé (les raisons sont visibles : la personne voit pourquoi). 3 offres au plus.
 */
import { normaliser } from "@/lib/recherche";

export interface OffreSuggerable { id: string; intitule: string; codeService: string | null; competences: string[] }
/** `structure` (RG-SUG-06) : souhaits structurés du dernier entretien — type de souhait, poste visé (liste de l'entreprise), compétences à développer (texte libre séparé par virgules ou points-virgules). */
export interface SouhaitStructure { type: string | null; poste: string; competences: string }
export interface ProfilSuggestion { competences: string[]; codeService: string | null; souhaits: string[]; structure?: SouhaitStructure | null }
export type Raison = { genre: "competence"; valeur: string } | { genre: "service" } | { genre: "souhait"; valeur: string } | { genre: "poste_vise"; valeur: string } | { genre: "competence_souhaitee"; valeur: string };
const TYPES_AVEC_POSTE = new Set(["evoluer_metier", "changer_metier", "responsabilites_manageriales"]);
export interface Suggestion { offre: OffreSuggerable; raisons: Raison[] }

export const MAX_SUGGESTIONS = 3;
const VIDES = new Set(["dans", "pour", "avec", "sans", "plus", "moins", "faire", "etre", "avoir", "souhaite", "souhaiterais", "voudrais", "aimerais", "evoluer", "evolution", "poste", "mobilite", "envie", "vers", "autre", "aussi", "bien", "mais", "comme", "cette", "entre", "leur", "nous", "vous", "dont", "tout", "tous", "annee", "prochaine", "prochain"]);

/** Mots utiles d'un texte libre (souhaits) : 4 lettres et plus, sans casse ni accents, mots vides retirés, 30 au plus. */
export function motsUtiles(textes: string[]): string[] {
  const mots = textes.flatMap((t) => normaliser(t).split(/[^\p{L}\p{N}]+/u)).filter((m) => m.length >= 4 && !VIDES.has(m));
  return [...new Set(mots)].slice(0, 30);
}
const commenceUnMot = (texte: string, mot: string) => normaliser(texte).split(/[^\p{L}\p{N}]+/u).some((x) => x.startsWith(mot));

export function raisonsPour(o: OffreSuggerable, p: ProfilSuggestion): Raison[] {
  const r: Raison[] = [];
  const offreComp = new Map(o.competences.map((c) => [normaliser(c.trim()), c.trim()]));
  for (const c of p.competences) { const k = normaliser(c.trim()); if (k && offreComp.has(k)) r.push({ genre: "competence", valeur: offreComp.get(k)! }); }
  if (p.codeService && o.codeService === p.codeService) r.push({ genre: "service" });
  const st = p.structure;
  // RG-SUG-06 : poste visé (même intitulé, ou un mot significatif commun) et compétences à développer (égalité ou début de mot) ; jamais pour la mobilité géographique.
  if (st && st.type && st.type !== "mobilite_geographique") {
    if (TYPES_AVEC_POSTE.has(st.type) && st.poste.trim()) {
      const memePoste = normaliser(o.intitule) === normaliser(st.poste);
      const motCommun = motsUtiles([st.poste]).some((m) => commenceUnMot(o.intitule, m));
      if (memePoste || motCommun) r.push({ genre: "poste_vise", valeur: st.poste.trim() });
    }
    const voulues = st.competences.split(/[,;\n]/).map((c) => c.trim()).filter(Boolean).slice(0, 10);
    const trouvee = voulues.find((v) => { const k = normaliser(v); return o.competences.some((c) => { const n = normaliser(c.trim()); return n === k || n.startsWith(k) || k.startsWith(n); }); });
    if (trouvee) r.push({ genre: "competence_souhaitee", valeur: trouvee });
  }
  const mots = motsUtiles(p.souhaits);
  const vu = mots.find((m) => commenceUnMot(o.intitule, m) || o.competences.some((c) => commenceUnMot(c, m)));
  if (vu) r.push({ genre: "souhait", valeur: vu });
  return r;
}

/** RG-SUG-02 : offres publiées, hors celles où la personne a déjà candidaté (identifiants fournis par le serveur). */
export function suggerer(offres: OffreSuggerable[], p: ProfilSuggestion, dejaCandidat: ReadonlySet<string>): Suggestion[] {
  return offres
    .filter((o) => !dejaCandidat.has(o.id))
    .map((offre) => ({ offre, raisons: raisonsPour(offre, p) }))
    .filter((s) => s.raisons.length > 0)
    .sort((a, b) => b.raisons.length - a.raisons.length || a.offre.intitule.localeCompare(b.offre.intitule, "fr"))
    .slice(0, MAX_SUGGESTIONS);
}

export function texteRaison(r: Raison): string {
  if (r.genre === "competence") return `ta compétence « ${r.valeur} »`;
  if (r.genre === "service") return "ton service";
  if (r.genre === "poste_vise") return `le poste que tu vises (« ${r.valeur} »)`;
  if (r.genre === "competence_souhaitee") return `la compétence que tu veux développer (« ${r.valeur} »)`;
  return `ton souhait d'entretien (« ${r.valeur} »)`;
}
