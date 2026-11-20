"use client";
/** Bouton « Jules » de l'en-tête (M-JUL-01, 02) : avatar + mot ; sur téléphone, avatar seul avec nom accessible. Aucun droit : il ouvre seulement le tiroir. */
import { JulesAvatar } from "@/components/jules/Jules";
import { JULES_TIROIR as T } from "@/lib/libelles-jules";
import { useJules } from "./ContexteJules";
import s from "./tiroir.module.css";

export default function BoutonJules({ variante }: { variante: "bureau" | "mobile" }) {
  const { ouvert, basculer } = useJules();
  return (
    <button
      type="button" data-bouton-jules className={`${s.bouton} ${variante === "mobile" ? s.boutonMobile : s.boutonBureau}`}
      aria-label={T.boutonAria} title={T.boutonInfobulle} aria-expanded={ouvert} aria-controls="tiroir-jules" aria-keyshortcuts="?"
      onClick={(e) => basculer(e.currentTarget)}
    >
      <JulesAvatar alt="" taille={24} />
      <span className={s.boutonTexte}>{T.bouton}</span>
    </button>
  );
}
