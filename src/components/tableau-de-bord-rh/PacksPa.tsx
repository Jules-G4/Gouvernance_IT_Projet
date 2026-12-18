"use client";
/**
 * D-640 (RG-PA-BIB-07, 08) : onglet « Packs » de People analytics : des documents prêts pour un destinataire (direction, représentants du personnel, équipe RH), assemblés
 * à partir des rapports de la bibliothèque, à télécharger en PDF ou en Excel (une feuille par rapport, filtres dans « Informations »). RH seulement.
 * Le navigateur n'envoie que des codes (pack, format, service) ; le serveur calcule avec les mêmes seuils de confidentialité. Pas d'envoi planifié ni de pack manager (à valider).
 */
import { useState } from "react";
import { actionTelechargerPack } from "@/app/(app)/people-analytics/actions";
import { Banniere, Bouton, Carte, Selecteur } from "@/components/ui/base";
import { DIRECTIONS } from "@/lib/tableau-de-bord-rh/effectifs";
import { entreeRapportParCode, PACKS } from "@/lib/tableau-de-bord-rh/bibliotheque-regles";
import s from "@/components/recrutement/recrutement.module.css";
import r from "./rapports-pa.module.css";

export default function PacksPa() {
  const [service, setService] = useState("");
  const [occupe, setOccupe] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);
  async function telecharger(pack: string, format: "pdf" | "xlsx") {
    setOccupe(`${pack}-${format}`); setMessage(null);
    try {
      const res = await actionTelechargerPack(pack, format, service || undefined);
      if (res.statut === "session") { window.location.assign("/connexion"); return; }
      if (res.statut !== "ok") { setMessage({ type: "erreur", texte: "Le pack n'a pas pu être produit : réessaie." }); return; }
      const bin = atob(res.base64), o = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) o[i] = bin.charCodeAt(i);
      const url = URL.createObjectURL(new Blob([o], { type: res.mime }));
      const a = document.createElement("a"); a.href = url; a.download = res.nomFichier; a.click(); URL.revokeObjectURL(url);
      setMessage({ type: "succes", texte: `Fichier prêt : ${res.nomFichier}` });
    } catch { setMessage({ type: "erreur", texte: "Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie." }); }
    finally { setOccupe(null); }
  }
  return (
    <div className={s.pile}>
      <Carte as="section" aria-labelledby="h-packs" className={s.pile}>
        <h2 id="h-packs">Packs par destinataire</h2>
        <p className="legende">Un pack réunit plusieurs rapports dans un seul document, prêt à envoyer. Les groupes de moins de 5 personnes sont toujours regroupés ou masqués.</p>
        <div className={r.filtreRapports}>
          <Selecteur id="pack-service" libelle="Service" value={service} onChange={(e) => setService(e.target.value)}>
            <option value="">Toute l&apos;entreprise</option>
            {[...DIRECTIONS].sort((x, y) => x.libelle.localeCompare(y.libelle, "fr")).map((d) => <option key={d.code} value={d.code}>{d.libelle}</option>)}
          </Selecteur>
        </div>
        {message && <Banniere statut={message.type === "succes" ? "succes" : "erreur"}><p>{message.texte}</p></Banniere>}
        <div className={r.packs}>
          {PACKS.map((p) => (
            <Carte key={p.code} as="article" aria-labelledby={`h-pack-${p.code}`} className={r.pack}>
              <h3 id={`h-pack-${p.code}`}>{p.titre}</h3>
              <p className="legende">Pour : {p.destinataire}. {p.description}</p>
              <ul aria-label={`Contenu de ${p.titre}`}>{p.rapports.map((c) => <li key={c}>{entreeRapportParCode(c)?.titre}</li>)}</ul>
              <div className={s.actions}>
                <Bouton type="button" enCours={occupe === `${p.code}-pdf`} disabled={occupe !== null} onClick={() => telecharger(p.code, "pdf")}>Télécharger le PDF</Bouton>
                <Bouton type="button" variante="secondaire" enCours={occupe === `${p.code}-xlsx`} disabled={occupe !== null} onClick={() => telecharger(p.code, "xlsx")}>Télécharger l&apos;Excel</Bouton>
              </div>
            </Carte>
          ))}
        </div>
      </Carte>
    </div>
  );
}
