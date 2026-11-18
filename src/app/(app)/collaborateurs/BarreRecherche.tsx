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
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Avatar, BadgeInactif, Badge } from "@/components/ui/base";
import { RECHERCHE } from "@/lib/libelles";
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

/** `etatInitial` ne sert qu'aux tests de l'écran (rendu des suggestions sans navigateur) : en usage normal la barre démarre au repos. */
export default function BarreRecherche({ avecInactifs, etatInitial }: { avecInactifs: boolean; etatInitial?: EtatRecherche }) {
  const id = useId();
  const router = useRouter();
  const champ = useRef<HTMLInputElement>(null);
  const [terme, setTerme] = useState("");
  const [inclure, setInclure] = useState(false);
  const [etat, setEtat] = useState<EtatRecherche>(etatInitial ?? { t: "repos" });
  const [actif, setActif] = useState(-1);
  const sequence = useRef(0);

  // Raccourci « / » : place le curseur dans la barre (hors d'un champ de saisie)
  useEffect(() => {
    const quandTouche = (e: globalThis.KeyboardEvent) => {
      const cible = e.target as HTMLElement | null;
      if (e.key === "/" && cible && !/^(INPUT|TEXTAREA|SELECT)$/.test(cible.tagName) && !cible.isContentEditable) {
        e.preventDefault();
        champ.current?.focus();
      }
    };
    window.addEventListener("keydown", quandTouche);
    return () => window.removeEventListener("keydown", quandTouche);
  }, []);

  const lancer = (texte: string, inactifs: boolean) => {
    const net = texte.trim();
    const n = ++sequence.current;
    setActif(-1);
    if (net === "") return setEtat({ t: "repos" });
    if (net.length > 50) return setEtat({ t: "long" });
    if (net.length < 2 && !/^\d$/.test(net)) return setEtat({ t: "court" });
    setEtat({ t: "attente", lent: false });
    const minuteur = setTimeout(() => {
      if (n === sequence.current) setEtat((e) => (e.t === "attente" ? { t: "attente", lent: true } : e));
    }, 5000);
    actionRechercher(net, inactifs).then(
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
    const m = setTimeout(() => lancer(terme, inclure), DELAI_MS);
    return () => clearTimeout(m);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [terme, inclure]);

  const resultats = etat.t === "ok" ? etat.resultats : [];
  const visibles = resultats.slice(0, AFFICHEES);
  const voirTous = etat.t === "ok" && (etat.resultats.length > AFFICHEES || etat.plus);
  const idListe = `${id}-liste`;

  const memoriserPourListe = () => {
    try {
      sessionStorage.setItem(CLE_RECHERCHE_ACCUEIL, JSON.stringify({ terme: terme.trim(), inactifs: inclure }));
    } catch {
      /* mémoire de l'onglet indisponible : la liste s'ouvre sans filtre */
    }
  };

  const clavier = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setTerme("");
      setEtat({ t: "repos" });
    } else if (e.key === "ArrowDown" && visibles.length) {
      e.preventDefault();
      setActif((a) => Math.min(visibles.length - 1, a + 1));
    } else if (e.key === "ArrowUp" && visibles.length) {
      e.preventDefault();
      setActif((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const cible = visibles[actif >= 0 ? actif : 0];
      if (cible) router.push(`/collaborateurs/${cible.id}`);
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

  return (
    <section className={s.recherche} aria-labelledby={`${id}-titre`}>
      <h2 id={`${id}-titre`} className={s.titreRecherche}>{RECHERCHE.libelle}</h2>
      <div className={s.champRecherche}>
        <input
          ref={champ} type="search" role="combobox" inputMode="search" enterKeyHint="search" autoComplete="off" spellCheck={false}
          maxLength={50} value={terme} onChange={(e) => setTerme(e.target.value)} onKeyDown={clavier}
          placeholder={avecInactifs ? RECHERCHE.aideRh : RECHERCHE.aideManager}
          aria-label={RECHERCHE.libelle} aria-describedby={`${id}-aide`}
          aria-expanded={etat.t === "ok"} aria-controls={idListe} aria-autocomplete="list"
          aria-activedescendant={actif >= 0 ? `${id}-r-${actif}` : undefined}
        />
        <kbd className={s.raccourci} aria-hidden="true">/</kbd>
        {terme && (
          <button type="button" className={s.effacer} aria-label={RECHERCHE.effacer} onClick={() => { setTerme(""); setEtat({ t: "repos" }); champ.current?.focus(); }}>✕</button>
        )}
      </div>
      <p id={`${id}-aide`} className="sr-only">{RECHERCHE.aideLecteur}</p>
      {avecInactifs && (
        <label className={s.caseInactifs}>
          <input type="checkbox" checked={inclure} onChange={(e) => setInclure(e.target.checked)} /> {RECHERCHE.inclureInactifs}
        </label>
      )}

      <div className={s.zoneResultats} aria-live="polite">
        {message && <p className={s.messageRecherche} role="status">{message}</p>}
        {etat.t === "attente" && <p className={s.messageRecherche} role="status">{etat.lent ? RECHERCHE.chargementLong : RECHERCHE.chargement}</p>}
        {etat.t === "erreur" && (
          <div className={s.messageRecherche} role="alert">
            <p>{RECHERCHE.erreur}</p>
            <button type="button" className={s.boutonLien} onClick={() => lancer(terme, inclure)}>{RECHERCHE.reessayer}</button>
          </div>
        )}
        {etat.t === "ok" && resultats.length === 0 && (
          <div className={s.messageRecherche} role="status">
            <p><strong>{RECHERCHE.aucun}</strong></p>
            <p>{RECHERCHE.aucunAide}</p>
          </div>
        )}
        {etat.t === "ok" && resultats.length > 0 && (
          <>
            <ul id={idListe} role="listbox" aria-label={RECHERCHE.libelle} className={s.listeResultats}>
              {visibles.map((r, i) => (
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
              ))}
            </ul>
            {etat.plus && <p className={s.messageRecherche}>{RECHERCHE.precise}</p>}
            {voirTous && (
              <p className={s.messageRecherche}>
                <Link href="/collaborateurs" onClick={memoriserPourListe}>{RECHERCHE.voirTous}</Link>
              </p>
            )}
            <p className="sr-only" role="status">{RECHERCHE.nombre(visibles.length)}</p>
          </>
        )}
      </div>
    </section>
  );
}
