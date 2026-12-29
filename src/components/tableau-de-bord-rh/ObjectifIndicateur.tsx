"use client";
/** D-672 : objectif d'un indicateur (affichage + réglage RH). Le statut « tenu / en retard » est calculé sur le serveur ; ici : saisie seulement. */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { actionEnregistrerObjectif } from "@/app/(app)/people-analytics/actions";
import { Bouton } from "@/components/ui/base";
import st from "./synthese.module.css";

export default function ObjectifIndicateur({ code, libelle, statut, valeur }: { code: string; libelle: string | null; statut: "tenu" | "en_retard" | null; valeur: string }) {
  const routeur = useRouter();
  const [ouvert, setOuvert] = useState(false);
  const [v, setV] = useState(valeur);
  const [message, setMessage] = useState<string | null>(null);
  async function enregistrer() {
    const r = await actionEnregistrerObjectif(code, v).catch(() => null);
    if (r && "statut" in r && r.statut === "ok") { setOuvert(false); setMessage(null); routeur.refresh(); }
    else setMessage(r && "message" in r && typeof r.message === "string" ? r.message : "L'objectif n'a pas été enregistré.");
  }
  return (
    <div className={st.objectif}>
      {libelle && <p className={st.variation}>{libelle}{statut && <> · <strong data-statut={statut}>{statut === "tenu" ? "tenu" : "en retard"}</strong></>}</p>}
      {!ouvert ? <button type="button" className="lien-autonome" onClick={() => setOuvert(true)}>{libelle ? "Modifier l'objectif" : "Définir un objectif"}</button> : (
        <div className={st.objectifForm}>
          <input aria-label="Valeur de l'objectif" inputMode="decimal" value={v} onChange={(e) => setV(e.target.value)} />
          <Bouton compact onClick={enregistrer}>Enregistrer</Bouton>
          <Bouton compact variante="discret" onClick={() => setOuvert(false)}>Annuler</Bouton>
          {message && <span className="legende" role="status">{message}</span>}
        </div>
      )}
    </div>
  );
}
