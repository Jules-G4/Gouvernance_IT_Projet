/** RG-CAL-17 (D-693) : « Planifier ». La réunion s'ouvre ici ; les entretiens restent dans les pages de leurs modules (simples liens). */
import Link from "next/link";
import { classeBouton } from "@/components/ui/bouton-classes";
import { Icone } from "@/components/ui/Icone";
import s from "./agenda.module.css";

export default function MenuPlanifier({ base, gestion }: { base: string; gestion: boolean }) {
  return (
    <details className={s.planifier}>
      <summary className={classeBouton({ variante: "principal" })}><Icone nom="ajouter" taille={18} />Planifier</summary>
      <ul className={s.menu}>
        <li><Link href={`${base}&reunion=nouvelle`} prefetch={false} scroll={false}>Réunion</Link></li>
        {gestion && <li><Link href="/entretiens" prefetch={false}>Entretien annuel ou de parcours</Link></li>}
        {gestion && <li><Link href="/recrutement/calendrier" prefetch={false}>Entretien de recrutement</Link></li>}
      </ul>
    </details>
  );
}
