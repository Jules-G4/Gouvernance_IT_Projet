"use client";
/**
 * D-202 : « commande spéciale » : retirer un refus (RH seulement ; le serveur relit le rôle). Motif obligatoire, tracé dans l'historique ;
 * la candidature revient à « Nouveau ». Replié par défaut : ce n'est pas un geste courant.
 */
import { useState } from "react";
import { actionRetirerRefus } from "@/app/(app)/recrutement/actions";
import { Banniere, Bouton, Repliable, ZoneTexte } from "@/components/ui/base";
import s from "./recrutement.module.css";

export default function RetirerRefus({ carteId, onFait }: { carteId: string; onFait: () => Promise<void> }) {
  const [motif, setMotif] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  async function retirer() {
    if (!motif.trim()) { setErreur("Explique en quelques mots pourquoi tu retires le refus."); return; }
    setOccupe(true); setErreur(null);
    try {
      const r = await actionRetirerRefus(carteId, motif);
      if ("statut" in r && r.statut === "ok") { await onFait(); return; }
      setErreur("message" in r && typeof r.message === "string" ? r.message : "Oups, le refus n'a pas été retiré.");
    } catch { setErreur("Oups, le refus n'a pas été retiré. Vérifie ta connexion, puis réessaie."); }
    setOccupe(false);
  }
  return (
    <Repliable resume="Commande spéciale : retirer le refus">
      <div className={s.pile}>
        <p className="legende">La candidature revient dans « Nouveau » ; le motif du refus est effacé et ton explication reste dans l&apos;historique. Impossible si l&apos;offre est pourvue ou annulée.</p>
        {erreur && <Banniere statut="erreur" role="alert"><p>{erreur}</p></Banniere>}
        <ZoneTexte id="motif-retrait" libelle="Pourquoi retirer ce refus ?" obligatoire value={motif} maxLength={255} onChange={(e) => { setMotif(e.target.value); setErreur(null); }} aide={`${motif.length} / 255 caractères`} />
        <div><Bouton variante="danger" disabled={occupe} onClick={retirer}>Retirer le refus</Bouton></div>
      </div>
    </Repliable>
  );
}
