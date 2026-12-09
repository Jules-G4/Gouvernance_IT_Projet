"use server";
/**
 * D-341 (Jules J2) : actions « Demander à la RH ». Le navigateur n'envoie que la saisie (catégorie, message, page) ou l'identifiant opaque
 * d'une demande et le statut voulu ; identité, rôle et vue sont relus côté serveur (contexteRec).
 */
import { revalidatePath } from "next/cache";
import { contexteRec } from "@/lib/recrutement/contexte";
import { envoyerDemandeRh, mesDemandesRh, traiterDemandeRh, type EchecDemande, type MaDemandeRh } from "@/lib/assistant/demandes-rh";
import { JULES_DEMANDE_RH as T } from "@/lib/libelles-jules";

type Resultat = { statut: "ok" } | { statut: "refuse" } | EchecDemande;
const horsSession: EchecDemande = { statut: "echec", message: T.session };

export async function envoyerDemandeRhAction(saisie: unknown): Promise<Resultat> {
  const c = await contexteRec();
  if (c.etat !== "actif") return horsSession;
  return envoyerDemandeRh(c.ctx, saisie);
}

export async function mesDemandesRhAction(): Promise<MaDemandeRh[]> {
  const c = await contexteRec();
  if (c.etat !== "actif") return [];
  return mesDemandesRh(c.ctx).catch(() => []);
}

export async function traiterDemandeRhAction(id: unknown, statut: unknown): Promise<Resultat> {
  const c = await contexteRec();
  if (c.etat !== "actif") return horsSession;
  const r = await traiterDemandeRh(c.ctx, id, statut);
  if (r.statut === "ok") { revalidatePath("/assistant/demandes"); revalidatePath("/"); }
  return r;
}
