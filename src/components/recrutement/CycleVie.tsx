"use client";
/**
 * D-402 : « Onboarding/Offboarding » = deux volets d'une même page d'entrée, de vrais onglets (Arrivées · Départs). Sur écran tactile, un balayage horizontal
 * franc bascule d'un volet à l'autre (même navigation que le toucher d'un onglet : aucune règle ni donnée changée). Le balayage est ignoré dans un champ de saisie, une
 * zone qui défile horizontalement ou un geste trop court ou trop penché ; un utilisateur qui réduit les animations n'est pas concerné (aucun effet animé).
 */
import { useRouter } from "next/navigation";
import { useRef, type ReactNode } from "react";
import { Onglets } from "@/components/ui/base";

const VOLETS = { arrivees: "/onboarding", departs: "/onboarding/departs" } as const;

export default function CycleVie({ actif, departsEnCours = 0, children }: { actif: "arrivees" | "departs"; /** Dossiers de départ en cours (compteur de l'onglet). */ departsEnCours?: number; children: ReactNode }) {
  const routeur = useRouter();
  const debut = useRef<{ x: number; y: number } | null>(null);
  function fin(e: React.TouchEvent) {
    const d = debut.current; debut.current = null;
    if (!d) return;
    const dx = e.changedTouches[0].clientX - d.x; const dy = e.changedTouches[0].clientY - d.y;
    if (Math.abs(dx) < 90 || Math.abs(dy) > 45 || Math.abs(dx) < 2 * Math.abs(dy)) return;
    if (dx < 0 && actif === "arrivees") routeur.push(VOLETS.departs);
    if (dx > 0 && actif === "departs") routeur.push(VOLETS.arrivees);
  }
  function commence(e: React.TouchEvent) {
    const t = e.target as HTMLElement;
    if (t.closest("input, textarea, select, table, [role=listbox], [data-pas-de-balayage]")) { debut.current = null; return; }
    debut.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }
  return (
    <div onTouchStart={commence} onTouchEnd={fin} style={{ display: "contents" }}>
      <Onglets etiquette="Onboarding et offboarding" onglets={[
        { href: VOLETS.arrivees, libelle: "Onboarding (arrivées)", actif: actif === "arrivees" },
        { href: VOLETS.departs, libelle: "Offboarding (départs)", actif: actif === "departs", ...(departsEnCours > 0 ? { compteur: departsEnCours, aideCompteur: departsEnCours > 1 ? "dossiers de départ en cours" : "dossier de départ en cours" } : {}) },
      ]} />
      {children}
    </div>
  );
}
