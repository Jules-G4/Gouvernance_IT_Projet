/**
 * Recherche par contenu de Jules (D-660) : dernier recours quand la proximité d'une phrase entière ne trouve rien (tournures sans mot commun avec une formulation).
 * On compare les MOTS RARES de la question à tout ce que dit chaque fiche (formulations, texte, étapes) : pondération BM25, mots ramenés à leur forme de référence
 * (synonymes de comprehension.ts). Aucune IA, aucun hasard, aucune donnée : même résultat côté serveur et côté navigateur.
 */
import { jetons, memeMot } from "./comprehension";
import { TOUTES_FICHES, formulationsMoteur } from "./catalogue";
import { MOTS_CLES } from "./mots-cles-expert";
import type { Fiche } from "./fiches";

interface Doc { fiche: Fiche; tf: Map<string, number>; longueur: number }
const K1 = 1.2;
const B = 0.6;
let INDEX: { docs: Doc[]; idf: Map<string, number>; moy: number; termes: string[] } | null = null;

function construire() {
  const docs: Doc[] = TOUTES_FICHES.map((fiche) => {
    let texte = "";
    try {
      const c = fiche.contenu("RH_ADMIN", "rh");
      texte = `${c.texte} ${(c.lignes ?? []).join(" ")}`;
    } catch { /* fiche sans contenu pour ce rôle : seules les formulations comptent */ }
    const tf = new Map<string, number>();
    const ajouter = (mots: string[], poids: number) => { for (const m of mots) tf.set(m, (tf.get(m) ?? 0) + poids); };
    for (const f of formulationsMoteur(fiche)) ajouter(jetons(f), 2);
    ajouter(jetons(texte), 1);
    ajouter(jetons(MOTS_CLES[fiche.code] ?? ""), 2);
    let longueur = 0;
    for (const v of tf.values()) longueur += v;
    return { fiche, tf, longueur };
  });
  const df = new Map<string, number>();
  for (const d of docs) for (const m of d.tf.keys()) df.set(m, (df.get(m) ?? 0) + 1);
  const n = docs.length;
  const idf = new Map([...df].map(([m, c]) => [m, Math.log(1 + (n - c + 0.5) / (c + 0.5))]));
  return { docs, idf, moy: docs.reduce((s, d) => s + d.longueur, 0) / n, termes: [...df.keys()] };
}

/** Terme de l'index qui correspond à un mot de la question (identique, ou faute de frappe) ; null si aucun. */
function terme(index: NonNullable<typeof INDEX>, mot: string): string | null {
  if (index.idf.has(mot)) return mot;
  return index.termes.find((t) => memeMot(mot, t)) ?? null;
}

export interface Trouve { fiche: Fiche; score: number; communs: number }

/** Fiches classées de la plus à la moins proche ; score de 0 à 1 (part du score maximal que la question aurait pu obtenir). */
export function rechercherContenu(question: string): Trouve[] {
  INDEX ??= construire();
  const index = INDEX;
  const mots = [...new Set(jetons(question).map((m) => terme(index, m)).filter((m): m is string => m !== null))];
  if (mots.length === 0) return [];
  const maxi = mots.reduce((s, m) => s + (index.idf.get(m) ?? 0) * (K1 + 1), 0);
  return index.docs
    .map((d) => {
      let s = 0;
      let communs = 0;
      for (const m of mots) {
        const f = d.tf.get(m) ?? 0;
        if (f > 0) communs++;
        if (f > 0) s += (index.idf.get(m) ?? 0) * ((f * (K1 + 1)) / (f + K1 * (1 - B + (B * d.longueur) / index.moy)));
      }
      return { fiche: d.fiche, score: maxi > 0 && (communs >= 2 || mots.length === 1) ? s / maxi : 0, communs };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
}
