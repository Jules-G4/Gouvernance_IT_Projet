/**
 * Carte « À faire maintenant » de l'accueil (D-091) : composant SERVEUR. Il relit la session, le rôle, le statut actif et la vue active
 * (jamais un paramètre du navigateur) puis interroge uniquement les services déjà contrôlés qui nourrissaient les anciennes bannières.
 * Chaque source est protégée : une panne n'efface pas les autres (RG-GTA-137). Rien n'est mémorisé (RG-GTA-139).
 */
import { cookies } from "next/headers";
import { contexteAbsences } from "@/lib/absences/adaptateurs";
import { rappelsCollaborateur } from "@/lib/absences/services";
import { resumeAccueilEntretiens } from "@/lib/entretiens/tableaux";
import { contexteRec } from "@/lib/recrutement/contexte";
import { donneesBannieres } from "@/lib/donnees-import";
import { nbNouvellesCandidatures, offreUniqueAvecNouveaux, rappelEntretiens } from "@/lib/recrutement/entretiens";
import { nbArriveesAPreparer } from "@/lib/recrutement/onboarding";
import { COOKIE_BANNIERE_FERMEE } from "@/lib/session-constantes";
import {
  composerCarte, ligneArriveesOnboarding, ligneCandidatures, ligneEntretiensRecrutement, ligneRappel, lignesEntretiensCollaborateur, lignesImport, lignesEntretiensGestion, sourceOk, sourcePanne, type CarteFaire, type SourceFaire,
} from "@/lib/accueil-faire-maintenant";
import CarteFaireMaintenant from "./CarteFaireMaintenant";

async function sourceEntretiensCollaborateur(): Promise<SourceFaire> {
  try {
    const c = await contexteRec();
    if (c.etat !== "actif") return sourcePanne;
    return sourceOk(lignesEntretiensCollaborateur(await resumeAccueilEntretiens(c.ctx)));
  } catch {
    return sourcePanne;
  }
}

/** Manager (vue manager) : les entretiens qu'il conduit, puis les siens. */
async function sourceEntretiensGestion(ordreATraiter: number): Promise<SourceFaire> {
  try {
    const c = await contexteRec();
    if (c.etat !== "actif") return sourcePanne;
    return sourceOk(lignesEntretiensGestion(await resumeAccueilEntretiens(c.ctx), ordreATraiter));
  } catch {
    return sourcePanne;
  }
}

/** Candidatures « Nouveau » : le service ne répond que pour le RH et le manager rattaché à l'offre (null : rien à montrer). */
async function sourceCandidatures(ordre: number): Promise<SourceFaire> {
  try {
    const c = await contexteRec();
    if (c.etat !== "actif") return sourcePanne;
    const [n, offre] = await Promise.all([nbNouvellesCandidatures(c.ctx), offreUniqueAvecNouveaux(c.ctx)]);
    return sourceOk([ligneCandidatures(n, ordre, offre)]);
  } catch {
    return sourcePanne;
  }
}

/** Entretiens de recrutement à venir (7 jours) : RH et manager rattaché. Un nombre, aucun nom. */
async function sourceEntretiensRecrutement(ordre: number): Promise<SourceFaire> {
  try {
    const c = await contexteRec();
    if (c.etat !== "actif") return sourcePanne;
    const liste = await rappelEntretiens(c.ctx);
    return sourceOk([ligneEntretiensRecrutement(liste === null ? null : liste.length, ordre)]);
  } catch {
    return sourcePanne;
  }
}

/** Arrivées à préparer (RH seulement) : nombre. */
async function sourceArrivees(ordre: number): Promise<SourceFaire> {
  try {
    const c = await contexteRec();
    if (c.etat !== "actif") return sourcePanne;
    return sourceOk([ligneArriveesOnboarding(await nbArriveesAPreparer(c.ctx), ordre)]);
  } catch {
    return sourcePanne;
  }
}

