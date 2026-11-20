/** Enveloppe commune des actions du module (hors fichier « use server » : ce n'est pas une action appelable). */
import { reponseErreur } from "@/lib/erreurs-base";
import { contexteRec, type CtxRec } from "./contexte";

export type ReponseAction<T> = T | { statut: "session" } | { statut: "erreur"; base?: true };

export async function avecCtx<T>(f: (ctx: CtxRec) => Promise<T>): Promise<ReponseAction<T>> {
  const c = await contexteRec();
  if (c.etat === "anonyme" || c.etat === "inactif") return { statut: "session" };
  if (c.etat === "erreur") { console.error("[action] contexte de session en erreur (étape : contexteRec)"); return { statut: "erreur" }; }
  try {
    return await f(c.ctx);
  } catch (e) {
    journaliserEchec(e);
    return reponseErreur(e);
  }
}

/**
 * Journal serveur d'une action en échec : NOM de l'étape (« entretien », « contenu »…) ou type d'erreur de code, jamais de donnée de personne,
 * d'identifiant ni de secret. Le code d'erreur Supabase est déjà journalisé par `erreurService` quand la base n'est pas à jour.
 */
export function journaliserEchec(e: unknown): void {
  const nom = e instanceof Error ? e.name : typeof e;
  // Message gardé seulement s'il est un nom d'étape écrit par nous (mots simples) ou une erreur de programmation (TypeError…) : jamais de texte libre.
  const brut = e instanceof Error ? e.message : "";
  const etape = /^[\w .:-]{1,60}$/.test(brut) ? brut : e instanceof TypeError || e instanceof RangeError || e instanceof ReferenceError ? brut.slice(0, 120) : "(message non journalisé)";
  console.error(`[action] échec : ${nom} (étape : ${etape})`);
}
