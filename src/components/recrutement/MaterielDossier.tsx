"use client";
/** D-332 (RG-ONB-MAT-01) : bloc « Matériel et accès IT » de la fiche d'onboarding (RH). Échéances calculées avant l'arrivée. */
import { actionCocherMateriel } from "@/app/(app)/recrutement/actions";
import { Carte } from "@/components/ui/base";
import type { TacheVueCycle } from "@/lib/recrutement/cycle-regles";
import ListeTachesCycle from "./ListeTachesCycle";
import s from "./recrutement.module.css";

export default function MaterielDossier({ onboardingId, taches }: { onboardingId: string; taches: TacheVueCycle[] }) {
  return (
    <Carte as="section" aria-labelledby="t-materiel" className={s.blocFiche}>
      <h2 id="t-materiel">Matériel et accès IT</h2>
      <p className="legende">À préparer avant l&apos;arrivée. Coche chaque étape quand elle est faite ; les retards remontent dans « À faire ».</p>
      <ListeTachesCycle etiquette="Matériel et accès IT" taches={taches} cocher={(code, fait) => actionCocherMateriel(onboardingId, code, fait)} />
    </Carte>
  );
}
