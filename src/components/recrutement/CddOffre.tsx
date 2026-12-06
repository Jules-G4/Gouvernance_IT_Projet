"use client";
/**
 * D-327 (RG-REC-139) : le RH complète le motif légal, les dates et la précision du CDD sur SON offre. Information interne : jamais montrée aux candidats.
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { actionEnregistrerCddOffre } from "@/app/(app)/recrutement/actions";
import { Banniere, Bouton, Carte } from "@/components/ui/base";
import type { CddVue } from "@/lib/recrutement/demandes";
import ChampsCdd, { type ValeursChampsCdd } from "./ChampsCdd";
import s from "./recrutement.module.css";

export default function CddOffre({ offreId, cdd }: { offreId: string; cdd: CddVue | null }) {
  const routeur = useRouter();
  const [v, setV] = useState<ValeursChampsCdd>({ cddMotif: cdd?.motif ?? "", cddDateDebut: cdd?.dateDebut ?? "", cddDateFin: cdd?.dateFin ?? "", cddPrecision: cdd?.precision ?? "" });
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);
  const [occupe, setOccupe] = useState(false);
  async function enregistrer() {
    setOccupe(true); setMessage(null); setErreurs({});
    try {
      const r = await actionEnregistrerCddOffre(offreId, { ...v });
      if (r.statut === "session") { window.location.assign("/connexion"); return; }
      if (r.statut === "ok") { setMessage({ type: "succes", texte: "Motif du CDD enregistré." }); routeur.refresh(); return; }
      if (r.statut === "echec") { setErreurs(r.champs ?? {}); setMessage({ type: "erreur", texte: r.message ?? "Le motif n'a pas pu être enregistré." }); return; }
      setMessage({ type: "erreur", texte: "Oups, cette action n'est pas pour toi." });
    } catch { setMessage({ type: "erreur", texte: "Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie." }); }
    finally { setOccupe(false); }
  }
  return (
    <Carte as="section" aria-labelledby="h-cdd" className={s.pile}>
      <h2 id="h-cdd">Motif du CDD</h2>
      <p className="legende">Information interne, reprise dans l&apos;offre de contrat. Les candidats ne la voient pas.</p>
      {!cdd && <Banniere statut="attention"><p>Motif non renseigné : il est obligatoire pour établir le contrat.</p></Banniere>}
      {message && <Banniere statut={message.type === "succes" ? "succes" : "erreur"}><p>{message.texte}</p></Banniere>}
      <div className={s.formulaire}>
        <ChampsCdd v={v} onChange={(k, val) => setV((x) => ({ ...x, [k]: val }))} erreurs={erreurs} prefixe="o-cdd" />
        <div className={s.actions}><Bouton type="button" enCours={occupe} onClick={enregistrer}>Enregistrer le motif</Bouton></div>
      </div>
    </Carte>
  );
}
