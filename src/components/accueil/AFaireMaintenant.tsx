/**
 * Carte « À faire maintenant » de l'accueil (D-091) : composant SERVEUR. Il relit la session, le rôle, le statut actif et la vue active
 * (jamais un paramètre du navigateur) puis interroge uniquement les services déjà contrôlés qui nourrissaient les anciennes bannières.
 * Chaque source est protégée : une panne n'efface pas les autres (RG-GTA-137). Rien n'est mémorisé (RG-GTA-139).
 */
import { contexteAbsences } from "@/lib/absences/adaptateurs";
import { rappelsCollaborateur } from "@/lib/absences/services";
import { resumeAccueilEntretiens } from "@/lib/entretiens/tableaux";
import { contexteRec } from "@/lib/recrutement/contexte";
import {
  composerCarte, ligneRappel, lignesEntretiensCollaborateur, sourceOk, sourcePanne, type SourceFaire,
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

export default async function AFaireMaintenant() {
  let vue: string;
  try {
    const c = await contexteAbsences();
    if (c.etat === "inactif" || c.etat === "anonyme") return null; // statut actif relu : ni carte, ni chiffre
    if (c.etat !== "actif") return <CarteFaireMaintenant carte={{ etat: "panne" }} />;
    vue = c.ctx.vue;
  } catch {
    return <CarteFaireMaintenant carte={{ etat: "panne" }} />;
  }
  if (vue !== "collaborateur") return null;
  const sources = await Promise.all([sourceEntretiensCollaborateur(), sourceRappels()]);
  return <CarteFaireMaintenant carte={composerCarte(sources)} />;
}
