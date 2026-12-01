/**
 * Bloc (2) de l'accueil copilote : l'état du jour, une ligne avec icône + mot (jamais la couleur seule).
 * Présentation seule : l'état est calculé par src/lib/accueil-phrases.ts depuis la carte « À faire maintenant ».
 * Région role="status" : le changement de nombre est annoncé aux lecteurs d'écran.
 */
import Link from "next/link";
import BulleJules from "@/components/jules/BulleJules";
import { Icone, type NomIcone } from "@/components/ui/Icone";
import type { EtatJour } from "@/lib/accueil-phrases";
import { COPILOTE } from "@/lib/libelles-accueil";
import st from "./accueil.module.css";

export default function EtatDuJour({ etat }: { etat: EtatJour | null }) {
  // Aucune affirmation quand la carte n'existe pas : le conteneur reste, pour que l'annonce d'un changement soit lue
  if (etat === null) return <div role="status" className={st.etatJour} hidden />;
  let icone: NomIcone;
  let classe: string;
  let contenu: React.ReactNode;
  if (etat.genre === "a_jour") {
    icone = "coche"; classe = st.etatBon; contenu = <strong>{COPILOTE.toutAJour}</strong>;
  } else if (etat.genre === "en_cours") {
    icone = "info"; classe = st.etatBon; contenu = <strong>{COPILOTE.suivisEnCours(etat.total)}</strong>;
  } else if (etat.genre === "panne") {
    icone = "attention"; classe = st.etatPanne;
    contenu = <><strong>{COPILOTE.panne}</strong> {COPILOTE.panneSuite} <Link href="/" className="lien-autonome">{COPILOTE.reessayer}</Link></>;
  } else {
    icone = "info"; classe = st.etatActions;
    contenu = (
      <>
        <strong>{COPILOTE.actionsAttendent(etat.total)}</strong>
        {etat.enRetard > 0 && <span className={st.etatRetard}><Icone nom="attention" taille={16} /> {COPILOTE.dontEnRetard(etat.enRetard)}</span>}
      </>
    );
  }
  // Jules parle : l'état du jour est dit dans sa bulle (icône + mot, jamais la couleur seule)
  return (
    <BulleJules role="status" className={`${st.etatJour} ${classe}`}>
      <span className={st.etatLigne}>
        <span className={st.etatIcone} aria-hidden="true"><Icone nom={icone} taille={20} /></span>
        <span className={st.etatTexte}>{contenu}</span>
      </span>
    </BulleJules>
  );
}
