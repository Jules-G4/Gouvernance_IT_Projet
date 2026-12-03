"use client";
/** D-207 : roue d'attente dans un lien-bouton pendant que la page suivante se charge (à placer DANS le lien). */
import { useLinkStatus } from "next/link";
import s from "./ui.module.css";

export default function RouetLien() {
  const { pending } = useLinkStatus();
  return pending ? <><span className={s.rouet} aria-hidden="true" /><span className="sr-only"> (chargement)</span></> : null;
}
