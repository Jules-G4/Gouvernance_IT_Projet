"use client";
/**
 * D-303 (RG-REC-131 à 133) : bloc « Approbation de l'offre » de la fiche candidat. Le RH gestionnaire propose un salaire brut mensuel ;
 * le manager de l'offre (ou le RH en secours) approuve ou refuse avec un motif. Contrôles affichés : SMIC et médiane du poste (3 personnes min.).
 * Tout est relu et décidé côté serveur ; le bloc ne s'affiche pas pour qui n'a rien à voir.
 */
import { useCallback, useEffect, useState, useTransition } from "react";
import { actionDeciderApprobation, actionDemanderApprobation, actionLireApprobation } from "@/app/(app)/recrutement/actions";
import { Badge, Bouton, Champ } from "@/components/ui/base";
import type { ApprobationVue } from "@/lib/recrutement/approbation";
import { euros } from "@/lib/recrutement/smic";
import s from "./recrutement.module.css";

const LIBELLE = { en_attente: "En attente d'approbation", approuvee: "Salaire approuvé", refusee: "Salaire refusé" } as const;
const TON = { en_attente: "attention", approuvee: "succes", refusee: "erreur" } as const;

export default function ApprobationOffre({ carteId }: { carteId: string }) {
  const [v, setV] = useState<ApprobationVue | null>(null);
  const [salaire, setSalaire] = useState("");
  const [motif, setMotif] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();
  const charger = useCallback(async () => {
    const r = await actionLireApprobation(carteId);
    if (r.statut === "ok" && "approbation" in r) { setV(r.approbation); if (r.approbation?.salaire) setSalaire(String(r.approbation.salaire).replace(".", ",")); }
  }, [carteId]);
  useEffect(() => { void charger(); }, [charger]);
  if (!v) return null;
  const appeler = (f: () => Promise<{ statut: string; message?: string }>) => { setErreur(null); demarrer(async () => { const r = await f(); if (r.statut === "ok") await charger(); else setErreur(typeof r.message === "string" ? r.message : "Oups, ça n'a pas marché. Réessaie."); }); };
  return (
    <section aria-labelledby="h-approbation" className={s.blocFiche}>
      <h3 id="h-approbation">Approbation de l&apos;offre {v.statut && <Badge statut={TON[v.statut]}>{LIBELLE[v.statut]}</Badge>}</h3>
      {v.salaire !== null && (
        <ul className={s.liste}>
          <li>Salaire proposé : <strong>{euros(v.salaire)}</strong> brut mensuel{v.demandePar ? ` (demandé par ${v.demandePar})` : ""}</li>
          <li>{v.smic ?? "SMIC respecté."}</li>
          <li>{v.mediane === null ? "Médiane du poste : non comparable (moins de 3 personnes)." : `Médiane du poste : ${euros(v.mediane)} (${v.ecart! > 0 ? "+" : ""}${v.ecart} %).`}</li>
          {v.statut !== "en_attente" && v.decidePar && <li>Décision de {v.decidePar}{v.motif ? ` : ${v.motif}` : ""}</li>}
        </ul>
      )}
      {v.peutDemander && (
        <form className={s.coutOffre} onSubmit={(e) => { e.preventDefault(); appeler(() => actionDemanderApprobation(carteId, salaire)); }}>
          <Champ id={`salaire-${carteId}`} libelle="Salaire brut mensuel proposé (€)" inputMode="decimal" value={salaire} onChange={(e) => setSalaire(e.target.value)} />
          <Bouton type="submit" variante="secondaire" enCours={enCours}>{v.statut ? "Redemander l'approbation" : "Demander l'approbation"}</Bouton>
        </form>
      )}
      {v.peutDecider && (
        <div className={s.coutOffre}>
          <Bouton enCours={enCours} onClick={() => appeler(() => actionDeciderApprobation(carteId, true, ""))}>Approuver</Bouton>
          <Champ id={`motif-${carteId}`} libelle="Motif si tu refuses" value={motif} onChange={(e) => setMotif(e.target.value)} maxLength={255} />
          <Bouton variante="refus" enCours={enCours} onClick={() => appeler(() => actionDeciderApprobation(carteId, false, motif))}>Refuser</Bouton>
        </div>
      )}
      {erreur && <p role="alert" className={s.etapeAttention}>{erreur}</p>}
    </section>
  );
}
