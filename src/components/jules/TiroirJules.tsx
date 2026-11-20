"use client";
/**
 * Tiroir de Jules (D-100, maquette M-JUL-01 à 35). Bureau : panneau de 400 px à droite, la page reste utilisable ; tablette : 360 px avec voile ;
 * téléphone : plein écran. Tout est affiché comme TEXTE (jamais en HTML interprété). Le texte tapé part à l'action serveur existante, rien d'autre.
 */
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { JulesAvatar, POSES } from "@/components/jules/Jules";
import { Banniere, Bouton } from "@/components/ui/base";
import { Icone } from "@/components/ui/Icone";
import { JULES_TIROIR as T } from "@/lib/libelles-jules";
import { useJules, type Echange } from "./ContexteJules";
import s from "./tiroir.module.css";

const FOCALISABLES = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function Exemples({ exemples, onChoisir, desactive }: { exemples: string[]; onChoisir: (q: string) => void; desactive: boolean }) {
  if (exemples.length === 0) return null;
  return (
    <div className={s.exemples}>
      <p className={s.exemplesTitre}>{T.exemples}</p>
      <ul>
        {exemples.map((q) => (
          <li key={q}><button type="button" className={s.exemple} disabled={desactive} onClick={() => onChoisir(q)}>{q}</button></li>
        ))}
      </ul>
    </div>
  );
}

function Reponse({ e, exemples, onExemple, onReessayer }: { e: Echange; exemples: string[]; onExemple: (q: string) => void; onReessayer: () => void }) {
  switch (e.etat) {
    case "attente":
      return (
        <div className={s.jules} aria-busy="true">
          <Image src={POSES.reflechit.src} width={22} height={48} alt="" />
          <p>{T.chargement}</p>
        </div>
      );
    case "ok":
      return (
        <div className={s.jules}>
          <p>{e.reponse?.texte}</p>
          {e.reponse && e.reponse.lignes.length > 0 && <ul className={s.lignes}>{e.reponse.lignes.map((l, i) => <li key={i}>{l}</li>)}</ul>}
          {e.reponse?.lien && <p><Link href={e.reponse.lien.href} className="lien-autonome">{e.reponse.lien.libelle}</Link></p>}
        </div>
      );
    case "neutre":
      return (
        <div className={s.jules}>
          <p>{T.neutre}</p>
          <Exemples exemples={exemples} onChoisir={onExemple} desactive={false} />
        </div>
      );
    case "limite":
      return <Banniere statut="attention"><p>{T.limite}</p></Banniere>;
    case "session":
      return <Banniere statut="attention"><p>{T.session} <Link href="/connexion">{T.reconnecter}</Link></p></Banniere>;
    case "erreur":
      return (
        <Banniere statut="erreur" action={<Bouton variante="secondaire" compact onClick={onReessayer}>{T.reessayer}</Bouton>}>
          <p>{T.erreur}</p>
        </Banniere>
      );
  }
}

export default function TiroirJules() {
  const { ouvert, fermer, fil, poser, reessayer, limite, config } = useJules();
  const [texte, setTexte] = useState("");
  const [modal, setModal] = useState(false);
  const champ = useRef<HTMLInputElement>(null);
  const panneau = useRef<HTMLElement>(null);
  const finFil = useRef<HTMLDivElement>(null);

  // En dessous de 1024 px le tiroir recouvre la page : fenêtre modale, focus piégé
  useEffect(() => {
    const m = window.matchMedia("(max-width: 1023px)");
    const maj = () => setModal(m.matches);
    maj();
    m.addEventListener("change", maj);
    return () => m.removeEventListener("change", maj);
  }, []);

  // À l'ouverture, le focus va au champ de saisie
  useEffect(() => { if (ouvert) champ.current?.focus(); }, [ouvert]);
  // Le fil défile jusqu'au dernier message
  useEffect(() => { finFil.current?.scrollIntoView?.({ block: "end" }); }, [fil]);

  if (!ouvert) return null;

  const piege = (e: KeyboardEvent<HTMLElement>) => {
    if (!modal || e.key !== "Tab" || !panneau.current) return;
    const liste = [...panneau.current.querySelectorAll<HTMLElement>(FOCALISABLES)].filter((x) => x.getClientRects().length > 0);
    if (liste.length === 0) return;
    const premier = liste[0];
    const dernier = liste[liste.length - 1];
    if (e.shiftKey && document.activeElement === premier) { e.preventDefault(); dernier.focus(); }
    else if (!e.shiftKey && document.activeElement === dernier) { e.preventDefault(); premier.focus(); }
  };
  const envoyer = (e: FormEvent) => {
    e.preventDefault();
    if (limite || !texte.trim()) return;
    const q = texte;
    setTexte("");
    void poser(q);
  };
  const attente = fil.some((x) => x.etat === "attente");

  return (
    <>
      <div className={s.voile} onClick={fermer} aria-hidden="true" />
      <aside
        id="tiroir-jules" ref={panneau} className={s.tiroir} role="dialog" aria-modal={modal} aria-label={T.titre} onKeyDown={piege}
      >
        <header className={s.enTete}>
          <JulesAvatar alt="" taille={36} />
          <h2 className={s.titre}>{T.titre}</h2>
          <button type="button" className={s.fermer} onClick={fermer} aria-label={T.fermer} title={T.fermer}><Icone nom="croix" taille={20} /></button>
        </header>
        <div className={s.corps}>
          <div role="region" aria-label={T.regionFil} className={s.fil} aria-live="polite" aria-busy={attente}>
            {fil.length === 0 ? (
              <div className={s.vide}>
                <Image src={POSES.coucou.src} width={57} height={96} alt="" />
                <p>{T.vide}</p>
              </div>
            ) : (
              fil.map((e) => (
                <div key={e.id} className={s.echange}>
                  <div className={s.toi}><span className="sr-only">{T.toi} : </span><p>{e.question}</p></div>
                  <div><span className="sr-only">{T.jules} : </span><Reponse e={e} exemples={config.exemples} onExemple={(q) => void poser(q)} onReessayer={reessayer} /></div>
                </div>
              ))
            )}
            <div ref={finFil} />
          </div>
        </div>
        <footer className={s.pied}>
          {fil.length === 0 && <Exemples exemples={config.exemples} onChoisir={(q) => void poser(q)} desactive={limite || attente} />}
          <form onSubmit={envoyer} className={s.formulaire}>
            <label htmlFor="champ-jules" className={s.libelle}>{T.libelleChamp}</label>
            <div className={s.saisie}>
              <input
                id="champ-jules" ref={champ} type="text" maxLength={200} value={texte} autoComplete="off" className={s.champ}
                onChange={(e) => setTexte(e.target.value)} disabled={limite}
              />
              <Bouton type="submit" disabled={limite || attente || !texte.trim()}>{T.demander}</Bouton>
            </div>
          </form>
        </footer>
      </aside>
    </>
  );
}