/** RH (vue RH) : lignes d'import en attente et dernier import avec rejets (service des anciennes bannières, cookie « fermée » conservé). */
async function sourceImport(moiId: number): Promise<SourceFaire> {
  try {
    const d = await donneesBannieres(moiId);
    const fermee = (await cookies()).get(COOKIE_BANNIERE_FERMEE)?.value;
    return sourceOk(lignesImport(d, fermee));
  } catch {
    return sourcePanne;
  }
}

/**
 * ANO-P2-02 : la carte séparée « Entretiens de recrutement » (CDC §7.4) annonce des entretiens à venir : « Tout est à jour. » n'est jamais
 * écrit à côté d'elle. Lecture seulement quand tout est vide. Entretiens annoncés : pas de carte ; lecture impossible : « bloc non chargé ».
 */
async function verifierRappelRecrutement(carte: CarteFaire): Promise<CarteFaire | null> {
  if (carte.etat !== "a_jour") return carte;
  try {
    const c = await contexteRec();
    if (c.etat !== "actif") return { etat: "panne" };
    const aVenir = await rappelEntretiens(c.ctx);
    return aVenir !== null && aVenir.length > 0 ? null : carte;
  } catch {
    return { etat: "panne" };
  }
}

async function sourceRappels(): Promise<SourceFaire> {
  try {
    const c = await contexteAbsences();
    if (c.etat !== "actif") return sourcePanne;
    const r = await rappelsCollaborateur(c.ctx);
    return r.statut === "ok" ? sourceOk(r.rappels.map(ligneRappel)) : sourcePanne;
  } catch {
    return sourcePanne;
  }
}

/**
 * `demandes` : source « demandes à valider » déjà calculée par la page (tableau de bord du manager, ou résumé de l'accueil du RH) :
 * aucune lecture de plus. Absente pour un manager ou le RH, elle est traitée comme une panne (jamais un faux « Tout est à jour. »).
 * Retourne la carte composée, ou null (statut inactif, vue sans carte, rappel de recrutement affiché à part).
 * L'accueil copilote (D-094) l'appelle UNE fois et l'affiche, et en tire l'état du jour et la phrase de Jules : aucune lecture en double.
 */
export async function chargerCarte(demandes?: SourceFaire): Promise<CarteFaire | null> {
  let vue: string;
  let profil: string;
  let moiId: number;
  try {
    const c = await contexteAbsences();
    if (c.etat === "inactif" || c.etat === "anonyme") return null; // statut actif relu : ni carte, ni chiffre
    if (c.etat !== "actif") return { etat: "panne" };
    vue = c.ctx.vue;
    profil = c.ctx.moi.profil;
    moiId = c.ctx.moi.id;
  } catch {
    return { etat: "panne" };
  }
  if (vue === "collaborateur") {
    const sources = await Promise.all([sourceEntretiensCollaborateur(), sourceRappels()]);
    return composerCarte(sources);
  }
  if (vue === "manager" && profil !== "COLLABORATEUR") {
    // Ordre : demandes (1), entretiens à traiter (2), candidatures (3), puis mes entretiens
    const sources = await Promise.all([Promise.resolve(demandes ?? sourcePanne), sourceEntretiensGestion(2), sourceCandidatures(3), sourceEntretiensRecrutement(4)]);
    return verifierRappelRecrutement(composerCarte(sources));
  }
  if (vue === "rh" && profil === "RH_ADMIN") {
    // Ordre : import (1), demandes (2), entretiens à traiter (3), candidatures (4), rejets du dernier import (information)
    const sources = await Promise.all([sourceImport(moiId), Promise.resolve(demandes ?? sourcePanne), sourceEntretiensGestion(3), sourceCandidatures(4), sourceEntretiensRecrutement(5), sourceArrivees(6)]);
    return verifierRappelRecrutement(composerCarte(sources));
  }
  return null;
}

export default async function AFaireMaintenant({ demandes }: { demandes?: SourceFaire } = {}) {
  const carte = await chargerCarte(demandes);
  return carte && <CarteFaireMaintenant carte={carte} />;
}
