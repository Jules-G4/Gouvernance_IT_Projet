"use client";
/**
 * R-11 / R-12 : barre « Chercher un collaborateur » de l'accueil (RH_ADMIN et MANAGER seulement : la page
 * ne l'affiche pas pour un COLLABORATEUR ni en vue collaborateur).
 * - La requête part 300 ms après la dernière frappe ; 2 caractères minimum (un chiffre seul accepté), 50 au plus.
 * - Le serveur calcule le périmètre : cet écran ne reçoit que les résultats demandés (jamais l'annuaire).
 * - 8 suggestions affichées (le serveur en envoie 10 au plus) ; « Voir tous les résultats » seulement s'il y en a plus de 8.
 * - Le texte tapé n'est ni dans l'adresse ni conservé ; pour la liste il transite par la mémoire de l'onglet
 *   (sessionStorage), effacée dès son utilisation (QF-06).
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Avatar, BadgeInactif, Badge, Banniere, Bouton } from "@/components/ui/base";
import ui from "@/components/ui/ui.module.css";
import BulleJules from "@/components/jules/BulleJules";
import { RECHERCHE } from "@/lib/libelles";
import { correspondRecherche } from "@/lib/recherche";
import { cibleDepuisEvenement, consommerFocusRecherche, estRaccourciRecherche, RACCOURCI_ARIA_PAGES, RACCOURCIS_ARIA } from "@/lib/raccourci-recherche";
import type { PageRecherche } from "@/lib/pages-recherche";
import type { ResultatRecherche } from "@/lib/collaborateurs/acces";
import { actionRechercher } from "./actions";
import { CLE_RECHERCHE_ACCUEIL } from "./constantes";
import s from "./collaborateurs.module.css";

export type EtatRecherche =
  | { t: "repos" }
  | { t: "court" }
  | { t: "long" }
  | { t: "attente"; lent: boolean }
  | { t: "ok"; resultats: ResultatRecherche[]; plus: boolean }
  | { t: "limite" | "erreur" | "session" | "vue" | "refus" };

const AFFICHEES = 8;
const DELAI_MS = 300;
const PAGES_AFFICHEES = 4;

/** `etatInitial` ne sert qu'aux tests de l'écran (rendu des suggestions sans navigateur) : en usage normal la barre démarre au repos. */
export default function BarreRecherche({
  avecInactifs, etatInitial, pages, personnes = true, lienQuestion = true,
}: {
  avecInactifs: boolean;
  etatInitial?: EtatRecherche;
  /** D-083 point 3 : pages de la vue (liste calculée par le serveur), proposées dans les mêmes suggestions que les personnes. */
  pages?: PageRecherche[];
  /** Faux pour un COLLABORATEUR : seules les pages sont proposées, aucune recherche de personne n'est envoyée au serveur. */
  personnes?: boolean;
  /** Faux sur l'accueil copilote (D-094) : le champ de question de Jules est dans le bloc « Comment puis-je t'aider ? ». */
  lienQuestion?: boolean;
}) {
  const id = useId();
  const router = useRouter();
  const champ = useRef<HTMLInputElement>(null);
  const [terme, setTerme] = useState("");
  const [etat, setEtat] = useState<EtatRecherche>(etatInitial ?? { t: "repos" });
  const [actif, setActif] = useState(-1);
  const sequence = useRef(0);

  // Raccourcis « / » et Ctrl+K (Cmd+K) : curseur dans la barre, sauf dans un champ de saisie (Palier 1, Q3).
  // Ctrl+K n'est proposé qu'avec la recherche de personnes ; le collaborateur garde « / » pour la recherche de pages.
  useEffect(() => {
    const quandTouche = (e: globalThis.KeyboardEvent) => {
      if (!estRaccourciRecherche(e, cibleDepuisEvenement(e.target), personnes)) return;
      e.preventDefault();
      champ.current?.focus();
    };
    window.addEventListener("keydown", quandTouche);
    return () => window.removeEventListener("keydown", quandTouche);
  }, [personnes]);

  // Arrivée depuis un autre écran par le raccourci : curseur dans la barre dès l'affichage de l'accueil
  useEffect(() => {
    if (personnes && consommerFocusRecherche()) champ.current?.focus();
  }, [personnes]);

  const lancer = (texte: string) => {
    const net = texte.trim();
    const n = ++sequence.current;
    if (!personnes) return;
    setActif(-1);
    if (net === "") return setEtat({ t: "repos" });
    if (net.length > 50) return setEtat({ t: "long" });
    if (net.length < 2 && !/^\d$/.test(net)) return setEtat({ t: "court" });
    setEtat({ t: "attente", lent: false });
    const minuteur = setTimeout(() => {
      if (n === sequence.current) setEtat((e) => (e.t === "attente" ? { t: "attente", lent: true } : e));
    }, 5000);
    actionRechercher(net).then(
      (r) => {
        clearTimeout(minuteur);
        if (n !== sequence.current) return; // une saisie plus récente a pris le relais
        if (r.statut === "ok") setEtat({ t: "ok", resultats: r.resultats, plus: r.plusDeResultats });
        else if (r.statut === "terme_court") setEtat({ t: "court" });
        else if (r.statut === "terme_long") setEtat({ t: "long" });
        else if (r.statut === "limite") setEtat({ t: "limite" });
        else if (r.statut === "session") setEtat({ t: "session" });
        else if (r.statut === "vue_changee") setEtat({ t: "vue" });
        else if (r.statut === "refuse") setEtat({ t: "refus" });
        else setEtat({ t: "erreur" });
      },
      () => {
        clearTimeout(minuteur);
        if (n === sequence.current) setEtat({ t: "erreur" });
      },
    );
  };

  // 300 ms après la dernière frappe
  useEffect(() => {
    const m = setTimeout(() => lancer(terme), DELAI_MS);
    return () => clearTimeout(m);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [terme]);

  const resultats = etat.t === "ok" ? etat.resultats : [];
  const visibles = resultats.slice(0, AFFICHEES);
  const pagesTrouvees = useMemo(
    () => (pages && terme.trim().length >= 2 ? pages.filter((p) => correspondRecherche([p.libelle, p.motsCles], terme)).slice(0, PAGES_AFFICHEES) : []),
    [pages, terme],
  );
  const nbPages = pagesTrouvees.length;
  const total = nbPages + visibles.length;
  const voirTous = etat.t === "ok" && (etat.resultats.length > AFFICHEES || etat.plus);
  const idListe = `${id}-liste`;

  const memoriserPourListe = () => {
    try {
      sessionStorage.setItem(CLE_RECHERCHE_ACCUEIL, JSON.stringify({ terme: terme.trim(), inactifs: avecInactifs }));
    } catch {
      /* mémoire de l'onglet indisponible : la liste s'ouvre sans filtre */
    }
  };

  const clavier = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setTerme("");
      setEtat({ t: "repos" });
    } else if (e.key === "ArrowDown" && total) {
      e.preventDefault();
      setActif((a) => Math.min(total - 1, a + 1));
    } else if (e.key === "ArrowUp" && total) {
      e.preventDefault();
      setActif((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const i = actif >= 0 ? actif : 0;
      if (i < nbPages) router.push(pagesTrouvees[i].href);
      else if (visibles[i - nbPages]) router.push(`/collaborateurs/${visibles[i - nbPages].id}`);
    }
  };

  const message = (() => {
    switch (etat.t) {
      case "court": return RECHERCHE.tropCourt;
      case "long": return RECHERCHE.tropLong;
      case "limite": return RECHERCHE.limite;
      case "session": return RECHERCHE.session;
      case "vue": return RECHERCHE.vueChangee;
      case "refus": return RECHERCHE.accesRefuse;
      default: return null;
    }
  })();

  const indice = pages ? (personnes ? RECHERCHE.aideGlobale : RECHERCHE.aidePages) : avecInactifs ? RECHERCHE.aideRh : RECHERCHE.aideManager;
  const libelleChamp = pages ? RECHERCHE.libelleGlobal : RECHERCHE.libelle;

  return (
    <section className={s.recherche} aria-labelledby={`${id}-titre`}>
      <h2 id={`${id}-titre`} className={s.titreRecherche}>{pages ? RECHERCHE.libelleGlobal : RECHERCHE.libelle}</h2>
      {/* Jules parle : l'invite est dite dans sa bulle ; le champ en dessous est la zone de saisie de la personne, avec son libellé visible */}
      <BulleJules>
        <p>{RECHERCHE.inviteJules} {indice}</p>
      </BulleJules>
      <label htmlFor={`${id}-champ`} className={s.etiquetteSaisie}>{libelleChamp}</label>
      <div className={s.champRecherche}>
        <input
          id={`${id}-champ`} className={ui.saisie}
          ref={champ} type="search" role="combobox" inputMode="search" enterKeyHint="search" autoComplete="off" spellCheck={false}
          maxLength={50} value={terme} onChange={(e) => setTerme(e.target.value)} onKeyDown={clavier}
          placeholder={indice}
          aria-label={libelleChamp} aria-describedby={`${id}-aide`}
          aria-expanded={etat.t === "ok" || nbPages > 0} aria-controls={idListe} aria-autocomplete="list"
          aria-activedescendant={actif >= 0 ? `${id}-r-${actif}` : undefined}
          aria-keyshortcuts={personnes ? RACCOURCIS_ARIA : RACCOURCI_ARIA_PAGES}
        />
        <kbd className={s.raccourci} aria-hidden="true" title={personnes ? RECHERCHE.raccourciInfobulle : RECHERCHE.raccourciInfobullePages}>/</kbd>
        {terme && (
          <button type="button" className={s.effacer} aria-label={RECHERCHE.effacer} onClick={() => { setTerme(""); setEtat({ t: "repos" }); champ.current?.focus(); }}>✕</button>
        )}
      </div>
      <p id={`${id}-aide`} className="sr-only">{personnes ? RECHERCHE.aideLecteur : RECHERCHE.aideLecteurPages}</p>

      {pages && lienQuestion && <p><Link href="/assistant" className="lien-autonome">Pose ta question à Jules</Link></p>}

      <div className={s.zoneResultats} aria-live="polite">
        {message && <p className={s.messageRecherche} role="status">{message}</p>}
        {etat.t === "attente" && <BulleJules role="status"><p>{etat.lent ? RECHERCHE.chargementLong : RECHERCHE.chargement}</p></BulleJules>}
        {etat.t === "erreur" && (
          <Banniere statut="erreur" action={<Bouton variante="discret" compact onClick={() => lancer(terme)}>{RECHERCHE.reessayer}</Bouton>}>
            <p>{RECHERCHE.erreur}</p>
          </Banniere>
        )}
        {etat.t === "ok" && resultats.length === 0 && nbPages === 0 && (
          <div className={s.messageRecherche} role="status">
            <p><strong>{RECHERCHE.aucun}</strong></p>
            <p>{RECHERCHE.aucunAide}</p>
          </div>
        )}
        {!personnes && terme.trim().length >= 2 && nbPages === 0 && (
          <div className={s.messageRecherche} role="status"><p><strong>{RECHERCHE.aucun}</strong></p></div>
        )}
        {(nbPages > 0 || (etat.t === "ok" && resultats.length > 0)) && (
          <>
            <ul id={idListe} role="listbox" aria-label={RECHERCHE.libelle} className={s.listeResultats}>
              {pagesTrouvees.map((pg, i) => (
                <li key={pg.href} id={`${id}-r-${i}`} role="option" aria-selected={i === actif} className={i === actif ? s.resultatActif : s.resultat}>
                  <Link href={pg.href} className={s.lienResultat}>
                    <span className={s.texteResultat}>
                      <span className={s.nomResultat}>{pg.libelle}</span>
                      <span className={s.detailResultat}>{RECHERCHE.page}</span>
                    </span>
                  </Link>
                </li>
              ))}
              {visibles.map((r, k) => { const i = k + nbPages; return (
                <li key={r.id} id={`${id}-r-${i}`} role="option" aria-selected={i === actif} className={i === actif ? s.resultatActif : s.resultat}>
                  <Link href={`/collaborateurs/${r.id}`} className={s.lienResultat}>
                    <Avatar prenom={r.prenom} nom={r.nom} taille={40} />
                    <span className={s.texteResultat}>
                      <span className={s.nomResultat}>
                        {r.nom} {r.prenom} {r.toi && <Badge statut="poudre" icone={null}>{RECHERCHE.toi}</Badge>} {r.inactif && <BadgeInactif libelle={RECHERCHE.inactif} />}
                      </span>
                      <span className={s.detailResultat}>{r.poste} · {r.service}</span>
                    </span>
                    <span className={s.idResultat}>{r.id}</span>
                  </Link>
                </li>
              ); })}
            </ul>
            {etat.t === "ok" && etat.plus && <p className={s.messageRecherche}>{RECHERCHE.precise}</p>}
            {etat.t === "ok" && voirTous && (
              <p className={s.messageRecherche}>
                <Link href="/collaborateurs" onClick={memoriserPourListe}>{RECHERCHE.voirTous}</Link>
              </p>
            )}
            <p className="sr-only" role="status">{RECHERCHE.nombre(total)}</p>
          </>
        )}
      </div>
    </section>
  );
}
