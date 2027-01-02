"use client";
/**
 * Signalements (RG-GTA-214 à 217) : formulaire et historique du collaborateur ; liste à prendre en compte pour le manager direct (ou le RH sans manager).
 * Affichage et saisie seulement : les droits sont recalculés sur le serveur.
 */
import { useState } from "react";
import { Bouton, Carte } from "@/components/ui/base";
import { actionCreerSignalement } from "@/app/(app)/absences/signalements/actions";
import { SIG } from "@/lib/libelles-temps-travail";
import type { SignalementLigne } from "@/lib/temps-travail/signalements";
import { dateFr } from "./feuille-format";
import s from "./feuille.module.css";

export default function SignalementsClient({ mes, destinataire = null }: { mes: SignalementLigne[]; /** RG-GTA-225 : à qui sont adressés mes signalements. */ destinataire?: string | null }) {
  const [nature, setNature] = useState("charge");
  const [message, setMessage] = useState("");
  const [retour, setRetour] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  const texte = (r: { statut: string; message?: string }) => r.statut === "echec" ? (r.message ?? SIG.erreur) : r.statut === "session" ? SIG.session : r.statut === "refuse" ? SIG.refus : SIG.erreur;

  async function envoyer() {
    setErreur(null); setRetour(null);
    const r = await actionCreerSignalement(nature, message);
    if (r.statut === "ok") { setRetour(SIG.envoye); setMessage(""); window.location.reload(); return; }
    setErreur(texte(r as { statut: string; message?: string }));
  }
  return (
    <div className={s.page}>
      <h1>{SIG.titre}</h1>
      <p>{SIG.intro}</p>
      <Carte>
        <div className={s.carte}>
          <label>{SIG.nature}
            <select value={nature} onChange={(e) => setNature(e.target.value)}>
              {Object.entries(SIG.natures).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <label>{SIG.message}
            <textarea value={message} maxLength={500} rows={3} onChange={(e) => setMessage(e.target.value)} />
          </label>
          <p className={s.gris}>{SIG.nonMedical}</p>
          {retour && <p role="status" className={s.retour}>{retour}</p>}
          {erreur && <p role="alert" className={s.retour}>{erreur}</p>}
          <div className={s.actions}><Bouton onClick={envoyer}>{SIG.envoyer}</Bouton></div>
        </div>
      </Carte>

      {destinataire && <p className="texte-2">{SIG.adresseA(destinataire)}</p>}
      <h2>{SIG.historique}</h2>
      {mes.length === 0 ? <p>{SIG.aucun}</p> : (
        <ul className={s.liste}>
          {mes.map((l) => <li key={l.id} className={s.jour}><strong>{SIG.natures[l.nature]}</strong><span>{dateFr(l.creeLe.slice(0, 10))}</span><span>{SIG.etats[l.statut]}</span></li>)}
        </ul>
      )}

    </div>
  );
}
