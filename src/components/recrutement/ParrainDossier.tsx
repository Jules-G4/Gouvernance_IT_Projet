"use client";
/**
 * D-303 (RG-ONB-PAR-01, 02) : bloc « Parrain d'intégration » de la fiche d'onboarding (RH). Choix dans la liste des parrains possibles
 * (calculée et revérifiée par le serveur) et avancement des 3 tâches du parrain, en lecture.
 */
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { actionChoisirParrain } from "@/app/(app)/recrutement/actions";
import { Bouton, Carte, Selecteur } from "@/components/ui/base";
import { dateFr } from "@/lib/recrutement/regles";
import type { OptionParrain, TacheParrainVue } from "@/lib/recrutement/parrain";
import s from "./recrutement.module.css";

export default function ParrainDossier({ onboardingId, actuel, options, taches }: { onboardingId: string; actuel: OptionParrain | null; options: OptionParrain[]; taches: TacheParrainVue[] }) {
  const routeur = useRouter();
  const [choix, setChoix] = useState(actuel ? String(actuel.id) : "");
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();
  const liste = actuel && !options.some((o) => o.id === actuel.id) ? [actuel, ...options] : options;
  return (
    <Carte as="section" aria-labelledby="t-parrain" className={s.blocFiche}>
      <h2 id="t-parrain">Parrain d&apos;intégration</h2>
      <form className={s.coutOffre} onSubmit={(e) => { e.preventDefault(); setErreur(null); demarrer(async () => {
        const r = await actionChoisirParrain(onboardingId, choix === "" ? null : Number(choix));
        if (r.statut === "ok") routeur.refresh(); else setErreur("message" in r && typeof r.message === "string" ? r.message : "Oups, le parrain n'a pas été enregistré. Réessaie.");
      }); }}>
        <Selecteur id="parrain" libelle="Collègue du même service" value={choix} onChange={(e) => setChoix(e.target.value)}>
          <option value="">Aucun parrain</option>
          {liste.map((o) => <option key={o.id} value={o.id}>{o.libelle}</option>)}
        </Selecteur>
        <Bouton type="submit" variante="secondaire" enCours={enCours} disabled={choix === (actuel ? String(actuel.id) : "")}>Enregistrer</Bouton>
      </form>
      {erreur && <p role="alert" className={s.etapeAttention}>{erreur}</p>}
      {actuel && (
        <ul className={s.taches} aria-label="Tâches du parrain">
          {taches.map((t) => <li key={t.numero} className={s.tache}><span aria-hidden="true">{t.faite ? "✓" : "○"}</span> {t.libelle} <span className={s.meta}>· {t.faite ? "faite" : `pour le ${dateFr(t.echeance)}`}</span></li>)}
        </ul>
      )}
    </Carte>
  );
}
