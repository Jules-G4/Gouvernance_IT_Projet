"use client";
/**
 * Tableau de bord RH de l'accueil, REPLIÉ par défaut (retour d'Elsa PAYAN, D-099) : un bouton « Voir le tableau de bord ».
 * Les 6 cartes ne demandent leurs chiffres au serveur (une action par carte, mêmes contrôles qu'avant) QU'À L'OUVERTURE ;
 * l'état ouvert/fermé est mémorisé le temps de la session du navigateur (sessionStorage : une valeur « 1 », aucune donnée, rien côté serveur).
 * Le bloc « Aide à la lecture » est DANS le tableau : fermé avec lui. Aucun calcul dans le navigateur.
 */
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { actionCarteTableauRh, type ReponseActionCarte } from "@/app/(app)/tableau-de-bord-rh/actions";
import AideALaLecture from "@/components/people-insights/AideALaLecture";
import { Carte } from "@/components/ui/base";
import { Icone } from "@/components/ui/Icone";
import { TBRH } from "@/lib/libelles-tableau-rh";
import type { CarteTbrh as NomCarte } from "@/lib/tableau-de-bord-rh/services";
import BulleTbrh from "./BulleTbrh";
import CarteTbrh from "./CarteTbrh";
import st from "./tbrh.module.css";

export const CLE_SESSION_TBRH = "tbrh-ouvert";
export type LuesTbrh = Partial<Record<NomCarte, ReponseActionCarte>>;

export function SqueletteCarte({ carte }: { carte: NomCarte }) {
  return (
    <Carte className={st.carte} aria-busy="true" aria-label={`${TBRH.cartes[carte]} : ${TBRH.chargement}`}>
      <div className={st.entete}><h3>{TBRH.cartes[carte]}</h3></div>
      <div className={st.squelette} aria-hidden="true">
        <span className={st.squeletteChiffre} />
        <span className={st.squeletteBarre} />
        <span className={st.squeletteBarre} />
      </div>
      <span className="sr-only">{TBRH.chargement}</span>
    </Carte>
  );
}

/** Présentation seule (aucun accès au serveur) : utilisée par le composant ci-dessous et par les tests et pages d'exemple. */
export function VueTableauRh({ ouvert, cartes, lues, onBasculer }: { ouvert: boolean; cartes: NomCarte[]; lues: LuesTbrh; onBasculer: () => void }) {
  const idCorps = useId();
  const toutLu = cartes.every((x) => lues[x] !== undefined);
  return (
    <section className={st.bloc} aria-labelledby="tbrh-titre">
      <div className={st.enteteBloc}>
        <h2 id="tbrh-titre">{TBRH.titreBloc}</h2>
        <button type="button" className={st.basculeBloc} aria-expanded={ouvert} aria-controls={ouvert ? idCorps : undefined} onClick={onBasculer}>
          <span>{ouvert ? TBRH.masquerTableau : TBRH.voirTableau}</span>
          <Icone nom={ouvert ? "chevronHaut" : "chevronBas"} />
        </button>
      </div>
      <p className={st.liaison}>{TBRH.liaison}</p>
      {ouvert && (
        <div id={idCorps} className={st.corpsBloc}>
          {toutLu && (
            <BulleTbrh cartes={{ effectifs: lues.effectifs ?? null, repartition: lues.repartition ?? null, recrutement: lues.recrutement ?? null, entretiens: lues.entretiens ?? null, onboarding: lues.onboarding ?? null }} />
          )}
          <ul className={st.grille}>
            {cartes.map((x) => (
              <li key={x}>{lues[x] ? <CarteTbrh carte={x} initial={lues[x] as ReponseActionCarte} /> : <SqueletteCarte carte={x} />}</li>
            ))}
          </ul>
          <AideALaLecture />
        </div>
      )}
    </section>
  );
}

export default function TableauRhRepliable({ cartes }: { cartes: NomCarte[] }) {
  const [ouvert, setOuvert] = useState(false);
  const [lues, setLues] = useState<LuesTbrh>({});
  const demande = useRef(false);

  const charger = useCallback(() => {
    if (demande.current) return; // première ouverture seulement : une lecture par carte
    demande.current = true;
    for (const x of cartes) {
      actionCarteTableauRh(x)
        .catch((): ReponseActionCarte => ({ statut: "erreur" }))
        .then((r) => setLues((l) => ({ ...l, [x]: r })));
    }
  }, [cartes]);

  // état mémorisé dans la session du navigateur : relu après l'affichage (le rendu serveur est toujours « fermé »)
  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(CLE_SESSION_TBRH) === "1") { setOuvert(true); charger(); }
    } catch { /* stockage indisponible : le tableau reste fermé */ }
  }, [charger]);

  function basculer() {
    const suite = !ouvert;
    setOuvert(suite);
    try { window.sessionStorage.setItem(CLE_SESSION_TBRH, suite ? "1" : "0"); } catch { /* sans effet */ }
    if (suite) charger();
  }

  return <VueTableauRh ouvert={ouvert} cartes={cartes} lues={lues} onBasculer={basculer} />;
}
