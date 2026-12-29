"use client";
/**
 * Panneau « Remplis les champs » de Jules sur la création d'offre (D-640, remplace le guide champ par champ). Un seul message à l'arrivée, puis :
 * un clic sur un champ (ou une question écrite, comparée à des mots-clés, sans IA) affiche l'explication déjà écrite et le halo sur le champ ;
 * quand l'offre est complète (intitulé + au moins une compétence, puis « J'ai relu » coché), Jules propose « Suivant » puis « Publie ton offre ! ».
 * Lit seulement trois indicateurs vrai/faux du formulaire (lib/assistant/etat-offre.ts), jamais une valeur saisie. Ne donne aucun droit : le halo désigne ce que la page affiche déjà.
 */
import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import { POSES } from "@/components/jules/Jules";
import { abonnerEtatOffre, lireEtatOffre } from "@/lib/assistant/etat-offre";
import { CHAMPS_CREER_OFFRE, MOTS_CHAMP_OFFRE, PAGE_CHAMP_OFFRE } from "@/lib/assistant/guides-formulaires";
import { JULES_AIDE_OFFRE as A, JULES_TIROIR as T } from "@/lib/libelles-jules";
import GuideDeplacable from "./GuideDeplacable";
import s from "./accompagnement.module.css";

const normaliser = (x: string) => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const visible = (el: Element) => (el as HTMLElement).getClientRects().length > 0;
const pageDe = (cible: string): 1 | 2 => PAGE_CHAMP_OFFRE[cible] ?? 1;

/** Champ qui correspond à la question (liste fermée, comparaison de texte), ou null. */
export function champPourQuestion(question: string, page: 1 | 2 | null): string | null {
  const q = normaliser(question);
  if (q.trim().length < 2) return null;
  const candidats = CHAMPS_CREER_OFFRE.filter((c) => !page || pageDe(c.cible) === page);
  for (const c of [...candidats, ...CHAMPS_CREER_OFFRE]) {
    if ([c.nom, ...(MOTS_CHAMP_OFFRE[c.cible] ?? [])].some((m) => q.includes(normaliser(m)))) return c.cible;
  }
  return null;
}

export default function AideOffre({ fermer }: { fermer: () => void }) {
  const etat = useSyncExternalStore(abonnerEtatOffre, lireEtatOffre, () => null);
  const page = etat?.page ?? 1;
  const pret = !!etat && etat.intitule && etat.competences;
  const mode: "publier" | "suivant" | "aide" = pret && page === 2 && etat.relu ? "publier" : pret && page === 1 ? "suivant" : "aide";
  const [choix, setChoix] = useState<string | null>(null);
  const [question, setQuestion] = useState(false); // « J'ai une question » après un message « Suivant » / « Publie »
  const [texte, setTexte] = useState("");
  const [introuvable, setIntrouvable] = useState(false);
  const [rect, setRect] = useState<{ x: number; y: number; w: number; h: number } | null>(null);

  // Le champ choisi n'est plus sur la page affichée, ou l'état a changé : retour à l'accueil
  useEffect(() => { setQuestion(false); setChoix((c) => (c && pageDe(c) !== page ? null : c)); }, [mode, page]);

  const cible = mode === "publier" && !question ? "offre-publier" : mode === "suivant" && !question ? "offre-suivant" : choix;
  useEffect(() => {
    setRect(null);
    if (!cible) return;
    let vu: HTMLElement | null = null;
    const boucle = () => {
      const el = document.getElementById(cible);
      if (!el || !visible(el)) { vu = null; setRect(null); return; }
      if (vu !== el) { vu = el; el.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
      const r = el.getBoundingClientRect();
      setRect((o) => (o && o.x === r.left && o.y === r.top && o.w === r.width && o.h === r.height ? o : { x: r.left, y: r.top, w: r.width, h: r.height }));
    };
    boucle();
    const iv = setInterval(boucle, 250);
    return () => clearInterval(iv);
  }, [cible]);

  useEffect(() => {
    const touche = (ev: KeyboardEvent) => { if (ev.key === "Escape") fermer(); };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [fermer]);

  const champs = CHAMPS_CREER_OFFRE.filter((c) => pageDe(c.cible) === page);
  const detail = choix ? CHAMPS_CREER_OFFRE.find((c) => c.cible === choix) ?? null : null;
  const poser = () => { const c = champPourQuestion(texte, page); setIntrouvable(!c); if (c) { setChoix(c); setTexte(""); if (pageDe(c) !== page) setChoix(null); } };
  const message = mode === "publier" && !question ? A.publier : mode === "suivant" && !question ? A.suivant : null;

  return (
    <>
      {rect && (
        <div className={s.halo} aria-hidden="true" style={{ left: rect.x - 4, top: rect.y - 4, width: rect.w + 8, height: rect.h + 8 }}>
          <span className={s.etiquette}>{T.ici} <span aria-hidden="true">↓</span></span>
        </div>
      )}
      <GuideDeplacable>
        <Image src={POSES.officiel.src} width={18} height={48} alt="" />
        <div className={s.guideCorps}>
          {message ? (
            <>
              <p className={s.fort}>{message}</p>
              <div className={s.guideActions}>
                <button type="button" className={s.quitter} onClick={() => setQuestion(true)}>{A.question}</button>
                <button type="button" className={s.quitter} onClick={fermer}>{A.fermer}</button>
              </div>
            </>
          ) : detail ? (
            <>
              <p className={s.guideEtape}>{detail.nom}{detail.facultatif ? ` · ${A.facultatif}` : ""}</p>
              <p>{detail.explication}</p>
              {detail.idees?.length ? (<><p className={s.guideEtape}>{A.idees}</p><ul>{detail.idees.map((i) => <li key={i}>{i}</li>)}</ul></>) : null}
              <div className={s.guideActions}>
                <button type="button" className={s.quitter} onClick={() => setChoix(null)}>{A.autre}</button>
                <button type="button" className={s.quitter} onClick={fermer}>{A.fermer}</button>
              </div>
            </>
          ) : (
            <>
              <p className={s.fort}>{A.accueil}</p>
              <p className={s.guideEtape}>{A.choisir}</p>
              <div className={s.choix}>
                {champs.map((c) => <button key={c.cible} type="button" className={s.quitter} onClick={() => { setChoix(c.cible); setIntrouvable(false); }}>{c.nom}</button>)}
              </div>
              <form className={s.saisieLigne} onSubmit={(e) => { e.preventDefault(); poser(); }}>
                <input className={s.saisie} value={texte} maxLength={120} placeholder={A.exemple} aria-label={A.saisie} onChange={(e) => { setTexte(e.target.value); setIntrouvable(false); }} />
                <button type="submit" className={s.quitter}>{A.demander}</button>
              </form>
              {introuvable && <p>{A.introuvable}</p>}
              <div className={s.guideActions}><button type="button" className={s.quitter} onClick={fermer}>{A.fermer}</button></div>
            </>
          )}
        </div>
      </GuideDeplacable>
    </>
  );
}
