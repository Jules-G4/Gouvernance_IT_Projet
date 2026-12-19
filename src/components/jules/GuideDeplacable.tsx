"use client";
/** Cadre commun des panneaux guides de Jules : ancré en bas à droite, déplaçable par la poignée, position mémorisée (voir useGuideDeplacable). */
import type { ReactNode } from "react";
import { JULES_TIROIR as T } from "@/lib/libelles-jules";
import { useGuideDeplacable } from "./useGuideDeplacable";
import s from "./accompagnement.module.css";

export default function GuideDeplacable({ children }: { children: ReactNode }) {
  const { ref, style, poignee } = useGuideDeplacable();
  return (
    <div ref={ref} className={s.guide} style={style} data-halo-bulle role="status" aria-live="polite">
      <button type="button" className={s.poignee} aria-label={T.deplacerAria} title={T.deplacerAria} {...poignee}>
        <span aria-hidden="true">⠿</span> {T.deplacer}
      </button>
      <div className={s.guideContenu}>{children}</div>
    </div>
  );
}
