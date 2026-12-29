"use client";
/**
 * D-672 (spec UX 19/12 §2.4) : grille d'évaluation par critères, en étoiles, à avis INDÉPENDANTS. Les avis des autres personnes n'arrivent du serveur
 * qu'après la soumission du sien. Un avis soumis ne se modifie plus. Aide à la lecture : aucune moyenne, aucun classement, aucune décision.
 */
import { useCallback, useEffect, useState } from "react";
import { actionLireAvis, actionSoumettreAvis } from "@/app/(app)/recrutement/actions";
import { Banniere, Bouton } from "@/components/ui/base";
import type { VueAvis } from "@/lib/recrutement/evaluation-regles";
import s from "./recrutement.module.css";

const Etoiles = ({ n }: { n: number }) => <span aria-label={`${n} étoiles sur 5`} className={s.etoilesFixes}>{"★".repeat(n)}{"☆".repeat(5 - n)}</span>;

export default function GrilleCriteres({ carteId, modifiable }: { carteId: string; modifiable: boolean }) {
  const [avis, setAvis] = useState<VueAvis | null>(null);
  const [saisie, setSaisie] = useState<Record<string, number>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const charger = useCallback(async () => {
    try { const r = await actionLireAvis(carteId); if ("statut" in r && r.statut === "ok" && "avis" in r) setAvis(r.avis); else setMessage("La grille n'a pas pu être ouverte."); }
    catch { setMessage("La grille n'a pas pu être ouverte."); }
  }, [carteId]);
  useEffect(() => { void charger(); }, [charger]);
  if (!avis) return <p className="legende" role="status">{message ?? "Je prépare la grille…"}</p>;
  async function soumettre() {
    setOccupe(true); setMessage(null);
    try {
      const r = await actionSoumettreAvis(carteId, saisie);
      if ("statut" in r && r.statut === "ok" && "avis" in r) setAvis(r.avis);
      else setMessage("message" in r && typeof r.message === "string" ? r.message : "Oups, ton avis n'a pas été enregistré. Réessaie.");
    } catch { setMessage("Oups, ton avis n'a pas été enregistré. Réessaie."); }
    setOccupe(false);
  }
  const complet = avis.criteres.every((c) => saisie[c]);
  return (
    <div className={s.grilleCriteres}>
      <p className="legende">{avis.nbAvis === 0 ? "Aucun avis reçu." : avis.nbAvis === 1 ? "1 avis reçu." : `${avis.nbAvis} avis reçus.`} Avis indépendants : chaque personne note avant de voir les autres.</p>
      {message && <Banniere statut="erreur"><p>{message}</p></Banniere>}
      {avis.aSoumis ? (
        <>
          <ul className={s.lignesCriteres}>{avis.criteres.map((c) => <li key={c}><span>{c}</span><Etoiles n={avis.miens[c] ?? 0} /></li>)}</ul>
          {avis.autres.map((a) => (
            <div key={a.evaluateurId} className={s.avisAutre}>
              <strong>{a.evaluateurNom}</strong>
              <ul className={s.lignesCriteres}>{avis.criteres.map((c) => <li key={c}><span>{c}</span><Etoiles n={a.notes[c] ?? 0} /></li>)}</ul>
            </div>
          ))}
          <p className="legende">Ton avis est enregistré. Il aide à préparer la décision, il ne la prend pas.</p>
        </>
      ) : modifiable ? (
        <>
          <ul className={s.lignesCriteres}>
            {avis.criteres.map((c) => (
              <li key={c}>
                <span id={`crit-${carteId}-${c}`}>{c}</span>
                <span role="radiogroup" aria-labelledby={`crit-${carteId}-${c}`} className={s.etoilesSaisie}>
                  {[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" role="radio" aria-checked={saisie[c] === n} aria-label={`${n} étoile${n > 1 ? "s" : ""}`} className={s.etoileBouton} data-on={(saisie[c] ?? 0) >= n ? "oui" : undefined} onClick={() => setSaisie((x) => ({ ...x, [c]: n }))}>★</button>)}
                </span>
              </li>
            ))}
          </ul>
          <Bouton compact enCours={occupe} disabled={!complet} onClick={soumettre}>Soumettre mon avis</Bouton>
          <p className="legende">Les avis des autres s&apos;afficheront après le tien. Un avis soumis ne se modifie plus.</p>
        </>
      ) : <p className="legende">Cette candidature est fermée : plus d&apos;avis possible.</p>}
    </div>
  );
}
