"use client";
/**
 * Composants communs interactifs (plan de refonte §3.1) :
 * C-02 champ mot de passe · C-03 puces · C-11 toast · C-12 bannière fermable ·
 * C-13 fenêtre de confirmation · C-19 zone de dépôt.
 */
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { COMMUN } from "@/lib/libelles";
import { Icone, type NomIcone } from "./Icone";
import { MessageErreurChamp, cx } from "./base";
import s from "./ui.module.css";

/* ---------- C-02 Champ mot de passe avec « Afficher » ----------
 * D-052 : un seul contrôle. Le bouton « Afficher » est un bouton à bascule (aria-pressed, libellé constant) ;
 * l'icône œil que certains navigateurs ajoutent d'eux-mêmes est masquée par la feuille de style (doublon). */
export function ChampMotDePasse({
  id, libelle, erreur, libelles, ...reste
}: {
  id: string;
  libelle: string;
  erreur?: string | null;
  libelles: { afficher: string; afficherAccessible: string };
  ref?: React.Ref<HTMLInputElement>;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const [visible, setVisible] = useState(false);
  return (
    <div className={s.champ}>
      <label htmlFor={id} className={s.libelle}>{libelle}</label>
      <div className={s.saisieAvecBouton}>
        <input
          id={id}
          type={visible ? "text" : "password"}
          className={s.saisie}
          aria-invalid={erreur ? true : undefined}
          aria-describedby={erreur ? `${id}-erreur` : undefined}
          {...reste}
        />
        <button
          type="button"
          className={cx(s.bouton, s.secondaire, s.compact)}
          aria-label={libelles.afficherAccessible}
          aria-pressed={visible}
          onClick={() => setVisible((v) => !v)}
        >
          {visible && <Icone nom="coche" taille={16} />}
          {libelles.afficher}
        </button>
      </div>
      {erreur && <MessageErreurChamp id={`${id}-erreur`}>{erreur}</MessageErreurChamp>}
    </div>
  );
}

/* ---------- C-03 Puces de filtre (choix unique) ---------- */
export function Puces<T extends string>({
  etiquette, options, valeur, onChange,
}: { etiquette: string; options: { valeur: T; libelle: ReactNode }[]; valeur: T; onChange: (v: T) => void }) {
  return (
    <div className={s.puces} role="group" aria-label={etiquette}>
      {options.map((o) => {
        const actif = o.valeur === valeur;
        return (
          <button key={o.valeur} type="button" className={s.puce} aria-pressed={actif} onClick={() => onChange(o.valeur)}>
            {actif && <Icone nom="coche" taille={16} />}
            {o.libelle}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- C-11 Toast (≥ 6 s, pause au survol ; une erreur ne se ferme pas seule) ---------- */
export function Toast({
  type = "succes", children, onFermer, avatar,
}: { type?: "succes" | "info" | "erreur"; children: ReactNode; onFermer: () => void; avatar?: ReactNode }) {
  const [pause, setPause] = useState(false);
  // D-384 (audit 10/12, C7) : onFermer est souvent une flèche recréée à chaque rendu ; en dépendance, elle relançait le minuteur et le message ne se fermait jamais
  const fermer = useRef(onFermer);
  useEffect(() => { fermer.current = onFermer; });
  useEffect(() => {
    if (type === "erreur" || pause) return;
    const t = setTimeout(() => fermer.current(), 6000);
    return () => clearTimeout(t);
  }, [type, pause]);
  return (
    <div
      className={cx(s.toast, type === "erreur" && s.toastErreur, type === "succes" && s.toastSucces, type === "info" && s.toastInfo)}
      role={type === "erreur" ? "alert" : "status"}
      onMouseEnter={() => setPause(true)}
      onMouseLeave={() => setPause(false)}
      onFocus={() => setPause(true)}
      onBlur={() => setPause(false)}
    >
      {avatar}
      <div className={s.toastTexte}>{children}</div>
      <button type="button" className={`${s.boutonIcone} ${s.boutonFermer}`} onClick={onFermer} aria-label={COMMUN.fermer}>
        <Icone nom="croix" />
      </button>
    </div>
  );
}

/* ---------- C-12 Bannière fermable ---------- */
export function BanniereFermable({
  statut, icone, titre, children, libelleFermer, libelleFermerAccessible, onFermer,
}: {
  statut: "attention" | "erreur" | "info";
  icone?: NomIcone;
  titre?: ReactNode;
  children?: ReactNode;
  libelleFermer: string;
  libelleFermerAccessible: string;
  onFermer?: () => void;
}) {
  const [ouverte, setOuverte] = useState(true);
  if (!ouverte) return null;
  const ic: NomIcone = icone ?? (statut === "erreur" ? "croix" : statut === "attention" ? "question" : "info");
  return (
    <div className={cx(s.banniere, s[statut])} role="status">
      <Icone nom={ic} taille={22} />
      <div className={s.banniereCorps}>
        {titre && <p className={s.banniereTitre}>{titre}</p>}
        {children}
      </div>
      <button
        type="button"
        className={s.banniereFermer}
        aria-label={libelleFermerAccessible}
        onClick={() => {
          setOuverte(false);
          onFermer?.();
        }}
      >
        {libelleFermer} <Icone nom="croix" taille={16} />
      </button>
    </div>
  );
}

/* ---------- C-13 Coque unique modale / panneau latéral : focus piégé, Échap ferme, retour au déclencheur ---------- */
function useCoque(refCoque: React.RefObject<HTMLElement | null>, refFocus: React.RefObject<HTMLElement | null>, onFermer: () => void) {
  // D-116 A : `onFermer` est souvent une fonction recréée à chaque affichage (ex. `() => setRefus(null)`). Placée dans les dépendances de
  // l'effet, elle relançait le focus initial sur « Annuler » à CHAQUE lettre tapée : le champ « commentaire » du refus semblait bloqué.
  // On la garde dans une référence : l'effet (focus initial, piège du focus) ne s'exécute qu'à l'ouverture de la fenêtre.
  const fermer = useRef(onFermer);
  useEffect(() => { fermer.current = onFermer; });
  useEffect(() => {
    const precedent = document.activeElement as HTMLElement | null;
    refFocus.current?.focus(); // focus initial : « Annuler » pour une confirmation, « Fermer » pour un panneau
    const touche = (e: KeyboardEvent) => {
      // Fenêtre ouverte DANS un panneau (ex. consentement du vivier) : seule la fenêtre du dessus réagit (Échap, Tab)
      if (refCoque.current?.querySelector('[role="dialog"]')) return;
      if (e.key === "Escape") {
        e.preventDefault();
        fermer.current();
      }
      if (e.key === "Tab" && refCoque.current) {
        // Piège du focus dans la fenêtre
        const f = refCoque.current.querySelectorAll<HTMLElement>("button:not([disabled]), a[href], input, select, textarea");
        if (f.length === 0) return;
        const premier = f[0];
        const dernier = f[f.length - 1];
        if (e.shiftKey && document.activeElement === premier) {
          e.preventDefault();
          dernier.focus();
        } else if (!e.shiftKey && document.activeElement === dernier) {
          e.preventDefault();
          premier.focus();
        }
      }
    };
    document.addEventListener("keydown", touche);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", touche);
      document.body.style.overflow = overflow;
      precedent?.focus?.();
    };
  }, [refCoque, refFocus]);
}

export function FenetreConfirmation({
  titre, children, libelleConfirmer, libelleAnnuler, onConfirmer, onAnnuler, enCours, danger,
}: {
  titre: string;
  children: ReactNode;
  libelleConfirmer: string;
  libelleAnnuler: string;
  onConfirmer: () => void;
  onAnnuler: () => void;
  enCours?: boolean;
  /** Apparence seulement : bouton de confirmation rouge (Refuser, Supprimer). */
  danger?: boolean;
}) {
  const idTitre = useId();
  const refFenetre = useRef<HTMLDivElement>(null);
  const refAnnuler = useRef<HTMLButtonElement>(null);
  useCoque(refFenetre, refAnnuler, onAnnuler);
  return (
    <div className={s.voile}>
      <div ref={refFenetre} className={s.fenetre} role="dialog" aria-modal="true" aria-labelledby={idTitre}>
        <div className={s.fenetreEntete}>
          <h2 id={idTitre}>{titre}</h2>
          <button type="button" className={`${s.boutonIcone} ${s.boutonFermer}`} onClick={onAnnuler} aria-label={libelleAnnuler}>
            <Icone nom="croix" />
          </button>
        </div>
        <div>{children}</div>
        <div className={s.fenetreActions}>
          <button ref={refAnnuler} type="button" className={cx(s.bouton, s.secondaire)} onClick={onAnnuler}>
            {libelleAnnuler}
          </button>
          <button type="button" className={cx(s.bouton, danger ? s.danger : s.principal, enCours && s.boutonAttente)} onClick={onConfirmer} disabled={enCours} aria-busy={enCours || undefined}>
            {enCours && <span className={s.rouet} aria-hidden="true" />}
            {libelleConfirmer}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Panneau latéral (fiche candidat, entretien) : même coque que la fenêtre de confirmation, à droite, 560 px (760 px si `large`). */
export function PanneauLateral({
  titre, sousTitre, children, libelleFermer, onFermer, large, fermerSurVoile, centre, actionsEntete, etiquette, tresLarge, enteteCentree,
}: { /** En-tête centré (titre et sous-titre au milieu, boutons à droite), qui reste en haut quand on fait défiler. */ enteteCentree?: boolean; /** Fenêtre centrée élargie (fiche et grille côte à côte). */ tresLarge?: boolean; /** Étiquette (badge) affichée à côté du titre. */ etiquette?: ReactNode; /** Boutons affichés à gauche de la croix (action principale toujours visible). */ actionsEntete?: ReactNode; titre: ReactNode; sousTitre?: ReactNode; children: ReactNode; libelleFermer: string; onFermer: () => void; large?: boolean; fermerSurVoile?: boolean; /** D-183 : grande fenêtre centrée au lieu du panneau latéral (fiches de travail : candidat, grille). */ centre?: boolean }) {
  const idTitre = useId();
  const refPanneau = useRef<HTMLDivElement>(null);
  const refFermer = useRef<HTMLButtonElement>(null);
  useCoque(refPanneau, refFermer, onFermer);
  return (
    <div className={cx(s.voile, !centre && s.voilePanneau)} onClick={fermerSurVoile ? (e) => { if (e.target === e.currentTarget) onFermer(); } : undefined}>
      <div ref={refPanneau} className={cx(s.fenetre, centre ? s.fenetreCentre : s.fenetrePanneau, centre && tresLarge && s.fenetreCentreLarge, !centre && large && s.fenetrePanneauLarge)} role="dialog" aria-modal="true" aria-labelledby={idTitre}>
        <div className={cx(s.fenetreEntete, enteteCentree && s.fenetreEnteteCentree)}>
          <div className={s.fenetreTitres}>
            {etiquette ? <div className={s.fenetreTitreLigne}><h2 id={idTitre}>{titre}</h2>{etiquette}</div> : <h2 id={idTitre}>{titre}</h2>}
            {sousTitre}
          </div>
          <div className={s.fenetreActionsEntete}>
            {actionsEntete}
            <button ref={refFermer} type="button" className={`${s.boutonIcone} ${s.boutonFermer}`} onClick={onFermer} aria-label={libelleFermer}>
              <Icone nom="croix" />
            </button>
          </div>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
}

/* ---------- C-04 bis Onglets d'un panneau (changent le contenu sans changer de page) : mêmes onglets soulignés ---------- */
export function OngletsEtat<T extends string>({
  etiquette, onglets, actif, onChoisir, prefixe = "",
}: { etiquette: string; onglets: { id: T; libelle: string }[]; actif: T; onChoisir: (id: T) => void; prefixe?: string }) {
  return (
    <div className={s.onglets} role="tablist" aria-label={etiquette}>
      {onglets.map((o) => (
        <button
          key={o.id} type="button" role="tab" id={`${prefixe}onglet-${o.id}`} aria-selected={actif === o.id}
          aria-controls={`${prefixe}panneau-${o.id}`} className={s.onglet} onClick={() => onChoisir(o.id)}
        >
          {o.libelle}
        </button>
      ))}
    </div>
  );
}

/* ---------- C-19 Zone de dépôt de fichier ---------- */
export function ZoneDepot({
  libelleZone, libelleOu, libelleBouton, contraintes, accept, onFichier, idAide,
}: {
  libelleZone: string;
  libelleOu: string;
  libelleBouton: string;
  contraintes: string;
  accept: string;
  onFichier: (f: File) => void;
  idAide?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [survol, setSurvol] = useState(false);
  return (
    <div
      className={cx(s.zoneDepot, survol && s.zoneDepotSurvol)}
      onDragOver={(e) => {
        e.preventDefault();
        setSurvol(true);
      }}
      onDragLeave={() => setSurvol(false)}
      onDrop={(e) => {
        e.preventDefault();
        setSurvol(false);
        const f = e.dataTransfer.files?.[0];
        if (f) onFichier(f);
      }}
    >
      <span className={s.iconeDepot}><Icone nom="envoi" taille={32} /></span>
      <p className={s.texteGlisser}>
        {libelleZone}
        <br />
        <span className="texte-2">{libelleOu}</span>
      </p>
      <button type="button" className={cx(s.bouton, s.principal, s.pleineLargeurMobile)} onClick={() => ref.current?.click()} aria-describedby={idAide}>
        {libelleBouton}
      </button>
      <p className="legende">{contraintes}</p>
      <input
        ref={ref}
        type="file"
        accept={accept}
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFichier(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}
