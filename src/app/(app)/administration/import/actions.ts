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
import { enregistrerImport, lireEtatBase } from "@/lib/import/persistance";
import { analyserImport } from "@/lib/import/moteur";
import { dateDuJourParis } from "@/lib/import/outils";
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

/** RG-GTA-262 : aperçu AVANT confirmation (lecture seule, rien n'est écrit, le fichier n'est pas conservé). */
export type ApercuImport =
  | { type: "acces" }
  | { type: "refus"; message: string }
  | { type: "indisponible" }
  | { type: "apercu"; creations: number; misesAJour: number; sansChangement: number; incoherences: number; rejets: number; changementsManager: { id: number; nom: string; avant: string; apres: string }[] };

export async function apercuImport(donnees: FormData): Promise<ApercuImport> {
  const moi = await rhAdminOuRefus("import_lancer");
  if (!moi) return { type: "acces" };
  const fichier = donnees.get("fichier");
  if (!(fichier instanceof File)) return { type: "refus", message: IMPORT.aideAucunFichier };
  const nom = fichier.name.slice(0, 100);
  if (!/\.csv$/i.test(nom)) return { type: "refus", message: IMPORT.m01(nom) };
  if (fichier.size > TAILLE_MAX_OCTETS) return { type: "refus", message: IMPORT.m02(tailleLisible(fichier.size)) };
  if (fichier.size === 0) return { type: "refus", message: IMPORT.m05Vide };
  const admin = adminServeur();
  if (!admin) return { type: "indisponible" };
  try {
    const etat = await lireEtatBase(admin);
    const r = analyserImport(new Uint8Array(await fichier.arrayBuffer()), { dateReference: dateDuJourParis(), auteurId: moi.id, existants: etat.existants, enAttente: etat.enAttente });
    if (r.statut === "refuse") return { type: "refus", message: r.refus?.message ?? IMPORT.m10 };
    const libelle = (id: number | null) => {
      if (id === null) return "aucun manager";
      const x = etat.existants.get(id);
      return x ? `${x.prenom} ${x.nom}` : `n° ${id}`;
    };
    const changementsManager = r.misesAJour.filter((m) => m.champs.includes("id_manager")).slice(0, 20)
      .map((m) => ({ id: m.apres.id_collaborateur, nom: `${m.apres.prenom} ${m.apres.nom}`, avant: libelle(m.avant.id_manager), apres: libelle(m.apres.id_manager) }));
    return { type: "apercu", creations: r.creations.length, misesAJour: r.misesAJour.length, sansChangement: r.sansChangement.length, incoherences: r.incoherences.length, rejets: r.rejets.length, changementsManager };
  } catch {
    return { type: "indisponible" };
  }
}
