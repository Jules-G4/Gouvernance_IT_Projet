"use client";
/**
 * D-303 (RG-REC-130) : coût de diffusion de l'offre (facultatif), en bas du tableau de l'offre, RH seulement.
 * Sert au coût moyen par recrutement de People analytics. Le serveur relit le droit et valide le montant.
 */
import { useState, useTransition } from "react";
import { actionEnregistrerCoutOffre } from "@/app/(app)/recrutement/actions";
import { Bouton, Carte, Champ } from "@/components/ui/base";
import s from "./recrutement.module.css";

export default function CoutOffre({ offreId, cout }: { offreId: string; cout: number | null }) {
  const [valeur, setValeur] = useState(cout === null ? "" : String(cout).replace(".", ","));
  const [message, setMessage] = useState<{ ok: boolean; texte: string } | null>(null);
  const [enCours, demarrer] = useTransition();
  return (
    <Carte as="section" aria-labelledby="t-cout-offre" className={s.blocFiche}>
      <h2 id="t-cout-offre">Coût de diffusion</h2>
      <form className={s.coutOffre} onSubmit={(e) => { e.preventDefault(); setMessage(null); demarrer(async () => {
        const r = await actionEnregistrerCoutOffre(offreId, valeur);
        setMessage(r.statut === "ok" ? { ok: true, texte: "Coût enregistré." } : { ok: false, texte: "message" in r && typeof r.message === "string" ? r.message : "Oups, le coût n'a pas été enregistré. Réessaie." });
      }); }}>
        <Champ id="cout-offre" libelle="Montant HT en euros (facultatif)" aide="Annonces, cabinet… Sert au coût moyen par recrutement." inputMode="decimal" value={valeur} onChange={(e) => setValeur(e.target.value)} />
        <Bouton type="submit" variante="secondaire" enCours={enCours}>Enregistrer</Bouton>
      </form>
      {message && <p role={message.ok ? "status" : "alert"} className={message.ok ? "legende" : s.etapeAttention}>{message.texte}</p>}
    </Carte>
  );
}
