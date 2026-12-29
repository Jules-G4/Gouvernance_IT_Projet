"use client";
/**
 * Tiroir de Jules (D-100, maquette M-JUL-01 à 35). Bureau : panneau de 400 px à droite, la page reste utilisable ; tablette : 360 px avec voile ;
 * téléphone : plein écran. Tout est affiché comme TEXTE (jamais en HTML interprété). Le texte tapé part à l'action serveur existante, rien d'autre.
 */
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import BulleJules from "@/components/jules/BulleJules";
import { JulesAvatar, POSES } from "@/components/jules/Jules";
import { Banniere, Bouton, LienBouton } from "@/components/ui/base";
import { Icone } from "@/components/ui/Icone";
import { JULES_TIROIR as T } from "@/lib/libelles-jules";
import { useJules, type Echange } from "./ContexteJules";
import DemandeRh from "./DemandeRh";
import ActionsJules from "./ActionsJules";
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

/**
 * Découpe un texte en phrases. D-630 : on ne coupe jamais à l'intérieur d'un guillemet français « … » ni d'une parenthèse
 * (une question entre guillemets, « Comment faire ? », reste d'un seul tenant, avec son point final).
 */
export function phrases(t: string): string[] {
  const out: string[] = [];
  let profondeur = 0;
  let debut = 0;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (c === "«" || c === "(") profondeur += 1;
    else if ((c === "»" || c === ")") && profondeur > 0) profondeur -= 1;
    else if (profondeur === 0 && /[.!?]/.test(c)) {
      let j = i + 1;
      while (j < t.length && /[.!?»)"]/.test(t[j])) j += 1; // ponctuation et guillemet fermant restent avec la phrase
      if (j >= t.length || /\s/.test(t[j])) { out.push(t.slice(debut, j).trim()); debut = j; i = j - 1; }
    }
  }
  if (debut < t.length) out.push(t.slice(debut).trim());
  return out.filter(Boolean);
}
/** Les lignes sont des étapes à suivre dans l'ordre (« suis ces étapes », « les étapes pour… ») : liste numérotée ; sinon liste à puces. */
const sontDesEtapes = (t: string): boolean => /\bétapes?\b/i.test(t);

/**
 * Corps d'une réponse (lot LD, maquettes validées par Elsa le 15/12/2026) : un résumé en gras (première phrase), les phrases suivantes en liste courte,
 * les étapes numérotées. Texte du serveur, affiché comme TEXTE ; aucun HTML. Une réponse d'une seule phrase reste un simple résumé.
 */
function CorpsReponse({ texte, lignes }: { texte: string; lignes: string[] }) {
  const p = phrases(texte);
  const [resume, ...suite] = p.length ? p : [texte];
  const numerotees = sontDesEtapes(texte);
  return (
    <>
      <p className={s.resume}>{resume}</p>
      {/* D-630 : les puces sont réservées aux explications (au moins deux phrases après le résumé) ; une salutation ou une courte relance reste une phrase simple */}
      {suite.length === 1 && <p>{suite[0]}</p>}
      {suite.length > 1 && <ul className={s.points}>{suite.map((x, i) => <li key={i}>{x}</li>)}</ul>}
      {lignes.length > 0 && (numerotees
        ? <ol className={s.etapes}>{lignes.map((l, i) => <li key={i}>{l}</li>)}</ol>
        : <ul className={s.lignes}>{lignes.map((l, i) => <li key={i}>{l}</li>)}</ul>)}
    </>
  );
}

