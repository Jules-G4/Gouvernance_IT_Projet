"use client";
/** D-188 : préciser le motif d'un refus enregistré avec « Je préciserai le motif plus tard ». Liste fermée (RG-REC-13) ; le serveur relit les droits. */
import { useState } from "react";
import { actionPreciserMotif } from "@/app/(app)/recrutement/actions";
import { Banniere, Bouton, Selecteur, ZoneTexte } from "@/components/ui/base";
import { MOTIFS_REFUS } from "@/lib/recrutement/regles";
import s from "./recrutement.module.css";

export default function PreciserMotif({ carteId, onFait }: { carteId: string; onFait: () => Promise<void> }) {
  const [motif, setMotif] = useState("");
  const [commentaire, setCommentaire] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  async function enregistrer() {
    if (!motif) { setErreur("Choisis un motif de refus."); return; }
    setOccupe(true); setErreur(null);
    try {
      const r = await actionPreciserMotif(carteId, motif, commentaire);
      if ("statut" in r && r.statut === "ok") await onFait();
      else setErreur("message" in r && typeof r.message === "string" ? r.message : "Oups, le motif n'a pas été enregistré.");
    } catch { setErreur("Oups, le motif n'a pas été enregistré. Vérifie ta connexion, puis réessaie."); }
    setOccupe(false);
  }
  return (
    <section className={`${s.blocFiche} ${s.motifAPreciser}`} aria-labelledby="h-motif">
      <h3 id="h-motif">Motif du refus à préciser</h3>
      <p className="legende">Ce refus a été enregistré sans motif (« Je préciserai le motif plus tard »). Précise-le maintenant ; seuls le service RH et le manager de l&apos;offre le liront.</p>
      {erreur && <Banniere statut="erreur"><p>{erreur}</p></Banniere>}
      <Selecteur id="motif-plus-tard" libelle="Motif de refus" obligatoire value={motif} onChange={(e) => { setMotif(e.target.value); setErreur(null); }}>
        <option value="">À choisir</option>
        {MOTIFS_REFUS.map((m) => <option key={m} value={m}>{m}</option>)}
      </Selecteur>
      <ZoneTexte id="comm-motif-plus-tard" libelle="Commentaire (facultatif)" value={commentaire} onChange={(e) => setCommentaire(e.target.value)} aide={`${commentaire.length} / 255 caractères`} />
      <div><Bouton enCours={occupe} onClick={enregistrer}>Enregistrer le motif</Bouton></div>
    </section>
  );
}
