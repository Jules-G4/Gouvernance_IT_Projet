/**
 * D-383 : pastille « i » de définition d'un indicateur (audit People analytics 10/12) : texte court, ouvert au clic ou au clavier (<details>, sans script).
 * Chaque tuile et chaque bloc de chiffres en porte une : « ce qu'on calcule, sur quelle période, avec quel seuil ».
 */
import type { ReactNode } from "react";
import s from "./info.module.css";

export default function Info({ nom, children }: { /** Nom de l'indicateur (étiquette accessible). */ nom: string; children: ReactNode }) {
  return (
    <details className={s.info}>
      <summary aria-label={`Définition : ${nom}`} title={`Définition : ${nom}`}><span aria-hidden="true">i</span></summary>
      <p className={s.texte}>{children}</p>
    </details>
  );
}
