"use server";
/** Activation de l'accès (RG-REC-110) : PUBLIC (aucune session) ; le jeton du lien, le code et le mot de passe sont contrôlés par le serveur. */
import { activerAcces } from "@/lib/recrutement/arrivee";
import { texteCode } from "@/lib/recrutement/messages";

export interface EtatActivation { erreur: string | null; identifiant: string | null }

export async function activer(jeton: string, _precedent: EtatActivation, donnees: FormData): Promise<EtatActivation> {
  const mdp = String(donnees.get("motDePasse") ?? "");
  if (mdp !== String(donnees.get("confirmation") ?? "")) return { erreur: "Les deux mots de passe ne sont pas identiques.", identifiant: null };
  try {
    const r = await activerAcces(jeton, String(donnees.get("code") ?? ""), mdp);
    if (r.statut === "ok") return { erreur: null, identifiant: r.identifiant };
    return { erreur: r.message || texteCode(r.code), identifiant: null };
  } catch {
    return { erreur: texteCode("REC_ERREUR"), identifiant: null };
  }
}
