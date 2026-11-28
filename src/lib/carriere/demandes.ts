/**
 * Demandes du candidat traitées par le RH_ADMIN sur une candidature « Site carrière » (D-124 ; RG-CAR-18 points 5 et 10 ; CT-CAR-35, 36). SERVEUR UNIQUEMENT.
 *
 * Droits (D-049) : RH_ADMIN ACTIF en vue RH seulement, relu en base à chaque appel ; le navigateur n'envoie que l'identifiant de la carte (et les saisies). Un manager
 * (même rattaché), un collaborateur ou un appel sans connexion reçoit un refus neutre, tracé sans donnée de candidat. La clé de service n'est utilisée
 * qu'APRÈS cette vérification, par des fonctions SQL étroites. Le journal et l'historique ne reçoivent JAMAIS une valeur (nom, e-mail, téléphone, nom de fichier) :
 * seulement les NOMS des champs modifiés et le résultat de la suppression du fichier.
 */
import { admin, droitSurCarte, idOpaque, refuse, rpc, tracerRefus, type CtxRec, type Refus } from "@/lib/recrutement/contexte";
import { MESSAGES_RH, MSG_RH } from "./messages-rh";
import { SOURCE_SITE, validerCoordonnees, type Coordonnees, type ErreursCoordonnees } from "./regles";
import { supprimerFichier } from "./purge";

const LIMITE_CHAMP = 5000; // garde-fou : jamais lire un texte démesuré envoyé par un appel direct

/** Saisie brute (appel direct possible) → quatre textes, espaces de début et de fin supprimés, e-mail en minuscules ; tout type inattendu = vide. */
export function lireCoordonnees(brut: unknown): Coordonnees {
  const o = brut && typeof brut === "object" ? (brut as Record<string, unknown>) : {};
  const t = (k: string) => (typeof o[k] === "string" ? (o[k] as string).slice(0, LIMITE_CHAMP).trim() : "");
  return { nom: t("nom"), prenom: t("prenom"), email: t("email").toLowerCase(), telephone: t("telephone") };
}

export type ResultatRectification =
  | { statut: "ok"; champs: string[]; nom: string; prenom: string }
  | { statut: "champs"; erreurs: ErreursCoordonnees }
  | { statut: "inchange" }
  | { statut: "introuvable" }
  | { statut: "probleme" }
  | Refus;

/**
 * RG-CAR-18 point 5 : rectifier nom, prénom, e-mail et téléphone. Mêmes contrôles que le formulaire public (une seule source, `validerCoordonnees`), refaits ici.
 * QU-CAR-27 (par défaut, non validée) : une adresse déjà utilisée par une AUTRE candidature de la même offre est refusée. QU-CAR-28 : autorisée aussi pour un
 * candidat Refusé ou Intégré (la fiche du collaborateur n'est jamais modifiée). Aucun CV n'est jamais exigé.
 */
export async function rectifierCoordonnees(ctx: CtxRec, carteId: unknown, saisieBrute: unknown): Promise<ResultatRectification> {
  if (!ctx.estRh) { await tracerRefus(ctx, "rectification_carriere", null, null); return refuse; }
  if (!idOpaque(carteId)) { await tracerRefus(ctx, "rectification_carriere", null, null); return refuse; }
  const c = await admin().from("candidatures").select("id, source").eq("id", carteId).maybeSingle();
  if (c.error) throw new Error("carte");
  if (!c.data) return { statut: "introuvable" }; // le RH_ADMIN sait qu'une carte a disparu (purge, effacement par un collègue)
  const d = await droitSurCarte(ctx, carteId, "rectification_carriere");
  if (!d || d.acces !== "rh") return refuse;
  if (c.data.source !== SOURCE_SITE) { await tracerRefus(ctx, "rectification_carriere", d.offre.id, null); return refuse; }
  const saisie = lireCoordonnees(saisieBrute);
  const erreurs = validerCoordonnees(saisie, MESSAGES_RH);
  if (Object.keys(erreurs).length) return { statut: "champs", erreurs };
  const r = await rpc("car_rectifier", { p_carte: d.carte.id, p_nom: saisie.nom, p_prenom: saisie.prenom, p_email: saisie.email, p_tel: saisie.telephone, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (r.ok) return { statut: "ok", champs: Array.isArray(r.champs) ? (r.champs as string[]) : [], nom: saisie.nom, prenom: saisie.prenom };
  switch (r.code) {
    case "CAR_INCHANGE": return { statut: "inchange" };
    case "CAR_DOUBLON_EMAIL": return { statut: "champs", erreurs: { email: MSG_RH.EMAIL_DOUBLON } };
    case "CAR_INTROUVABLE": return { statut: "introuvable" };
    default: return { statut: "probleme" };
  }
}

export type ResultatSuppressionCv = { statut: "ok" } | { statut: "deja" } | { statut: "integre" } | { statut: "introuvable" } | { statut: "probleme" } | Refus;

/**
 * RG-CAR-18 point 10 : supprimer le CV SEUL à la demande du candidat. Le fichier est supprimé D'ABORD ; la carte n'est modifiée (« Aucun CV », ligne d'historique)
 * qu'une fois la suppression confirmée. Échec du fichier : rien ne change, l'action peut être rejouée. Candidat « Intégré » : refus côté serveur (M-CAR-73).
 * La carte reste valide : aucune obligation de CV ne s'applique après le dépôt.
 */
export async function supprimerCvALaDemande(ctx: CtxRec, carteId: unknown): Promise<ResultatSuppressionCv> {
  if (!ctx.estRh) { await tracerRefus(ctx, "cv_efface_carriere", null, null); return refuse; }
  if (!idOpaque(carteId)) { await tracerRefus(ctx, "cv_efface_carriere", null, null); return refuse; }
  const c = await admin().from("candidatures").select("id, source, colonne, cv_type, cv_chemin").eq("id", carteId).maybeSingle();
  if (c.error) throw new Error("carte");
  if (!c.data) return { statut: "introuvable" };
  const d = await droitSurCarte(ctx, carteId, "cv_efface_carriere");
  if (!d || d.acces !== "rh") return refuse;
  if (c.data.source !== SOURCE_SITE) { await tracerRefus(ctx, "cv_efface_carriere", d.offre.id, null); return refuse; }
  if (c.data.colonne === "Intégré") return { statut: "integre" };
  if (!c.data.cv_type && !c.data.cv_chemin) return { statut: "deja" };
  const chemin: string | null = c.data.cv_chemin ?? null;
  const fichier = chemin ? ((await supprimerFichier(chemin)) ? "oui" : "non") : "sans_fichier";
  const r = await rpc("car_effacer_cv", { p_carte: d.carte.id, p_chemin: chemin, p_fichier: fichier, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (r.ok) return { statut: "ok" };
  switch (r.code) {
    case "CAR_INTEGRE": return { statut: "integre" };
    case "CAR_CV_DEJA": return { statut: "deja" };
    case "CAR_INTROUVABLE": return { statut: "introuvable" };
    default: return { statut: "probleme" }; // dont CAR_FICHIER : le fichier n'est pas parti, la fiche n'a pas changé
  }
}
