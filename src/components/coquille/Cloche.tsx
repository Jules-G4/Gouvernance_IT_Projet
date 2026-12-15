"use client";
/**
 * D-324 (idée 26) : cloche de notifications regroupées. Elle réutilise la carte « À faire maintenant » (une ligne par sujet, nombres seuls, jamais de nom
 * de candidat ou d'absent) : rien de nouveau n'est calculé ni stocké. Le nombre est chargé sans bloquer la page, gardé 3 minutes dans l'onglet.
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { actionMasquerNotifications, actionMasquerTache, actionNotifications, actionReafficherTaches, type LigneCloche } from "@/app/(app)/accueil/actions";
import { Icone } from "@/components/ui/Icone";
import { FAIRE } from "@/lib/libelles";
import { retirerLignes } from "./cloche-regles";
import s from "./coquille.module.css";

const CLE = "jules-cloche";
const DUREE_MS = 3 * 60 * 1000;

export default function Cloche() {
  const [lignes, setLignes] = useState<LigneCloche[] | null>(null);
  const [ouvert, setOuvert] = useState(false);
  const [masquees, setMasquees] = useState(0);
  const [lectureEnErreur, setLectureEnErreur] = useState(false);
  const [erreur, setErreur] = useState(false);
  const [enCours, setEnCours] = useState(false);
  const lecture = useRef(0);
  const declencheur = useRef<HTMLButtonElement>(null);
  const racine = useRef<HTMLDivElement>(null);

  async function charger(force = false) {
    try {
      const c = force ? null : sessionStorage.getItem(CLE);
      if (c) { const o = JSON.parse(c) as { t: number; l: LigneCloche[] }; if (Date.now() - o.t < DUREE_MS) { setLignes(o.l); return; } }
    } catch { /* cache illisible : on relit */ }
    const numero = ++lecture.current;
    const r = await actionNotifications().catch(() => null);
    if (numero !== lecture.current) return;
    if (!r || r.statut !== "ok") {
      setLignes((avant) => avant ?? []);
      setLectureEnErreur(true);
      return;
    }
    setLectureEnErreur(false);
    setLignes(r.lignes);
    setMasquees(r.masquees ?? 0);
    try { sessionStorage.setItem(CLE, JSON.stringify({ t: Date.now(), l: r.lignes })); } catch { /* stockage plein ou refusé */ }
  }

  useEffect(() => {
    const t = setTimeout(() => void charger(), 1500);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!ouvert) return;
    const clic = (e: MouseEvent) => { if (racine.current && !racine.current.contains(e.target as Node)) setOuvert(false); };
    const touche = (e: KeyboardEvent) => { if (e.key === "Escape") { setOuvert(false); declencheur.current?.focus(); } };
    document.addEventListener("mousedown", clic);
    document.addEventListener("keydown", touche);
    return () => { document.removeEventListener("mousedown", clic); document.removeEventListener("keydown", touche); };
  }, [ouvert]);

  function memoriser(l: LigneCloche[]) { try { sessionStorage.setItem(CLE, JSON.stringify({ t: Date.now(), l })); } catch { /* sans effet */ } }

  /**
   * D-425 : masque une ligne ou toutes (« C'est fait », RG-GTA-150). Le calcul serveur de la carte prend plusieurs secondes : les lignes
   * disparaissent TOUT DE SUITE à l'écran (mise à jour immédiate) ; si le serveur refuse, la liste réelle est relue et l'erreur affichée.
   */
  async function masquer(ids: string[] | "toutes") {
    if (!lignes || enCours) return;
    setEnCours(true);
    lecture.current++;
    const avant = lignes;
    const restantes = retirerLignes(avant, ids);
    setErreur(false); setLignes(restantes); setMasquees((m) => m + (avant.length - restantes.length)); memoriser(restantes);
    let ok = false;
    try { ok = (ids === "toutes" ? await actionMasquerNotifications() : await actionMasquerTache(ids[0])).statut === "ok"; } catch { ok = false; }
    if (!ok) { setErreur(true); setLignes(avant); memoriser(avant); setMasquees(masquees); }
    setEnCours(false);
  }
  async function reafficher() {
    lecture.current++;
    setErreur(false); setEnCours(true);
    try {
      if ((await actionReafficherTaches()).statut !== "ok") setErreur(true);
      else await charger(true);
    } catch { setErreur(true); }
    setEnCours(false);
  }

  if (lignes === null) return null;
  const actions = lignes.filter((l) => !l.information);
  const infos = lignes.filter((l) => l.information);
  const ligne = (l: LigneCloche) => (
    <li key={l.id} className={s.clocheLigne}>
      <Link href={l.href} onClick={() => setOuvert(false)}>{l.texte}</Link>
      <button type="button" className={s.clocheMasquer} disabled={enCours} aria-label={FAIRE.cloche.masquer(l.texte)} title={FAIRE.cloche.aide} onClick={() => void masquer([l.id])}>
        <Icone nom="croix" taille={16} />
      </button>
    </li>
  );
  return (
    <div className={s.cloche} ref={racine}>
      <button type="button" ref={declencheur} className={s.clocheBouton} aria-expanded={ouvert} aria-controls="cloche-liste"
        aria-label={lectureEnErreur ? "Notifications indisponibles" : actions.length ? `Notifications : ${actions.length} à faire` : infos.length ? `Notifications : ${infos.length} en cours, rien à faire` : "Notifications : rien à faire"}
        onClick={() => { setOuvert((o) => !o); if (!ouvert && !enCours) void charger(true); }}>
        <Icone nom="cloche" taille={20} />
        {actions.length > 0 && <span className={s.clochePastille} aria-hidden="true">{actions.length}</span>}
      </button>
      {ouvert && (
        <div id="cloche-liste" className={s.clocheListe} role="region" aria-label="Notifications">
          <strong>Notifications</strong>
          {lignes.length > 0 && <p className="legende">La pastille compte les sujets à traiter. Masquer un sujet ne le clôture pas.</p>}
          {lectureEnErreur && <div role="alert">Actualisation impossible. <button type="button" className={s.clocheLien} disabled={enCours} onClick={() => void charger(true)}>Réessayer</button></div>}
          {!lectureEnErreur && lignes.length === 0 && <p className="legende">{masquees > 0 ? "Aucune notification visible." : "Tout est à jour."}</p>}
          {actions.length > 0 && <p className={s.clocheTitre}>À faire ({actions.length})</p>}
          {actions.length > 0 && <ul>{actions.map(ligne)}</ul>}
          {infos.length > 0 && <p className={s.clocheTitre}>En cours ({infos.length})</p>}
          {infos.length > 0 && <ul>{infos.map(ligne)}</ul>}
          {erreur && <p role="alert" className="legende">{FAIRE.cloche.erreur}</p>}
          {(lignes.length > 0 || masquees > 0) && (
            <div className={s.clochePied}>
              {lignes.length > 0 && <button type="button" className={s.clocheLien} disabled={enCours} title={FAIRE.cloche.aide} onClick={() => void masquer("toutes")}>{FAIRE.cloche.toutMasquer}</button>}
              {masquees > 0 && (
                <details>
                  <summary className={s.clocheLien} style={{ cursor: "pointer" }}>Options d’affichage</summary>
                  <p className="legende">Les sujets masqués restent hors de la liste. Tu peux restaurer ceux qui sont encore en cours.</p>
                  <button type="button" className={s.clocheLien} disabled={enCours} onClick={() => void reafficher()}>Réafficher les sujets masqués</button>
                </details>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
