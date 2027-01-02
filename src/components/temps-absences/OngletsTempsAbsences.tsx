/**
 * Entrée unique « Temps et absences » du RH (RG-GTA-221) : trois onglets soulignés, dans l'ordre du travail
 * (ce qui attend une décision, l'équipe, les règles). La pastille compte les éléments à valider (absences, feuilles de temps, signalements).
 */
import Link from "next/link";
import { EnTetePage } from "@/components/ui/base";
import { TA } from "@/lib/libelles-temps-travail";
import s from "./temps-absences.module.css";

export default function OngletsTempsAbsences({ actif, aValider }: { actif: "valider" | "equipe" | "planning" | "regles"; aValider: number | null }) {
  return (
    <div className={s.page}>
      <EnTetePage titre={TA.titre} sousTitre={TA.contexte} />
      <nav aria-label={TA.etiquetteOnglets} className={s.onglets}>
        <Link href="/absences/a-valider" className={s.onglet} aria-current={actif === "valider" ? "page" : undefined}>
          {TA.aValider}{aValider ? <span className={s.pastille} aria-label={TA.pastille(aValider)}>{aValider}</span> : null}
        </Link>
        <Link href="/absences/equipe" className={s.onglet} aria-current={actif === "equipe" ? "page" : undefined}>{TA.equipe}</Link>
        <Link href="/absences/planning" className={s.onglet} aria-current={actif === "planning" ? "page" : undefined}>{TA.planning}</Link>
        <Link href="/absences/regles" className={s.onglet} aria-current={actif === "regles" ? "page" : undefined}>{TA.regles}</Link>
      </nav>
    </div>
  );
}
