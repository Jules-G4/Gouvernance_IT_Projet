"use client";
/**
 * D-245 (M7) : suivi de l'offre envoyée (délai de réponse, réponse du candidat). N'avance pas la carte :
 * le passage en « Intégré » ou « Refusé » reste un geste du Kanban.
 * RG-REC-119 (D-281) : l'offre de contrat en PDF se télécharge ici (le serveur relit le droit et le type de contrat).
 */
import { useState } from "react";
import { actionSuivreOffre } from "@/app/(app)/recrutement/actions";
import { Bouton, Champ, LienBouton, Selecteur } from "@/components/ui/base";
import { LIBELLE_REPONSE_OFFRE } from "@/lib/recrutement/libelles-echanges";
import type { FicheVue } from "@/lib/recrutement/fiche";
import { dateFr } from "@/lib/recrutement/regles";
import s from "./recrutement.module.css";

export default function SuiviOffre({ fiche, modifiable, apres }: { fiche: FicheVue; modifiable: boolean; apres: () => Promise<void> }) {
  const suivi = fiche.suiviOffre;
  const [delai, setDelai] = useState(suivi?.delai ?? "");
  const [reponse, setReponse] = useState(suivi?.reponse ?? "");
  const [message, setMessage] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  if (!suivi) return null;
  async function enregistrer() {
    setOccupe(true); setMessage(null);
    try {
      const r = await actionSuivreOffre(fiche.id, delai || null, reponse || null);
      if ("statut" in r && r.statut === "ok") { setMessage("Suivi enregistré."); await apres(); }
      else setMessage("message" in r && typeof r.message === "string" ? r.message : "Oups, ça n'a pas marché.");
    } catch { setMessage("Oups, ça n'a pas marché : rien n'a été enregistré."); }
    setOccupe(false);
  }
  return (
    <section className={s.pile} aria-labelledby="titre-suivi-offre">
      <h3 id="titre-suivi-offre">Suivi de l&apos;offre</h3>
      {!modifiable ? (
        <p>{suivi.reponse ? LIBELLE_REPONSE_OFFRE[suivi.reponse] : "Pas encore de réponse"}{suivi.delai ? ` · réponse attendue avant le ${dateFr(suivi.delai)}` : ""}</p>
      ) : (
        <div className={s.pile}>
          <Champ id="offre-delai" libelle="Réponse attendue avant le" type="date" value={delai} onChange={(e) => setDelai(e.target.value)} />
          <Selecteur id="offre-reponse" libelle="Réponse du candidat" value={reponse} onChange={(e) => setReponse(e.target.value)}>
            <option value="">Pas encore de réponse</option>
            {Object.entries(LIBELLE_REPONSE_OFFRE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Selecteur>
          <p className={s.legende}>Pour intégrer ou refuser la personne, déplace sa carte dans le tableau.</p>
          <div className={s.actions}>
            <Bouton compact disabled={occupe} onClick={enregistrer}>Enregistrer le suivi</Bouton>
            {suivi.offreContrat && <LienBouton href={`/recrutement/offre-contrat/${fiche.id}`} variante="secondaire">Offre de contrat (PDF)</LienBouton>}
          </div>
          {suivi.offreContrat && <p className={s.legende}>Le PDF reprend l&apos;emploi, le contrat et la période d&apos;essai ; complète la rémunération, la date d&apos;entrée et le lieu avant de l&apos;envoyer.</p>}
        </div>
      )}
      {message && <p role="status" className={s.legende}>{message}</p>}
    </section>
  );
}
