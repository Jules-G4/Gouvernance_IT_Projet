"use client";
/** D-143, RG-SUG-03 : case d'accord du collaborateur (souhaits d'entretien utilisés pour les suggestions), retirable à tout moment. */
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { actionAccordSuggestions } from "@/app/(app)/accueil/actions-suggestions";
import { Choix } from "@/components/ui/base";

export default function AccordSuggestions({ accord }: { accord: boolean }) {
  const routeur = useRouter();
  const [enCours, demarrer] = useTransition();
  const [erreur, setErreur] = useState(false);
  return (
    <div>
      <Choix
        checked={accord} disabled={enCours}
        onChange={(e) => {
          const v = e.target.checked;
          setErreur(false);
          demarrer(async () => {
            const r = await actionAccordSuggestions(v);
            if ("statut" in r && r.statut === "ok") routeur.refresh();
            else setErreur(true);
          });
        }}
      >
        Utiliser mes souhaits de mobilité et d&apos;évolution (entretien annuel) pour me suggérer des offres
      </Choix>
      {erreur && <p role="alert" className="legende">Oups, ton choix n&apos;a pas été enregistré. Réessaie dans un instant.</p>}
    </div>
  );
}