function Reponse({ e, exemples, onExemple, onReessayer, onReposer, onYAller, onEcarter }: { e: Echange; exemples: string[]; onExemple: (q: string) => void; onReessayer: () => void; onReposer: (code: string) => void; onYAller: () => void; onEcarter: () => void }) {
  switch (e.etat) {
    case "restaure": {
      // Relu depuis l'onglet : réponse de donnée jamais conservée ; texte fixe d'une fiche gardé, mais sans lien (il vient d'une nouvelle réponse du serveur)
      const code = e.memoire?.code;
      return (
        <BulleJules taille={24}>
          {e.memoire?.donnees || !e.reponse ? <p>{T.nonConservee}</p> : (
            <>
              <CorpsReponse texte={e.reponse.texte} lignes={e.reponse.lignes} />
            </>
          )}
          {code && <p><button type="button" className={s.lienBouton} onClick={() => onReposer(code)}>{T.reposer}</button></p>}
        </BulleJules>
      );
    }
    case "attente":
      return (
        <BulleJules taille={24} aria-busy="true">
          <p>{T.chargement}</p>
        </BulleJules>
      );
    case "ok":
      return (
        <BulleJules taille={24}>
          {/* Quand des boutons de choix sont proposés, la liste en puces ferait doublon (retour Elsa 19/12) : on garde la phrase et les boutons */}
          {e.reponse && <CorpsReponse texte={e.reponse.texte} lignes={e.reponse.choix?.length ? [] : e.reponse.lignes} />}
          {e.reponse?.actions && <ActionsJules actions={e.reponse.actions} />}
          {/* D-660 : choix cliquables (offre, candidat, sujet) : un clic renvoie la question complète à Jules */}
          {e.reponse?.choix && e.reponse.choix.length > 0 && (
            <ul className={s.choix} aria-label={T.choisir}>
              {e.reponse.choix.map((c) => <li key={c.question}><button type="button" className={s.choixBouton} onClick={() => onExemple(c.question)}>{c.libelle}</button></li>)}
            </ul>
          )}
          {e.reponse?.lien && !e.chemin && <p><LienBouton href={e.reponse.lien.href} variante="secondaire" compact>{e.reponse.lien.libelle}</LienBouton></p>}
          {e.chemin && e.reponse?.relance && <p>{e.reponse.relance}</p>}
          {e.chemin && (
            <div className={s.actions}>
              <Bouton compact onClick={onYAller}>{T.yAller}</Bouton>
              <button type="button" className={s.lienBouton} onClick={onEcarter}>{T.pasMaintenant}</button>
            </div>
          )}
        </BulleJules>
      );
    case "neutre":
      return (
        <BulleJules taille={24}>
          <p>{T.neutre}</p>
          <Exemples exemples={exemples} onChoisir={onExemple} desactive={false} />
        </BulleJules>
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
  const { ouvert, fermer, fil, poser, reposer, accompagner, ecarter, reessayer, limite, config, recentes, toutEffacer, confirmation } = useJules();
  const [texte, setTexte] = useState("");
  const [confirmer, setConfirmer] = useState(false);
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

  const attente = fil.some((x) => x.etat === "attente");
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

  return (
    <>
      <div className={s.voile} onClick={fermer} aria-hidden="true" />
      <aside
        id="tiroir-jules" ref={panneau} className={s.tiroir} role="dialog" aria-modal={modal} aria-label={T.titre} onKeyDown={piege}
      >
        <header className={s.enTete}>
          <JulesAvatar alt="" taille={36} />
          <h2 className={s.titre}>{T.titre}</h2>
          <button type="button" className={s.effacer} onClick={() => setConfirmer((c) => !c)} aria-expanded={confirmer} aria-controls="jules-confirmation">{T.toutEffacer}</button>
          <button type="button" className={s.fermer} onClick={fermer} aria-label={T.fermer} title={T.fermer}><Icone nom="croix" taille={20} /></button>
        </header>
        <p className={s.mention}><strong>{T.mentionIa}</strong> {T.mention} {T.mentionDuree}</p>
        {confirmer && (
          <div id="jules-confirmation" className={s.confirmation} role="group" aria-label={T.toutEffacer}>
            <p>{T.confirmation}</p>
            <div className={s.confirmationBoutons}>
              <Bouton variante="danger" compact onClick={() => { toutEffacer(); setConfirmer(false); }}>{T.effacer}</Bouton>
              <Bouton variante="secondaire" compact onClick={() => setConfirmer(false)}>{T.garder}</Bouton>
            </div>
          </div>
        )}
        {confirmation && <p className={s.toast} role="status">{confirmation}</p>}
        {recentes.length > 0 && (
          <details className={s.recentes}>
            <summary>{T.recentes} ({recentes.length})</summary>
            <ul>
              {recentes.map((r) => (
                <li key={r.code}>
                  <button type="button" className={s.recente} disabled={limite || attente} onClick={() => void reposer(r.code)}>
                    <span>{r.question}</span>
                    <span className={s.recenteAction}>{T.reposer}</span>
                  </button>
                </li>
              ))}
            </ul>
          </details>
        )}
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
                  <div><span className="sr-only">{T.jules} : </span><Reponse e={e} exemples={config.exemples} onExemple={(q) => void poser(q)} onReessayer={reessayer} onReposer={(c) => void reposer(c)} onYAller={() => e.chemin && accompagner(e.chemin)} onEcarter={() => ecarter(e.id)} /></div>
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
          {config.vue !== "rh" && <DemandeRh derniereQuestion={fil.length ? fil[fil.length - 1].question : null} />}
        </footer>
      </aside>
    </>
  );
}
