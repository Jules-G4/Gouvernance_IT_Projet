/**
 * Lecture de la session et des droits, TOUJOURS côté serveur.
 * - Le rôle et le statut actif sont relus dans la table des collaborateurs à chaque demande (P-02),
 *   jamais dans une valeur envoyée par le navigateur ni dans les métadonnées utilisateur.
 * - La RLS ne renvoie la fiche de la personne connectée que si elle est ACTIVE (fonction moi_actif) :
 *   aucune ligne = compte inactif (ou non rattaché) → session refusée (D-024, CT-AUTH-03).
 */
import { cookies } from "next/headers";
import { cache } from "react";
import type { Role } from "@/components/coquille/navigation";
import { droitsRhActifs } from "./collaborateurs/acces";
import { clientServeur } from "./supabase/serveur";

export interface Moi {
  authId: string;
  id: number;
  prenom: string;
  nom: string;
  role: Role;
}

export type EtatSession =
  | { etat: "anonyme" }
  | { etat: "inactif" }
  | { etat: "erreur" }
  | { etat: "actif"; moi: Moi };

export const lireSession = cache(async (): Promise<EtatSession> => {
  // Lecture des cookies HORS du try : rend la page dynamique (jamais pré-calculée sans session).
  await cookies();
  try {
    const supabase = await clientServeur();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return { etat: "anonyme" };
    const { data, error } = await supabase
      .from("collaborateurs")
      .select("id_collaborateur, prenom, nom, profil_acces")
      .eq("auth_user_id", u.user.id)
      .maybeSingle();
    if (error) return { etat: "erreur" };
    if (!data) return { etat: "inactif" };
    return {
      etat: "actif",
      moi: {
        authId: u.user.id,
        id: data.id_collaborateur as number,
        prenom: data.prenom as string,
        nom: data.nom as string,
        role: data.profil_acces as Role,
      },
    };
  } catch {
    return { etat: "erreur" };
  }
});

/**
 * Vue enregistrée côté serveur pour la session de connexion en cours (RG-GTA-97, PV-01). Lue dans une table liée à
 * l'identifiant de session du jeton signé : jamais un cookie, un paramètre d'adresse ni un champ envoyé par le navigateur.
 * undefined = aucune vue choisie (vue par défaut du profil). En cas d'échec de lecture : « collaborateur » (la moins privilégiée,
 * RG-GTA-98 : dans le doute on retire des droits, on n'en ajoute pas).
 */
export const lireVueEnregistree = cache(async (): Promise<unknown> => {
  try {
    const supabase = await clientServeur();
    const { data: claims } = await supabase.auth.getClaims();
    const sessionId = claims?.claims?.session_id;
    if (typeof sessionId !== "string") return undefined;
    const { data, error } = await supabase.from("vues_actives").select("vue").eq("session_id", sessionId).maybeSingle();
    if (error) return "collaborateur";
    return data ? data.vue : undefined;
  } catch {
    return "collaborateur";
  }
});

/**
 * RH_ADMIN actif EN VUE RH, relu en base à chaque demande (I-01, INC-01 ; RG-GTA-98 point 3, ANO-003).
 * Un RH_ADMIN en vue manager ou collaborateur n'a aucun droit RH : import, suivi, incohérences, délégation, corrections
 * et exports RH lui sont refusés comme à un COLLABORATEUR. null sinon → page « Accès refusé ».
 */
export async function rhAdminActif(): Promise<Moi | null> {
  const s = await lireSession();
  if (s.etat !== "actif" || s.moi.role !== "RH_ADMIN") return null;
  return droitsRhActifs(s.moi.role, await lireVueEnregistree()) ? s.moi : null;
}

/** Libellé d'auteur affiché : « Prénom NOM (id) ». */
export const libelleAuteur = (libelle: string, id: number | null) => (id ? `${libelle} (${id})` : libelle);
