"use client";
/**
 * Section masquable de « Mes absences » (D-083 point 5) : historique et brouillons.
 * L'état (ouvert ou replié) est mémorisé dans le navigateur de l'appareil (localStorage) : seulement le mot « ouvert » ou « replie »,
 * aucune donnée d'absence. Sans mémoire disponible, la valeur par défaut s'applique. Purement visuel : aucun droit n'en dépend.
 */
import { useEffect, useId, useState, type ReactNode } from "react";
import { Bouton } from "@/components/ui/base";
import s from "@/components/absences/absences.module.css";
import { ECRAN } from "@/lib/absences/ecrans";

export const CLE_SECTION = (id: string) => `jules.absences.${id}`;

export default function SectionRepliable({
  id, titre, nombre, ouvertParDefaut, children,
}: { id: string; titre: string; nombre: number; ouvertParDefaut: boolean; children: ReactNode }) {
  const [ouvert, setOuvert] = useState(ouvertParDefaut);
  const corps = useId();
  useEffect(() => {
    try {
      const v = localStorage.getItem(CLE_SECTION(id));
      if (v === "ouvert") setOuvert(true);
      else if (v === "replie") setOuvert(false);
    } catch { /* mémoire indisponible : valeur par défaut */ }
  }, [id]);
  const basculer = () => {
    const n = !ouvert;
    setOuvert(n);
    try { localStorage.setItem(CLE_SECTION(id), n ? "ouvert" : "replie"); } catch { /* le choix vaut pour cette page seulement */ }
  };
  return (
    <section className={s.pile} id={id} aria-labelledby={`titre-${id}`}>
      <div className={s.entre}>
        <h2 id={`titre-${id}`}>{titre} <span className={s.meta}>({nombre})</span></h2>
        <Bouton variante="secondaire" compact aria-expanded={ouvert} aria-controls={corps} onClick={basculer}>
          {ouvert ? ECRAN.masquerSection : ECRAN.afficherSection}<span className="sr-only"> : {titre}</span>
        </Bouton>
      </div>
      <div id={corps} hidden={!ouvert} className={s.pile}>{children}</div>
    </section>
  );
}
