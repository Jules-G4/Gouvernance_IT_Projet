"use client";
/**
 * D-324 (idée 26) : cloche de notifications regroupées. Elle réutilise la carte « À faire maintenant » (une ligne par sujet, nombres seuls, jamais de nom
 * de candidat ou d'absent) : rien de nouveau n'est calculé ni stocké. Le nombre est chargé sans bloquer la page, gardé 3 minutes dans l'onglet.
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { actionNotifications, type LigneCloche } from "@/app/(app)/accueil/actions";
import { Icone } from "@/components/ui/Icone";
import s from "./coquille.module.css";

const CLE = "jules-cloche";
const DUREE_MS = 3 * 60 * 1000;

export default function Cloche() {
  const [lignes, setLignes] = useState<LigneCloche[] | null>(null);
  const [ouvert, setOuvert] = useState(false);
  const racine = useRef<HTMLDivElement>(null);

  async function charger(force = false) {
    try {
      const c = force ? null : sessionStorage.getItem(CLE);
      if (c) { const o = JSON.parse(c) as { t: number; l: LigneCloche[] }; if (Date.now() - o.t < DUREE_MS) { setLignes(o.l); return; } }
    } catch { /* cache illisible : on relit */ }
    const r = await actionNotifications();
    if (r.statut !== "ok") return;
    setLignes(r.lignes);
    try { sessionStorage.setItem(CLE, JSON.stringify({ t: Date.now(), l: r.lignes })); } catch { /* stockage plein ou refusé */ }
  }

  useEffect(() => {
    const t = setTimeout(() => void charger(), 1500);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!ouvert) return;
    const clic = (e: MouseEvent) => { if (racine.current && !racine.current.contains(e.target as Node)) setOuvert(false); };
    const touche = (e: KeyboardEvent) => { if (e.key === "Escape") setOuvert(false); };
    document.addEventListener("mousedown", clic);
    document.addEventListener("keydown", touche);
    return () => { document.removeEventListener("mousedown", clic); document.removeEventListener("keydown", touche); };
  }, [ouvert]);

  if (lignes === null) return null;
  const actions = lignes.filter((l) => !l.information);
  const infos = lignes.filter((l) => l.information);
  return (
    <div className={s.cloche} ref={racine}>
      <button type="button" className={s.clocheBouton} aria-expanded={ouvert} aria-haspopup="true" aria-controls="cloche-liste"
        aria-label={actions.length ? `Notifications : ${actions.length} à faire` : "Notifications : rien à faire"}
        onClick={() => { setOuvert((o) => !o); if (!ouvert) void charger(true); }}>
        <Icone nom="cloche" taille={20} />
        {actions.length > 0 && <span className={s.clochePastille} aria-hidden="true">{actions.length}</span>}
      </button>
      {ouvert && (
        <div id="cloche-liste" className={s.clocheListe} role="region" aria-label="Notifications">
          {lignes.length === 0 && <p className="legende">Tout est à jour.</p>}
          {actions.length > 0 && <p className={s.clocheTitre}>À faire</p>}
          <ul>{actions.map((l) => <li key={l.id}><Link href={l.href} onClick={() => setOuvert(false)}>{l.texte}</Link></li>)}</ul>
          {infos.length > 0 && <p className={s.clocheTitre}>En cours</p>}
          <ul>{infos.map((l) => <li key={l.id}><Link href={l.href} onClick={() => setOuvert(false)}>{l.texte}</Link></li>)}</ul>
        </div>
      )}
    </div>
  );
}
