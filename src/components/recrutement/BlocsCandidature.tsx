"use client";
/**
 * Blocs de la fiche candidat : proposition (RH, RG-REC-54), doublons (RH, RG-REC-62), grille d'évaluation (RG-REC-63).
 * Présentation seule : le serveur relit le rôle, la vue et la carte à chaque action.
 */
import { useState } from "react";
import { actionChangerProposition, actionEvaluerCritere } from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, Selecteur, ZoneTexte } from "@/components/ui/base";
import type { FicheVue } from "@/lib/recrutement/fiche";
import { dateFr } from "@/lib/recrutement/regles";
import { dateHeure } from "@/lib/format";
import ModelesCandidature from "./ModelesCandidature";
import s from "./recrutement.module.css";

const LIBELLE_PROPOSITION: Record<string, string> = {
  envoyee: "Envoyée", negociation: "En négociation", declinee: "Déclinée", acceptee: "Acceptée",
};
const LIBELLE_CRITERE: Record<string, string> = {
  competences: "Compétences", experience: "Expérience", motivation: "Motivation",
  communication: "Communication", questions_candidat: "Questions du candidat",
};

type Props = { fiche: FicheVue; modifiable: boolean; recharger: () => Promise<void>; poste?: string };

export default function BlocsCandidature({ fiche, modifiable, recharger, poste }: Props) {
  const [message, setMessage] = useState<string | null>(null);
  return (
    <>
      {fiche.messages.length > 0 && (
        <section aria-labelledby="h-messages">
          <h3 id="h-messages">Messages au candidat</h3>
          <ul className={s.liste}>
            {fiche.messages.map((m, i) => (
              <li key={i}>{m.type === "accuse" ? "Accusé de réception" : "Refus poli"} : <Badge statut={m.statut === "envoye" ? "succes" : m.statut === "echec" ? "erreur" : "neutre"}>{m.statut === "envoye" ? "Envoyé" : m.statut === "echec" ? "Échec d'envoi" : "En attente"}</Badge> <span className="legende">({dateHeure(m.quand)})</span></li>
            ))}
          </ul>
        </section>
      )}
      <ModelesCandidature fiche={fiche} poste={poste ?? ""} />
      {fiche.colonne === "Offre envoyée" && (
        <section aria-labelledby="h-prop">
          <h3 id="h-prop">Proposition</h3>
          <p>Statut : <Badge statut="neutre">{fiche.proposition ? LIBELLE_PROPOSITION[fiche.proposition] : "Non renseigné"}</Badge></p>
          {fiche.rh && fiche.proposition !== "acceptee" && (
            <div className={s.actions}>
              {(["envoyee", "negociation", "declinee", "acceptee"] as const).map((st) => (
                <Bouton key={st} variante="secondaire" compact onClick={async () => {
                  const r = await actionChangerProposition(fiche.id, st);
                  if (r.statut === "ok") { setMessage(`Proposition : ${LIBELLE_PROPOSITION[st]}.`); await recharger(); }
                  else setMessage("Le statut n'a pas pu être enregistré. Réessaie.");
                }}>{LIBELLE_PROPOSITION[st]}</Bouton>
              ))}
            </div>
          )}
          {fiche.proposition === "acceptee" && <p className="legende">Proposition acceptée : les autres candidatures seront refusées à l'intégration.</p>}
          {message && <Banniere statut="info"><p>{message}</p></Banniere>}
        </section>
      )}

      {fiche.preselection.length > 0 && (
        <section aria-labelledby="h-pre">
          <h3 id="h-pre">Questions de présélection</h3>
          <ul className={s.liste}>
            {fiche.preselection.map((p, i) => (
              <li key={i}>{p.libelle} : <strong>{p.reponse ? "Oui" : "Non"}</strong>{p.eliminatoire && !p.reponse && <> <Badge statut="attention">À revoir</Badge></>}</li>
            ))}
          </ul>
          {fiche.preselection.some((p) => p.eliminatoire && !p.reponse) && (
            <p className="legende">Une réponse éliminatoire ne correspond pas. Ce signalement n'est pas une décision : c'est toi qui décides.</p>
          )}
        </section>
      )}

      {fiche.rh && fiche.doublons !== undefined && fiche.doublons > 0 && (
        <section aria-labelledby="h-doublons">
          <h3 id="h-doublons">Autres candidatures</h3>
          <Banniere statut="info"><p>Cette personne a aussi postulé à {fiche.doublons} autre{fiche.doublons > 1 ? "s" : ""} offre{fiche.doublons > 1 ? "s" : ""}. Rien n'est bloqué : c'est une information.</p></Banniere>
        </section>
      )}

      {fiche.entretiens.filter((e) => e.statut === "realise").map((e) => (
        <Grille key={e.id} fiche={fiche} entretienId={e.id} titre={`${e.type} du ${dateFr(e.debut.slice(0, 10))}`} modifiable={modifiable} recharger={recharger}
          observations={fiche.grille.filter((g) => g.entretienId === e.id)} />
      ))}
    </>
  );
}

function Grille({ fiche, entretienId, titre, modifiable, recharger, observations }: {
  fiche: FicheVue; entretienId: string; titre: string; modifiable: boolean; recharger: () => Promise<void>; observations: FicheVue["grille"];
}) {
  const [critere, setCritere] = useState("competences");
  const [texte, setTexte] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  return (
    <section aria-labelledby={`h-grille-${entretienId}`}>
      <h3 id={`h-grille-${entretienId}`}>Grille : {titre}</h3>
      <p className="legende">Observations factuelles par critère. Aucune note ni score n'est attribué ; on ajoute une observation, on ne la modifie pas.</p>
      {observations.length === 0 ? <p className="vide">Aucune observation.</p> : (
        <ul className={s.liste}>
          {observations.map((o, i) => <li key={i}><strong>{LIBELLE_CRITERE[o.critere] ?? o.critere}</strong> : {o.observation} <span className="legende">({dateHeure(o.quand)})</span></li>)}
        </ul>
      )}
      {modifiable && (
        <div className={s.pile}>
          <Selecteur id={`crit-${entretienId}`} libelle="Critère" value={critere} onChange={(e) => setCritere(e.target.value)}>
            {Object.entries(LIBELLE_CRITERE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Selecteur>
          <ZoneTexte id={`obs-${entretienId}`} libelle="Observation factuelle" value={texte} onChange={(e) => setTexte(e.target.value)} erreur={erreur ?? undefined} />
          <Bouton variante="secondaire" compact disabled={texte.trim() === ""} onClick={async () => {
            const r = await actionEvaluerCritere(fiche.id, entretienId, critere, texte);
            if (r.statut === "ok") { setTexte(""); setErreur(null); await recharger(); }
            else setErreur("L'observation n'a pas pu être enregistrée.");
          }}>Ajouter l'observation</Bouton>
        </div>
      )}
    </section>
  );
}
