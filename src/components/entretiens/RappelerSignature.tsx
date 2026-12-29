"use client";
/** « Rappeler » (RG-ENT-91, PIL-09) : un rappel par entretien et par jour, dans l'application seulement ; le serveur applique la limite et revérifie le statut. */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { actionRappelerSignature } from "@/app/(app)/entretiens/actions";
import { Badge, Bouton } from "@/components/ui/base";

const ERR = "Oups, ça n'a pas marché : aucun rappel n'est parti. Vérifie ta connexion, puis réessaie.";

export default function RappelerSignature({ id, nom, dejaRappele }: { id: string; nom: string; dejaRappele: boolean }) {
  const routeur = useRouter();
  const [fait, setFait] = useState(dejaRappele);
  const [message, setMessage] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  async function rappeler() {
    if (occupe || fait) return;
    setOccupe(true); setMessage(null);
    try {
      const r = await actionRappelerSignature(id);
      if (r.statut === "ok") { setFait(true); setMessage(`Rappel envoyé à ${nom} dans l'application.`); routeur.refresh(); }
      else if (r.statut === "echec" && "code" in r && r.code === "ENT_DEJA_RAPPELE") setFait(true);
      else setMessage(r.statut === "echec" ? r.message : "Tu n'as pas accès à cette action.");
    } catch { setMessage(ERR); } finally { setOccupe(false); }
  }
  return (
    <>
      {fait ? <Badge statut="neutre" data-testid="badge-rappele">Rappelé aujourd&apos;hui</Badge>
        : <Bouton variante="discret" compact enCours={occupe} data-testid="bouton-rappeler" aria-label={`Rappeler ${nom}`} onClick={rappeler}>Rappeler</Bouton>}
      {message && <span className="legende" role="status" aria-live="polite">{message}</span>}
    </>
  );
}
