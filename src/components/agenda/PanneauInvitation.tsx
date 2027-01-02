"use client";
/**
 * Écran d'invitation (D-708, RG-CAL-20) : ce qu'on me propose, puis Refuser et Accepter côte à côte.
 * Entretien : mêmes actions que le module C (RG-ENT-71), sans règle nouvelle ; « Refuser » porte sur tous les créneaux, motif facultatif.
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { actionRepondreReunion } from "@/app/(app)/calendrier/actions";
import { actionChoisirCreneau, actionRefuserCreneaux } from "@/app/(app)/entretiens/actions";
import { Banniere, Bouton, ZoneTexte } from "@/components/ui/base";
import { PanneauLateral } from "@/components/ui/interactifs";
import type { InvitationVue } from "@/lib/agenda/invitations";
import { heurePlus, jourLong } from "@/lib/agenda/regles";
import s from "./agenda.module.css";
import { rendreFocus } from "./fermeture";

const ECHEC = "L'enregistrement n'a pas abouti. Réessaie dans un instant.";

export default function PanneauInvitation({ invitation, retour }: { invitation: InvitationVue | null; retour: string }) {
  const router = useRouter();
  const [choix, setChoix] = useState(0);
  const [motif, setMotif] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoye, setEnvoye] = useState<string | null>(null);
  const [ferme, setFerme] = useState(false);
  const fermer = () => { setFerme(true); rendreFocus(); router.push(retour, { scroll: false }); };

  async function repondre(action: () => Promise<unknown>, message: string) {
    setErreur(null);
    const r = (await action()) as { statut?: string; message?: string } | undefined;
    if (r?.statut !== "ok") { setErreur(r?.message ?? ECHEC); return; }
    setEnvoye(message);
    router.refresh();
  }
  const titre = !invitation ? "Invitation" : invitation.type === "reunion" ? invitation.titre : "Invitation à un entretien";
  const nb = invitation?.type === "entretien" ? invitation.creneaux.length : 0;

  if (ferme) return null;
  return (
    <PanneauLateral titre={titre} libelleFermer="Fermer" onFermer={fermer}>
      <div className={s.panneau}>
        {erreur && <Banniere statut="erreur">{erreur}</Banniere>}
        {envoye ? <Banniere statut="succes">{envoye}</Banniere> : !invitation ? <p>Tu as déjà répondu, ou cette invitation n&apos;existe plus.</p> : invitation.type === "reunion" ? (
          <div className={s.invitation} data-module="reunions">
            <p className={s.module}>Réunion</p>
            <p><strong>{invitation.organisateur}</strong> t&apos;invite</p>
            <p className={s.quand}>{jourLong(invitation.jour)}, {invitation.debut}–{invitation.fin}{invitation.lieu && <><br />{invitation.lieu}</>}</p>
            {invitation.description && <p className={s.note}>{invitation.description}</p>}
            <div className={s.actions}>
              <Bouton variante="secondaire" onClick={() => repondre(() => actionRepondreReunion(invitation.id, "refusee"), "Invitation refusée.")}>Refuser</Bouton>
              <Bouton onClick={() => repondre(() => actionRepondreReunion(invitation.id, "acceptee"), "Invitation acceptée.")}>Accepter</Bouton>
            </div>
          </div>
        ) : (
          <div className={s.invitation} data-module="entretiens">
            <p className={s.module}>Entretiens et performance</p>
            <p><strong>{invitation.evaluateur}</strong> te propose un entretien</p>
            <fieldset className={s.creneaux}>
              <legend>{nb > 1 ? `${nb} créneaux disponibles : choisis la date qui te convient.` : "1 créneau disponible."}</legend>
              {invitation.creneaux.map((c, i) => (
                <label key={`${c.jour}${c.heure}`}><input type="radio" name="creneau" checked={choix === i} onChange={() => setChoix(i)} /> {jourLong(c.jour)}, {c.heure}–{heurePlus(c.heure, c.dureeMin)}</label>
              ))}
            </fieldset>
            <ZoneTexte id="inv-motif" libelle="Motif si tu refuses (facultatif)" value={motif} maxLength={200} onChange={(e) => setMotif(e.target.value)} />
            <div className={s.actions}>
              <Bouton variante="secondaire" onClick={() => repondre(() => actionRefuserCreneaux(invitation.id, motif), "Réponse envoyée : ton manager va te proposer d'autres dates.")}>{nb > 1 ? `Refuser les ${nb} créneaux` : "Refuser"}</Bouton>
              <Bouton onClick={() => repondre(() => actionChoisirCreneau(invitation.id, invitation.creneaux[choix].jour, invitation.creneaux[choix].heure), "Entretien accepté.")}>Accepter</Bouton>
            </div>
          </div>
        )}
      </div>
    </PanneauLateral>
  );
}
