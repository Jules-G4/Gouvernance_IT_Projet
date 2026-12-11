"use client";
/**
 * D-303 (RG-REC-130), D-404 : coût de diffusion de l'offre (facultatif, montant HT total), RH seulement. Il se saisit à la PUBLICATION (formulaire de l'offre) et se corrige ici :
 * une ligne lisible en tête de l'offre (total, coût par candidature, coût par embauche), « Modifier » ouvre le champ. Sert au coût moyen par recrutement de People analytics.
 * Le serveur relit le droit et valide le montant.
 */
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { actionEnregistrerCoutOffre } from "@/app/(app)/recrutement/actions";
import { Bouton, Champ } from "@/components/ui/base";
import s from "./recrutement.module.css";

const eur = (n: number) => `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(n)} €`;

export default function CoutOffre({ offreId, cout, candidatures, embauches }: { offreId: string; cout: number | null; /** Candidatures reçues sur l'offre. */ candidatures: number; /** Candidats intégrés. */ embauches: number }) {
  const routeur = useRouter();
  const [edition, setEdition] = useState(false);
  const [valeur, setValeur] = useState(cout === null ? "" : String(cout).replace(".", ","));
  const [message, setMessage] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();
  return (
    <section aria-labelledby="t-cout-offre" className={s.barreCout}>
      <h2 id="t-cout-offre" className={s.titreCout}>Coût de diffusion</h2>
      {!edition && (
        <p className={s.resumeCout}>
          {cout === null
            ? <span>Non renseigné (annonces payantes, cabinet…).</span>
            : <>
                <strong>{eur(cout)} HT</strong>
                <span>{candidatures > 0 ? `${eur(cout / candidatures)} par candidature (${candidatures})` : "aucune candidature pour l'instant"}</span>
                <span>{embauches > 0 ? `${eur(cout / embauches)} par embauche (${embauches})` : "aucune embauche pour l'instant"}</span>
              </>}
        </p>
      )}
      {!edition && <Bouton variante="discret" compact onClick={() => { setEdition(true); setMessage(null); }}>{cout === null ? "Renseigner" : "Modifier"}</Bouton>}
      {edition && (
        <form className={s.coutOffre} onSubmit={(e) => { e.preventDefault(); setMessage(null); demarrer(async () => {
          const r = await actionEnregistrerCoutOffre(offreId, valeur);
          if (r.statut === "ok") { setEdition(false); routeur.refresh(); } else setMessage("message" in r && typeof r.message === "string" ? r.message : "Oups, le coût n'a pas été enregistré. Réessaie.");
        }); }}>
          <Champ id="cout-offre" libelle="Montant HT total, en euros" aide="Laisse vide pour effacer." inputMode="decimal" value={valeur} onChange={(e) => setValeur(e.target.value)} />
          <Bouton type="submit" variante="secondaire" enCours={enCours}>Enregistrer</Bouton>
          <Bouton type="button" variante="discret" onClick={() => { setEdition(false); setValeur(cout === null ? "" : String(cout).replace(".", ",")); }}>Annuler</Bouton>
        </form>
      )}
      {message && <p role="alert" className={s.etapeAttention}>{message}</p>}
    </section>
  );
}
