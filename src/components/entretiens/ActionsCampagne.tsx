"use client";
/**
 * Supprimer ou annuler une campagne (RG-ENT-22, RH_ADMIN en vue RH), depuis la page de suivi.
 * Les nombres affichés (entretiens, commencés, signés) viennent du serveur et sont renvoyés avec la confirmation : la base les recompte
 * et refuse l'action s'ils ont changé. Le motif d'annulation est choisi dans une liste fermée ; le complément (200 caractères au plus)
 * n'est lu que par le service RH. Aucune notification n'est envoyée.
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { actionAnnulerCampagne, actionSupprimerCampagne } from "@/app/(app)/entretiens/actions";
import { Banniere, Bouton, Selecteur, ZoneTexte } from "@/components/ui/base";
import type { Comptage } from "@/lib/entretiens/campagnes";
import { COMPLEMENT_MAX, LIBELLE_MOTIF, MOTIFS_ANNULATION } from "@/lib/entretiens/regles";
import s from "./entretiens.module.css";

const ERR = "Oups, ça n'a pas marché : rien n'a été modifié. Vérifie ta connexion, puis réessaie.";
const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? "s" : ""}`;

export default function ActionsCampagne({ id, nom, comptage, peutSupprimer, peutAnnuler }: { id: string; nom: string; comptage: Comptage; peutSupprimer: boolean; peutAnnuler: boolean }) {
  const routeur = useRouter();
  const [mode, setMode] = useState<"supprimer" | "annuler" | null>(null);
  const [motif, setMotif] = useState("");
  const [complement, setComplement] = useState("");
  const [champs, setChamps] = useState<Record<string, string>>({});
  const [erreur, setErreur] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);

  const resume = `Cette campagne compte ${pluriel(comptage.total, "entretien")}, dont ${pluriel(comptage.commences, "commencé")} et ${pluriel(comptage.signes, "signé")}.`;

  async function confirmer() {
    if (occupe) return;                                   // un double clic ne relance rien
    setOccupe(true); setErreur(null); setChamps({});
    try {
      if (mode === "supprimer") {
        const r = await actionSupprimerCampagne(id, comptage);
        if (r.statut === "ok") { routeur.push("/entretiens?onglet=campagnes"); return; }
        setErreur(r.statut === "echec" ? r.message : ERR);
      } else if (mode === "annuler") {
        const r = await actionAnnulerCampagne(id, { motif, complement, confirmation: comptage });
        if (r.statut === "ok") { setMode(null); routeur.refresh(); return; }
        if (r.statut === "echec") { setChamps(r.champs ?? {}); setErreur(r.message); } else setErreur(ERR);
      }
    } catch { setErreur(ERR); }
    setOccupe(false);
  }

  return (
    <section className={s.pile} aria-labelledby="actions-campagne">
      <h2 id="actions-campagne">Actions sur la campagne</h2>
      {mode === null && (
        <div className={s.actions}>
          {peutSupprimer && <Bouton variante="danger" onClick={() => setMode("supprimer")}>Supprimer la campagne</Bouton>}
          {peutAnnuler && <Bouton variante="danger" onClick={() => setMode("annuler")}>Annuler la campagne</Bouton>}
        </div>
      )}
      {mode === null && !peutSupprimer && peutAnnuler && <p className="legende">Un entretien est commencé : la campagne ne peut plus être supprimée, seulement annulée.</p>}
      {mode !== null && (
        <form className={s.formulaire} onSubmit={(e) => { e.preventDefault(); confirmer(); }} aria-label={mode === "supprimer" ? `Supprimer ${nom}` : `Annuler ${nom}`}>
          <Banniere statut="attention" titre={mode === "supprimer" ? "Supprimer définitivement cette campagne ?" : "Annuler cette campagne ? C'est définitif."}>
            <p>{resume}</p>
            {mode === "supprimer"
              ? <p>Aucun entretien n&apos;est commencé : la campagne et ses entretiens vides disparaîtront.</p>
              : <p>Les entretiens signés sont conservés tels quels. Les autres restent consultables en lecture seule sous le statut « Annulé » et ne comptent plus dans l&apos;avancement. Aucune notification n&apos;est envoyée.</p>}
          </Banniere>
          {erreur && <Banniere statut="erreur"><p>{erreur}</p></Banniere>}
          {mode === "annuler" && (
            <>
              <Selecteur id="annulation-motif" libelle="Motif" obligatoire value={motif} onChange={(x) => setMotif(x.target.value)} erreur={champs.motif}>
                <option value="">Choisis un motif…</option>
                {MOTIFS_ANNULATION.map((m) => <option key={m} value={m}>{LIBELLE_MOTIF[m]}</option>)}
              </Selecteur>
              <ZoneTexte id="annulation-complement" libelle="Complément (facultatif)" value={complement} maxLength={COMPLEMENT_MAX} rows={3} onChange={(x) => setComplement(x.target.value)} erreur={champs.complement}
                aide={`Ne mentionne aucune personne ni donnée de santé. Visible du seul service RH. ${complement.length} / ${COMPLEMENT_MAX} caractères.`} />
            </>
          )}
          <div className={s.actions}>
            <Bouton type="submit" variante="danger" disabled={occupe || (mode === "annuler" && motif === "")}>
              {mode === "supprimer" ? "Oui, supprimer la campagne" : "Oui, annuler la campagne"}
            </Bouton>
            <Bouton type="button" variante="secondaire" disabled={occupe} onClick={() => { setMode(null); setErreur(null); setChamps({}); }}>Non, garder la campagne</Bouton>
          </div>
        </form>
      )}
    </section>
  );
}
