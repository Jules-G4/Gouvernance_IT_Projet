/**
 * Bulle de dialogue de Jules (retour d'Elsa PAYAN du 20/11/2026) : toute phrase où Jules PARLE (accueil, recherche, tiroir, page de l'assistant)
 * est dite dans cette bulle : avatar, queue de bulle, corail doux de Jules, texte encre (contraste mesuré par test, 4,5:1 au minimum).
 * `queue` : à gauche (vers l'avatar), ou à droite quand le grand Jules est dessiné à côté (bandeau d'accueil, `sansAvatar`).
 */
import type { ReactNode } from "react";
import { JulesAvatar } from "./Jules";
import s from "./bulle.module.css";

export default function BulleJules({
  children, sansAvatar = false, queue = "gauche", taille = 36, className, ...reste
}: { children: ReactNode; sansAvatar?: boolean; queue?: "gauche" | "droite"; taille?: 24 | 36 | 48; className?: string } & Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "className">) {
  return (
    <div className={`${s.ligne} ${className ?? ""}`} {...reste}>
      {!sansAvatar && <JulesAvatar alt="" taille={taille} />}
      <div className={`${s.bulle} ${queue === "droite" ? s.queueDroite : s.queueGauche}`} data-bulle-jules>{children}</div>
    </div>
  );
}
