"use client";
/**
 * D-491 (RG-REC-161, 163) : parcours d'entretiens modifiable depuis la vue de l'offre (RH sur ses offres). Retirer un entretien occupé est refusé par le serveur.
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { actionEnregistrerParcoursOffre } from "@/app/(app)/recrutement/actions";
import { Banniere, Bouton } from "@/components/ui/base";
import { validerParcours } from "@/lib/recrutement/parcours-regles";
import EditeurParcours from "./EditeurParcours";

export default function PanneauParcours({ offreId, etapes: initial, typeContrat }: { offreId: string; etapes: string[]; typeContrat: string }) {
  const routeur = useRouter();
  const [ouvert, setOuvert] = useState(false);
  const [etapes, setEtapes] = useState(initial);
  const [memo, setMemo] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const [message, setMessage] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);
  async function enregistrer() {
    const v = validerParcours(etapes);
    if (!v.ok) { setMessage({ type: "erreur", texte: "Définis de 1 à 5 entretiens nommés, sans doublon." }); return; }
    setOccupe(true);
    const r = await actionEnregistrerParcoursOffre(offreId, v.etapes, memo).catch(() => null);
    setOccupe(false);
    if (r && "statut" in r && r.statut === "ok") { setMessage({ type: "succes", texte: "Parcours enregistré." }); setOuvert(false); routeur.refresh(); return; }
    setMessage({ type: "erreur", texte: r && "statut" in r && r.statut === "echec" ? r.message : "Oups, ça n'a pas marché : rien n'a été modifié." });
  }
  return (
    <section aria-label="Parcours d'entretiens">
      <p className="legende">Entretiens : {initial.join(" › ")} <Bouton type="button" variante="discret" compact aria-expanded={ouvert} onClick={() => { setOuvert(!ouvert); setMessage(null); }}>{ouvert ? "Fermer" : "Modifier le parcours"}</Bouton></p>
      {message && <Banniere statut={message.type === "succes" ? "succes" : "erreur"}><p>{message.texte}</p></Banniere>}
      {ouvert && (
        <div>
          <EditeurParcours etapes={etapes} onChange={setEtapes} memoriser={memo} onMemoriser={setMemo} typeContrat={typeContrat} />
          <Bouton enCours={occupe} onClick={enregistrer}>Enregistrer le parcours</Bouton>
        </div>
      )}
    </section>
  );
}
