"use client";
/** D-672 : étiquettes libres d'une candidature (Data, SIRH, Paris…), ajout rapide et retrait. 8 au plus ; aucune information sensible (contrôle serveur, RG-FIL-16). */
import { useEffect, useState } from "react";
import { actionAjouterEtiquette, actionListerEtiquettes, actionRetirerEtiquette } from "@/app/(app)/recrutement/actions";
import { Icone } from "@/components/ui/Icone";
import s from "./recrutement.module.css";

export default function EtiquettesCandidat({ carteId, modifiable }: { carteId: string; modifiable: boolean }) {
  const [liste, setListe] = useState<string[] | null>(null);
  const [texte, setTexte] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  useEffect(() => { actionListerEtiquettes(carteId).then((r) => setListe("statut" in r && r.statut === "ok" && "etiquettes" in r ? r.etiquettes : []), () => setListe([])); }, [carteId]);
  const appliquer = (r: unknown) => {
    const x = r as { statut?: string; etiquettes?: string[]; message?: string };
    if (x.statut === "ok" && x.etiquettes) { setListe(x.etiquettes); setMessage(null); return true; }
    setMessage(x.message ?? "Oups, ça n'a pas marché."); return false;
  };
  if (liste === null) return null;
  return (
    <div className={s.etiquettesFiche}>
      <span className="legende">Étiquettes</span>
      <ul className={s.pastillesEtiquettes}>
        {liste.map((e) => (
          <li key={e}><span className={s.etiquetteLibre}>{e}{modifiable && <button type="button" aria-label={`Retirer l'étiquette ${e}`} onClick={async () => appliquer(await actionRetirerEtiquette(carteId, e))}><Icone nom="croix" taille={12} /></button>}</span></li>
        ))}
      </ul>
      {modifiable && (
        <form onSubmit={async (ev) => { ev.preventDefault(); if (texte.trim() && appliquer(await actionAjouterEtiquette(carteId, texte))) setTexte(""); }}>
          <input className={s.champEtiquette} value={texte} maxLength={30} onChange={(e) => setTexte(e.target.value)} placeholder="+ ajouter" aria-label="Ajouter une étiquette" />
        </form>
      )}
      {message && <p className="legende" role="status">{message}</p>}
    </div>
  );
}
