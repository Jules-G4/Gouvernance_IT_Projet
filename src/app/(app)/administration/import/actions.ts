"use server";
/**
 * Lancement d'un import (I-02, I-03, D-049). Contrôles serveur, dans l'ordre :
 * 1. RH_ADMIN actif relu en base AVANT de lire le fichier (P-02, I-02) ;
 * 2. type et taille refaits sur le serveur, avec les mêmes messages que dans le navigateur (§3.2) ;
 * 3. enregistrement avec la clé de service (P-06) : un seul import à la fois, auteur = personne de la session.
 * Le fichier n'est jamais conservé (nom, taille et empreinte seulement, D-026 QR-10).
 */
import { rhAdminOuRefus } from "@/lib/refus";
import { TAILLE_MAX_OCTETS } from "@/lib/import/constantes";
import { IMPORT } from "@/lib/libelles";
import { tailleLisible } from "@/lib/format";
import { enregistrerImport } from "@/lib/import/persistance";
import { adminServeur, motDePasseDemo } from "@/lib/supabase/admin";

export type ResultatLancement =
  | { type: "acces" }
  | { type: "refus"; message: string }
  | { type: "indisponible" }
  | { type: "rapport"; id: string };

export async function lancerImport(donnees: FormData): Promise<ResultatLancement> {
  const moi = await rhAdminOuRefus("import_lancer");
  if (!moi) return { type: "acces" };

  const fichier = donnees.get("fichier");
  if (!(fichier instanceof File)) return { type: "refus", message: IMPORT.aideAucunFichier };
  const nom = fichier.name.slice(0, 100);
  if (!/\.csv$/i.test(nom)) return { type: "refus", message: IMPORT.m01(nom) }; // M-IMP-01
  if (fichier.size > TAILLE_MAX_OCTETS) return { type: "refus", message: IMPORT.m02(tailleLisible(fichier.size)) }; // M-IMP-02
  if (fichier.size === 0) return { type: "refus", message: IMPORT.m05Vide }; // M-IMP-05

  const admin = adminServeur();
  const motDePasse = motDePasseDemo();
  if (!admin || !motDePasse) return { type: "indisponible" };

  const octets = new Uint8Array(await fichier.arrayBuffer());
  const issue = await enregistrerImport(admin, {
    octets,
    nomFichier: nom,
    auteurId: moi.id,
    auteurLibelle: `${moi.prenom} ${moi.nom}`,
    motDePasse,
  });
  if (issue.statut === "occupe") return { type: "refus", message: IMPORT.m09 }; // M-IMP-09
  if (issue.statut === "interrompu") return { type: "refus", message: IMPORT.m10 }; // M-IMP-10
  return { type: "rapport", id: issue.importId }; // terminé ou refusé : le rapport dit tout
}
