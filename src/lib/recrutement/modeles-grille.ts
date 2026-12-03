/**
 * D-200 : modèles de grille d'entretien (questions préenregistrées, une réponse par question), partagés par le service RH.
 * Règles : un modèle favori (unique) ; un modèle peut être lié à UN type de contrat, qui l'emporte sur le favori pour les entretiens
 * des offres de ce contrat. Aucun score (RG-REC-27). Création, modification, suppression : RH_ADMIN en vue RH seulement ;
 * la lecture des modèles sert à ouvrir une grille (RH et manager rattaché, via les droits de l'entretien).
 */
import { admin, echec, idOpaque, refuse, rpc, tracerRefus, type CtxRec, type Echec, type Refus } from "./contexte";
import { TYPES_CONTRAT } from "./regles";
import { MAX_QUESTIONS_MODELE, type ModeleGrille } from "./modeles-grille-regles";

export { MAX_CRITERES_GRILLE, MAX_QUESTIONS_MODELE, critereDepuisModele, modelePropose, type ModeleGrille } from "./modeles-grille-regles";

const colonnes = "id, nom, type_contrat, questions, favori";
type Ligne = { id: string; nom: string; type_contrat: string | null; questions: unknown; favori: boolean };
const versModele = (l: Ligne): ModeleGrille => ({ id: l.id, nom: l.nom, typeContrat: l.type_contrat, questions: Array.isArray(l.questions) ? l.questions.filter((q): q is string => typeof q === "string") : [], favori: l.favori });

/** Lecture interne (le contrôle de droit est fait par l'appelant). Favori d'abord, puis ordre alphabétique. */
export async function chargerModeles(): Promise<ModeleGrille[]> {
  const { data, error } = await admin().from("modeles_grille").select(colonnes).order("favori", { ascending: false }).order("nom").limit(100);
  if (error) throw new Error("modeles");
  return (data ?? []).map((l) => versModele(l as Ligne));
}

export async function listeModeles(ctx: CtxRec): Promise<{ statut: "ok"; modeles: ModeleGrille[] } | Refus> {
  if (!ctx.estRh) { await tracerRefus(ctx, "modele_grille_lecture", null, null); return refuse; }
  return { statut: "ok", modeles: await chargerModeles() };
}

/** Nettoie ce que le navigateur envoie ; la base revérifie tout. */
export function nettoyerModele(brut: unknown): { nom: string; typeContrat: string | null; questions: string[]; favori: boolean } | null {
  if (!brut || typeof brut !== "object") return null;
  const o = brut as Record<string, unknown>;
  const nom = typeof o.nom === "string" ? o.nom.trim() : "";
  const typeContrat = typeof o.typeContrat === "string" && o.typeContrat !== "" ? o.typeContrat : null;
  if (nom.length < 1 || nom.length > 80) return null;
  if (typeContrat !== null && !(TYPES_CONTRAT as readonly string[]).includes(typeContrat)) return null;
  if (!Array.isArray(o.questions)) return null;
  const questions = o.questions.map((q) => (typeof q === "string" ? q.trim() : "")).filter((q) => q !== "");
  if (questions.length < 1 || questions.length > MAX_QUESTIONS_MODELE || questions.some((q) => q.length > 100)) return null;
  return { nom, typeContrat, questions, favori: o.favori === true };
}

export async function enregistrerModele(ctx: CtxRec, id: unknown, brut: unknown): Promise<{ statut: "ok"; id: string; /** Nom du modèle qui avait ce type de contrat avant (D-209). */ reaffecte: string | null } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "modele_grille_ecriture", null, null); return refuse; }
  if (id !== null && !idOpaque(id)) return refuse;
  const m = nettoyerModele(brut);
  if (!m) return echec("REC_MODELE_VALEUR");
  const r = await rpc("rec_enregistrer_modele", { p_id: id, p_nom: m.nom, p_type_contrat: m.typeContrat, p_questions: m.questions, p_favori: m.favori, p_auteur: ctx.moi.id });
  return r.ok ? { statut: "ok", id: String(r.id), reaffecte: typeof r.reaffecte === "string" ? r.reaffecte : null } : echec(r.code);
}

export async function supprimerModele(ctx: CtxRec, id: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "modele_grille_ecriture", null, null); return refuse; }
  if (!idOpaque(id)) return refuse;
  const r = await rpc("rec_supprimer_modele", { p_id: id });
  return r.ok ? { statut: "ok" } : echec(r.code);
}
