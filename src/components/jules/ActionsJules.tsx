"use client";
/**
 * D-342 (Jules J4, niveau N2 du cadrage D-340) : actions proposées par Jules dans une réponse. Rien n'est fait sans « Confirmer » :
 * un clic sur l'action affiche le récapitulatif, « Confirmer » appelle l'action serveur de l'écran (actionDecider), qui relit identité, rôle,
 * vue et droits de valideur ; Jules n'a aucun droit propre. Une demande déjà traitée est refusée par le serveur.
 */
import { useState } from "react";
import { actionDecider } from "@/app/(app)/absences/actions";
import { actionCocherTache, actionDeplacer, actionPlanifierEntretien } from "@/app/(app)/recrutement/actions";
import { Bouton } from "@/components/ui/base";
import type { ActionJules } from "@/lib/assistant/types";
import { JULES_ACTIONS as T } from "@/lib/libelles-jules";
import s from "./tiroir.module.css";

type Etat = "repos" | "confirmation" | "en_cours" | "fait" | "echec";

function UneAction({ a }: { a: ActionJules }) {
  const [etat, setEtat] = useState<Etat>("repos");
  const [message, setMessage] = useState<string | null>(null);
  const confirmer = async () => {
    setEtat("en_cours");
    // Même action serveur que l'écran : identité, rôle, vue et droits sont relus par le serveur (Jules n'a aucun droit propre)
    // D-473 : deux actions Recrutement ; le serveur de l'écran relit identité, rôle, vue, droit par offre et colonne réelle de la carte
    const ecritureRec = async (appel: () => Promise<{ statut: string }>) => {
      const x = await appel().catch(() => null);
      return !x ? { statut: "erreur" as const } : x.statut === "ok" ? { statut: "ok" as const } : x.statut === "session" ? { statut: "session" as const } : { statut: "echec" as const, message: T.echec };
    };
    const r = a.type === "deplacer-candidat"
      ? await ecritureRec(() => actionDeplacer(a.id, { depuis: "Nouveau", vers: "Présélectionné" }))
      : a.type === "planifier-entretien"
      ? await ecritureRec(() => { const [carte, date, heure, type, duree] = a.id.split("|"); return actionPlanifierEntretien(carte, { type, date, heure, duree: Number(duree), interlocuteurs: [] }); })
      : a.type === "cocher-tache-onboarding"
      ? await (async () => {
        const [ob, numero] = a.id.split("|");
        const x = await actionCocherTache(ob, Number(numero), true).catch(() => null);
        return !x ? { statut: "erreur" as const } : x.statut === "ok" ? { statut: "ok" as const } : { statut: "echec" as const, message: T.echec };
      })()
      : await actionDecider(a.id, "valider").catch(() => ({ statut: "erreur" as const }));
    if (r.statut === "ok") { setEtat("fait"); setMessage(a.reussite ?? T.fait); return; }
    setEtat("echec");
    setMessage(r.statut === "session" ? T.session : r.statut === "echec" ? r.message : T.echec);
  };
  if (etat === "fait" || etat === "echec") return <li><p role="status">{a.recap} : {message}</p></li>;
  if (etat === "repos") return <li><span>{a.recap}</span> <Bouton compact variante="secondaire" onClick={() => setEtat("confirmation")}>{a.libelle}</Bouton></li>;
  return (
    <li>
      <div className={s.recap}><p>{a.introduction ?? T.aConfirmer} {a.recap}</p></div>
      <div className={s.actions}>
        <Bouton compact enCours={etat === "en_cours"} onClick={() => void confirmer()}>{T.confirmer}</Bouton>
        <Bouton compact variante="secondaire" disabled={etat === "en_cours"} onClick={() => setEtat("repos")}>{T.annuler}</Bouton>
      </div>
    </li>
  );
}

export default function ActionsJules({ actions }: { actions: ActionJules[] }) {
  if (actions.length === 0) return null;
  return (
    <div>
      <p className={s.mention}>{T.mention}</p>
      <ul className={s.lignes}>{actions.map((a) => <UneAction key={a.id} a={a} />)}</ul>
    </div>
  );
}
