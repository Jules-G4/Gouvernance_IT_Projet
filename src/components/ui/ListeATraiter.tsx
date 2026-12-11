/**
 * D-388 : bloc « À faire / À traiter » UNIQUE de l'application (Recrutement, Onboarding…) : une carte, une ligne par tâche
 * (étiquette de type, intitulé et détail, compteur bien visible, action à droite). Aucun lien souligné. Composant sans état, utilisable côté serveur.
 */
import { Badge, Carte, LienBouton, type Statut } from "@/components/ui/base";
import s from "./liste-a-traiter.module.css";

export interface LigneATraiter {
  cle: string;
  etiquette: { libelle: string; statut: Statut };
  /** Intitulé (personne, offre, sujet). */ titre: string;
  /** Précision en petit sous l'intitulé. */ detail?: string;
  /** Compteur affiché en grand à droite du texte. */ nombre?: number;
  href: string;
  /** Libellé de l'action (bouton). */ action: string;
}

export default function ListeATraiter({ titre = "À traiter", id, lignes, total, statutTotal = "attention", note, repliable = false }: {
  titre?: string; id: string; lignes: LigneATraiter[]; /** Nombre affiché dans la pastille (défaut : nombre de lignes). */ total?: number; statutTotal?: Statut; note?: string;
  /** D-405 : bloc replié par défaut derrière son titre et son compteur (la page garde sa place d'abord). */ repliable?: boolean;
}) {
  if (lignes.length === 0) return null;
  const entete = <><h2 id={id}>{titre}</h2><Badge statut={statutTotal}>{total ?? lignes.length}</Badge></>;
  const corps = (
    <>
      <ul className={s.liste}>
        {lignes.map((l) => (
          <li key={l.cle}>
            <span className={s.type}><Badge statut={l.etiquette.statut}>{l.etiquette.libelle}</Badge></span>
            <span className={s.texte}><strong>{l.titre}</strong>{l.detail && <span className={s.detail}>{l.detail}</span>}</span>
            {l.nombre !== undefined && <span className={s.nombre} aria-label={`${l.nombre}`}>{l.nombre}</span>}
            <LienBouton href={l.href} variante="secondaire" compact className={s.action}>{l.action}</LienBouton>
          </li>
        ))}
      </ul>
      {note && <p className="legende">{note}</p>}
    </>
  );
  return (
    <Carte as="section" aria-labelledby={id} className={s.carte}>
      {repliable
        ? <details className={s.repliable}><summary className={s.entete}>{entete}<span className={s.indice} aria-hidden="true" /></summary>{corps}</details>
        : <><div className={s.entete}>{entete}</div>{corps}</>}
    </Carte>
  );
}
