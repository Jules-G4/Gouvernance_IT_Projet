"use server";
/**
 * Lancement d'un import (I-02, I-03). Contrôles serveur, dans l'ordre :
 * 1. RH_ADMIN actif relu en base AVANT de lire le fichier (P-02, I-02) ;
 * 2. type et taille refaits sur le serveur, avec les mêmes messages que dans le navigateur (§3.2) ;
 * 3. ARRÊT : l'enregistrement (création des fiches et des comptes, rapport, historiques) exige un
 *    accès d'écriture côté serveur qui n'est pas encore disponible dans cette version (la base refuse
 *    toute écriture directe d'un utilisateur connecté, P-05). Rien n'est enregistré, rien n'est simulé
 *    (pas de « contrôle sans import », D-027 Q-UX-02). Voir le README, « Limites connues ».
 * Le fichier n'est jamais conservé (D-026 QR-10).
 */
import { TAILLE_MAX_OCTETS } from "@/lib/import/constantes";
import { IMPORT } from "@/lib/libelles";
import { tailleLisible } from "@/lib/format";
import { rhAdminActif } from "@/lib/session";

export type ResultatLancement =
  | { type: "acces" }
  | { type: "refus"; message: string }
  | { type: "indisponible" };

export async function lancerImport(donnees: FormData): Promise<ResultatLancement> {
  const moi = await rhAdminActif();
  if (!moi) return { type: "acces" };

  const fichier = donnees.get("fichier");
  if (!(fichier instanceof File)) return { type: "refus", message: IMPORT.aideAucunFichier };
  const nom = fichier.name.slice(0, 100);
  if (!/\.csv$/i.test(nom)) return { type: "refus", message: IMPORT.m01(nom) }; // M-IMP-01
  if (fichier.size > TAILLE_MAX_OCTETS) return { type: "refus", message: IMPORT.m02(tailleLisible(fichier.size)) }; // M-IMP-02
  if (fichier.size === 0) return { type: "refus", message: IMPORT.m05Vide }; // M-IMP-05

  return { type: "indisponible" };
}
