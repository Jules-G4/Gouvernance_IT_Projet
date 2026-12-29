/**
 * D-672 (spec UX 19/12 §2.4) : grille d'évaluation à avis INDÉPENDANTS (étoiles par critère) et étiquettes libres d'une candidature. CALCUL PUR.
 * Règle d'indépendance : les avis des autres évaluateurs ne sont visibles qu'APRÈS avoir soumis le sien (le serveur n'envoie rien avant).
 * L'évaluation aide à lire, elle ne décide de rien (RG-REC-27) : aucune moyenne globale, aucun classement. RG-FIL-16 pour les libellés.
 */
import { libelleSensible } from "./mots";

export const CRITERES_AVIS = ["Adéquation au poste", "Compétences techniques", "Communication", "Motivation"] as const;
export const MAX_ETIQUETTES = 8;
export const MAX_CAR_ETIQUETTE = 30;

export type NotesAvis = Record<string, number>;

/** Une soumission complète : tous les critères, une note entière de 1 à 5. Retourne les notes propres ou un code d'erreur. */
export function validerAvis(brut: unknown): { ok: true; notes: NotesAvis } | { ok: false; code: "REC_AVIS_INCOMPLET" | "REC_AVIS_NOTE" } {
  if (!brut || typeof brut !== "object") return { ok: false, code: "REC_AVIS_INCOMPLET" };
  const b = brut as Record<string, unknown>;
  const notes: NotesAvis = {};
  for (const c of CRITERES_AVIS) {
    const v = b[c];
    if (v === undefined || v === null) return { ok: false, code: "REC_AVIS_INCOMPLET" };
    if (typeof v !== "number" || !Number.isInteger(v) || v < 1 || v > 5) return { ok: false, code: "REC_AVIS_NOTE" };
    notes[c] = v;
  }
  return { ok: true, notes };
}

export interface LigneAvis { evaluateurId: number; evaluateurNom: string; critere: string; etoiles: number }
export interface VueAvis {
  criteres: readonly string[];
  /** Mes notes (vide tant que je n'ai pas soumis). */
  miens: NotesAvis;
  aSoumis: boolean;
  /** Avis des autres : TOUJOURS vide tant que je n'ai pas soumis le mien. */
  autres: { evaluateurId: number; evaluateurNom: string; notes: NotesAvis }[];
  /** Nombre d'avis reçus (le mien compris), connu de tous : seul le contenu est caché. */
  nbAvis: number;
}

export function composerAvis(lignes: readonly LigneAvis[], moi: number): VueAvis {
  const par = new Map<number, { nom: string; notes: NotesAvis }>();
  for (const l of lignes) {
    const e = par.get(l.evaluateurId) ?? { nom: l.evaluateurNom, notes: {} };
    e.notes[l.critere] = l.etoiles;
    par.set(l.evaluateurId, e);
  }
  const aSoumis = par.has(moi);
  return {
    criteres: CRITERES_AVIS, aSoumis, nbAvis: par.size,
    miens: par.get(moi)?.notes ?? {},
    autres: aSoumis ? [...par].filter(([id]) => id !== moi).map(([id, e]) => ({ evaluateurId: id, evaluateurNom: e.nom, notes: e.notes })) : [],
  };
}

/** Étiquette libre : 1 à 30 caractères, sans virgule, sans libellé sensible (santé, syndicat, opinion…). */
export function validerEtiquette(brut: unknown): { ok: true; etiquette: string } | { ok: false; code: "REC_ETIQUETTE_VIDE" | "REC_ETIQUETTE_LONGUE" | "REC_ETIQUETTE_INTERDITE" } {
  if (typeof brut !== "string") return { ok: false, code: "REC_ETIQUETTE_VIDE" };
  const t = brut.trim().replace(/\s+/g, " ");
  if (!t) return { ok: false, code: "REC_ETIQUETTE_VIDE" };
  if (t.length > MAX_CAR_ETIQUETTE) return { ok: false, code: "REC_ETIQUETTE_LONGUE" };
  if (t.includes(",") || /^[=+\-@]/.test(t) || libelleSensible(t)) return { ok: false, code: "REC_ETIQUETTE_INTERDITE" };
  return { ok: true, etiquette: t };
}
