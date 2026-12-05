"use client";
/**
 * Bloc dépliable « Aide à la lecture » (People Insights), sous les 6 cartes du tableau de bord RH (M-PIN-01 à 90, RG-PIN-03).
 * FERMÉ PAR DÉFAUT, rien de mémorisé : au rechargement il se referme. Les chiffres ne sont demandés au serveur qu'À L'OUVERTURE
 * (une action serveur par indicateur, qui ne reçoit QUE le nom de l'indicateur). La phrase « Aide à la lecture, pas une décision. »
 * est dans l'en-tête, donc visible bloc fermé. Aucun calcul dans le navigateur.
 */
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { actionIndicateurPin, type ReponseActionPin } from "@/app/(app)/people-insights/actions";
import BulleJules from "@/components/jules/BulleJules";
import { Bouton } from "@/components/ui/base";
import { Icone } from "@/components/ui/Icone";
import { PIN } from "@/lib/libelles-people-insights";
import { phraseJulesPin } from "@/lib/people-insights/jules";
import type { IndicateurPin } from "@/lib/people-insights/services";
import Definition from "./Definition";
import { CorpsAbsenteisme, CorpsAnciennete, CorpsRotation, Vide } from "./corps";
import st from "./pin.module.css";

type Lecture = ReponseActionPin | { statut: "attente" };
const ATTENTE: Lecture = { statut: "attente" };
const TITRES: Record<IndicateurPin, { titre: string; info: string }> = {
  anciennete: PIN.anciennete, absenteisme: PIN.absenteisme, rotation: PIN.rotation,
};
const ORDRE: IndicateurPin[] = ["anciennete", "absenteisme", "rotation"];

function Squelette({ titre }: { titre: string }) {
  return (
    <div aria-busy="true" aria-label={`${titre} : ${PIN.chargement}`}>
      <div className={st.squelette} aria-hidden="true"><span className={st.squeletteChiffre} /><span className={st.squeletteBarre} /><span className={st.squeletteBarre} /></div>
      <span className="sr-only">{PIN.chargement}</span>
    </div>
  );
}

function Corps({ nom, rep, reessayer, attente }: { nom: IndicateurPin; rep: Lecture; reessayer: () => void; attente: boolean }) {
  switch (rep.statut) {
    case "attente": return <Squelette titre={TITRES[nom].titre} />;
    case "base_vide": return <Vide>{PIN.aucuneDonnee}</Vide>;
    case "limite": return <Vide>{PIN.limite}</Vide>;
    case "refuse": case "session": return <Vide>{PIN.refus}</Vide>;
    case "erreur":
      return (
        <div className={st.erreur} role="alert">
          <p className={st.vide}><Icone nom="attention" taille={18} /> {PIN.indisponible}</p>
          <Bouton variante="discret" onClick={reessayer} enCours={attente} aria-label={`${PIN.reessayer}, ${TITRES[nom].titre}`}>{PIN.reessayer}</Bouton>
        </div>
      );
  }
  if (nom === "anciennete") return <CorpsAnciennete d={rep as never} />;
  if (nom === "absenteisme") return <CorpsAbsenteisme d={rep as never} />;
  return <CorpsRotation d={rep as never} />;
}

export type LecturesPin = Record<IndicateurPin, Lecture>;

/** Présentation du bloc (aucun accès au serveur) : utilisée par AideALaLecture et par les pages d'exemple de la passe visuelle. */
export function VueAideALaLecture({
  ouvert, lues, enCours, onBasculer, onReessayer, integre = false,
}: { ouvert: boolean; lues: LecturesPin; enCours: IndicateurPin | null; onBasculer: () => void; onReessayer: (n: IndicateurPin) => void; /** D-273 : onglet « People Insights » de People analytics : titre simple (pas de bascule), chiffres affichés d'emblée. */ integre?: boolean }) {
  const idCorps = useId();
  const idTitre = useId();
  const phrase = ouvert ? phraseJulesPin(lues) : null;
  let corps: ReactNode = null;
  if (ouvert) {
    const base = lues.anciennete.statut === "ok" ? (lues.anciennete as { population?: number }).population : undefined;
    corps = (
      <div id={idCorps} className={st.corps}>
        {typeof base === "number" && <p className={st.population}>{PIN.population(base)}</p>}
        {phrase && <BulleJules role="status"><p>{phrase}</p></BulleJules>}
        <ul className={st.grille}>
          {ORDRE.map((n) => (
            <li key={n} className={n === "rotation" ? st.rotation : undefined}>
              <section className={st.indicateur} aria-labelledby={`${idTitre}-${n}`}>
                <div className={st.entete}>
                  <h3 id={`${idTitre}-${n}`}>{TITRES[n].titre}</h3>
                  <Definition titre={TITRES[n].titre} texte={TITRES[n].info} />
                </div>
                <Corps nom={n} rep={lues[n]} reessayer={() => onReessayer(n)} attente={enCours === n} />
              </section>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (integre) {
    return (
      <section className={st.bloc} aria-labelledby={idTitre}>
        <h2 id={idTitre}>{PIN.titreOnglet}</h2>
        <p className={st.sousTitre}>{PIN.sousTitre}</p>
        <p className={st.phrase}><strong>{PIN.phraseGras}</strong> {PIN.phraseSuite}</p>
        {corps}
      </section>
    );
  }
  return (
    <section className={st.bloc} aria-labelledby={idTitre}>
      <h2 id={idTitre} className={st.titre}>
        <button type="button" className={st.bascule} aria-expanded={ouvert} aria-controls={ouvert ? idCorps : undefined} onClick={onBasculer}>
          <span>{PIN.titre}</span>
          <Icone nom={ouvert ? "chevronHaut" : "chevronBas"} />
        </button>
      </h2>
      <p className={st.sousTitre}>{PIN.sousTitre}</p>
      <p className={st.phrase}><strong>{PIN.phraseGras}</strong> {PIN.phraseSuite}</p>
      {corps}
    </section>
  );
}

/** `integre` (D-273) : onglet de People analytics : les 3 indicateurs sont demandés dès l'affichage, sans clic (RG-PIN-03 reste vrai hors de l'onglet). */
export default function AideALaLecture({ integre = false }: { integre?: boolean } = {}) {
  const [ouvert, setOuvert] = useState(integre);
  const [lues, setLues] = useState<LecturesPin>({ anciennete: ATTENTE, absenteisme: ATTENTE, rotation: ATTENTE });
  const [enCours, setEnCours] = useState<IndicateurPin | null>(null);
  const demande = useRef(false);

  async function lire(nom: IndicateurPin) {
    let r: Lecture;
    try {
      r = await actionIndicateurPin(nom);
    } catch {
      r = { statut: "erreur" };
    }
    setLues((l) => ({ ...l, [nom]: r }));
  }

  function basculer() {
    const suite = !ouvert;
    setOuvert(suite);
    // première ouverture seulement : les 3 indicateurs sont demandés, chacun se remplit dès sa réponse
    if (suite && !demande.current) {
      demande.current = true;
      ORDRE.forEach((n) => void lire(n));
    }
  }

  async function reessayer(nom: IndicateurPin) {
    setEnCours(nom);
    setLues((l) => ({ ...l, [nom]: ATTENTE }));
    await lire(nom);
    setEnCours(null);
  }

  useEffect(() => {
    if (integre && !demande.current) {
      demande.current = true;
      ORDRE.forEach((n) => void lire(n));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [integre]);

  return <VueAideALaLecture integre={integre} ouvert={ouvert} lues={lues} enCours={enCours} onBasculer={basculer} onReessayer={(n) => void reessayer(n)} />;
}
