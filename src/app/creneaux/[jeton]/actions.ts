"use server";
/** D-303, RG-REC-136 : choix du créneau par le candidat. PUBLIC (aucune session) : le jeton et le créneau sont contrôlés par le serveur. */
import { choisirCreneau } from "@/lib/recrutement/liens-creneaux";
import { texteCode } from "@/lib/recrutement/messages";

export interface EtatChoix { erreur: string | null; confirme: string | null }

export async function choisir(jeton: string, _precedent: EtatChoix, donnees: FormData): Promise<EtatChoix> {
  const debut = String(donnees.get("creneau") ?? "");
  if (!debut) return { erreur: "Choisis un créneau.", confirme: null };
  try {
    const r = await choisirCreneau(jeton, debut);
    return r.statut === "ok" ? { erreur: null, confirme: r.libelle } : { erreur: r.message, confirme: null };
  } catch {
    return { erreur: texteCode("REC_ERREUR"), confirme: null };
  }
}
