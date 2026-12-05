"use client";
/** D-303 (RG-ONB-PAR-02) : cases des 3 tâches du parrain ; le serveur vérifie que la personne connectée est bien le parrain. */
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { actionCocherTacheParrain } from "@/app/(app)/recrutement/actions";
import { Carte } from "@/components/ui/base";
import { dateFr } from "@/lib/recrutement/regles";
import type { FilleulVue } from "@/lib/recrutement/parrain";
import s from "./recrutement.module.css";

export default function MesParrainages({ filleuls }: { filleuls: FilleulVue[] }) {
  const routeur = useRouter();
  const [enCours, demarrer] = useTransition();
  const [erreur, setErreur] = useState(false);
  return (
    <>
      {erreur && <p role="alert" className={s.etapeAttention}>Oups, la tâche n&apos;a pas été enregistrée. Réessaie.</p>}
      {filleuls.map((f) => (
        <Carte as="section" key={f.onboardingId} aria-labelledby={`t-${f.onboardingId}`} className={s.blocFiche}>
          <h2 id={`t-${f.onboardingId}`}>{f.prenom} {f.nom}</h2>
          <p className={s.meta}>{f.poste} · arrivée le {dateFr(f.arrivee)}</p>
          <ul className={s.taches}>
            {f.taches.map((t) => (
              <li key={t.numero} className={s.tache}>
                <label>
                  <input type="checkbox" checked={t.faite} disabled={enCours} onChange={(e) => { setErreur(false); const fait = e.target.checked; demarrer(async () => { const r = await actionCocherTacheParrain(f.onboardingId, t.numero, fait); if (r.statut === "ok") routeur.refresh(); else setErreur(true); }); }} />
                  {t.libelle}
                </label>
                <span className={s.meta}>pour le {dateFr(t.echeance)}</span>
              </li>
            ))}
          </ul>
        </Carte>
      ))}
    </>
  );
}
