/**
 * Composants communs sans état (plan de refonte §3.1) : utilisables côté serveur.
 * C-01 Bouton · C-02 Champ · C-05 Carte · C-06 Badge · C-07 Avatar · C-09 Bulle ·
 * C-12 Bannière (non fermable) · C-16 Tableau · C-04 Onglets · C-18 Étapes · pied de page.
 */
import Link from "next/link";
import { Children, isValidElement, type ReactElement, type ReactNode } from "react";
import { trierOptions } from "@/lib/tri-alphabetique";
import { MARQUE, NIVEAUX } from "@/lib/libelles";
import { Icone, type NomIcone } from "./Icone";
import s from "./ui.module.css";
import RouetLien from "./RouetLien";
import RetourIntelligent from "./RetourIntelligent";
import { classeBouton, cx, type PropsCommunesBouton } from "./bouton-classes";


/* ---------- C-01 Bouton ---------- */
// D-207 : « Bouton » est un composant client (roue d'attente pendant le chargement) ; les types et classes communes sont dans bouton-classes.ts
export { Bouton } from "./Bouton";
export type { VarianteBouton } from "./bouton-classes";

export function LienBouton({
  href, variante, compact, pleineLargeur, pleineLargeurMobile, icone, children, className, ...reste
}: PropsCommunesBouton & { href: string } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "children" | "href">) {
  // D-365 : un lien de téléchargement (export .ics, PDF…) n'est pas une page : lien simple, jamais préchargé comme une navigation
  if (reste.download !== undefined && reste.download !== false) {
    return (
      <a href={href} {...reste} className={cx(classeBouton({ variante, compact, pleineLargeur, pleineLargeurMobile, children }), className)}>
        {icone && <Icone nom={icone} />}
        {children}
      </a>
    );
  }
  return (
    <Link href={href} {...reste} className={cx(classeBouton({ variante, compact, pleineLargeur, pleineLargeurMobile, children }), className)}>
      {icone && <Icone nom={icone} />}
      {children}
      <RouetLien />
    </Link>
  );
}

/** D-228 : bouton « Retour » unique de l'application (secondaire, flèche, aligné à gauche en haut de la page, au-dessus du titre). */
export function LienRetour({ href, children }: { href: string; children: ReactNode }) {
  // D-298 : revient à l'écran précédent de l'application (filtres, onglet, défilement), sinon suit le lien parent
  return <RetourIntelligent href={href} className={cx(classeBouton({ variante: "secondaire", children }), s.entetePageRetour)} avant={<Icone nom="retour" />}>{children}</RetourIntelligent>;
}

/** D-348 : fil d'Ariane des écrans profonds (3 niveaux et plus) ; le dernier élément est la page courante. */
export function FilAriane({ chemin }: { chemin: { href?: string; libelle: string }[] }) {
  return (
    <nav aria-label="Fil d'Ariane" className={s.filAriane}>
      <ol>
        {chemin.map((c, i) => (
          <li key={`${i}-${c.libelle}`}>{c.href && i < chemin.length - 1 ? <Link href={c.href}>{c.libelle}</Link> : <span aria-current={i === chemin.length - 1 ? "page" : undefined}>{c.libelle}</span>}</li>
        ))}
      </ol>
    </nav>
  );
}

/** Bouton carré de 44 px avec une icône seule : le nom accessible (aria-label) est obligatoire. */
export function BoutonIcone({
  icone, libelle, discret, ...reste
}: { icone: NomIcone; libelle: string; discret?: boolean } & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children" | "aria-label">) {
  return (
    <button type="button" {...reste} aria-label={libelle} className={cx(s.boutonIcone, discret && s.boutonIconeDiscret, reste.className)}>
      <Icone nom={icone} />
    </button>
  );
}

/* ---------- C-02 Champ, liste, zone de texte, case, radio (mêmes libellés, bordures, erreurs partout) ---------- */
interface PropsEnveloppe { id: string; libelle: string; erreur?: string | null; aide?: string; obligatoire?: boolean; largeur?: "auto" | "plein"; /** Libellé réservé aux lecteurs d'écran (champ dans une ligne de saisie dont le sens est donné par le contexte). */ libelleMasque?: boolean }
const decritPar = (id: string, erreur?: string | null, aide?: string) =>
  [erreur ? `${id}-erreur` : null, aide ? `${id}-aide` : null].filter(Boolean).join(" ") || undefined;

function EnveloppeChamp({ id, libelle, erreur, aide, obligatoire, largeur, libelleMasque, children }: PropsEnveloppe & { children: ReactNode }) {
  return (
    <div className={cx(s.champ, largeur === "auto" && s.champAuto, largeur === "plein" && s.champPlein)}>
      <label htmlFor={id} className={cx(s.libelle, libelleMasque && "sr-only")}>
        {libelle}
        {obligatoire && (
          <>
            {" "}<span className={s.obligatoire} aria-hidden="true">*</span>
            <span className="sr-only"> (obligatoire)</span>
          </>
        )}
      </label>
      {children}
      {aide && <p id={`${id}-aide`} className={s.aide}>{aide}</p>}
      {erreur && <MessageErreurChamp id={`${id}-erreur`}>{erreur}</MessageErreurChamp>}
    </div>
  );
}

export function Champ({
  id, libelle, erreur, aide, obligatoire, largeur, libelleMasque, ...reste
}: PropsEnveloppe & { ref?: React.Ref<HTMLInputElement> } & React.InputHTMLAttributes<HTMLInputElement>) {
  // Champ date natif : le format suit le navigateur, l'aide ne promet pas un format précis (D-400) : le navigateur affiche mm/jj/aaaa ou jj/mm/aaaa selon sa langue.
  if (reste.type === "date" && aide === undefined) aide = "Saisis jour, mois et année, ou choisis dans le calendrier."; // aide={null} : aucune aide (ex. solde à une date)
  return (
    <EnveloppeChamp {...{ id, libelle, erreur, aide, obligatoire, largeur, libelleMasque }}>
      <input id={id} className={s.saisie} aria-invalid={erreur ? true : undefined} aria-describedby={decritPar(id, erreur, aide)} required={obligatoire} {...reste} />
    </EnveloppeChamp>
  );
}

/** Choix de fichier : bouton secondaire du design system (le champ natif, en anglais, est masqué mais reste au clavier). */
export function ChampFichier({ id, libelle, ...reste }: { id: string; libelle: ReactNode } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "id">) {
  return (
    <label htmlFor={id} className={cx(s.bouton, s.secondaire, s.boutonFichier)} aria-disabled={reste.disabled ? true : undefined}>
      <input id={id} type="file" className="sr-only" {...reste} />
      <span>{libelle}</span>
    </label>
  );
}

const texteDe = (n: ReactNode): string => Children.toArray(n).map((x) => (typeof x === "string" || typeof x === "number" ? String(x) : isValidElement(x) ? texteDe((x.props as { children?: ReactNode }).children) : "")).join("");
/** Range les `<option>` par ordre alphabétique ; toute autre structure (groupes…) est laissée telle quelle. */
function optionsTriees(children: ReactNode): ReactNode {
  const liste = Children.toArray(children);
  const options = liste.filter((x): x is ReactElement<{ value?: string | number; children?: ReactNode }> => isValidElement(x) && x.type === "option");
  if (options.length !== liste.length || options.length < 2) return children;
  const vues = options.map((o) => { const libelle = texteDe(o.props.children); return { o, cle: String(o.key), libelle, valeur: o.props.value === undefined ? libelle : String(o.props.value) }; });
  return trierOptions(vues).map((v) => v.o);
}

/** Liste déroulante : même libellé, même bordure et même message d'erreur qu'un champ. Options en ordre alphabétique (D-481), sauf `ordreFixe` (ordre logique : étapes, statuts, notes). */
export function Selecteur({
  id, libelle, erreur, aide, obligatoire, largeur, libelleMasque, children, ordreFixe, ...reste
}: PropsEnveloppe & { children: ReactNode; ordreFixe?: boolean; ref?: React.Ref<HTMLSelectElement> } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <EnveloppeChamp {...{ id, libelle, erreur, aide, obligatoire, largeur, libelleMasque }}>
      <select id={id} className={s.saisie} aria-invalid={erreur ? true : undefined} aria-describedby={decritPar(id, erreur, aide)} required={obligatoire} {...reste}>
        {ordreFixe ? children : optionsTriees(children)}
      </select>
    </EnveloppeChamp>
  );
}

/** Zone de texte multiligne (120 px minimum). */
export function ZoneTexte({
  id, libelle, erreur, aide, obligatoire, largeur, libelleMasque, ...reste
}: PropsEnveloppe & { ref?: React.Ref<HTMLTextAreaElement> } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <EnveloppeChamp {...{ id, libelle, erreur, aide, obligatoire, largeur, libelleMasque }}>
      <textarea id={id} className={s.saisie} aria-invalid={erreur ? true : undefined} aria-describedby={decritPar(id, erreur, aide)} required={obligatoire} {...reste} />
    </EnveloppeChamp>
  );
}

/** Case à cocher ou bouton radio : boîte de 22 px, zone cliquable de 44 px, libellé cliquable. */
export function Choix({
  type = "checkbox", children, ...reste
}: { type?: "checkbox" | "radio"; children: ReactNode; ref?: React.Ref<HTMLInputElement> } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "children">) {
  return (
    <label className={s.choixLigne}>
      <input type={type} {...reste} />
      <span>{children}</span>
    </label>
  );
}

/** Groupe de cases ou de radios sous une légende (fieldset). */
export function GroupeChoix({ legende, children, erreur, id }: { legende: ReactNode; children: ReactNode; erreur?: string | null; id?: string }) {
  return (
    <fieldset className={s.groupeChoix}>
      <legend className={s.libelle}>{legende}</legend>
      {children}
      {erreur && id && <MessageErreurChamp id={`${id}-erreur`}>{erreur}</MessageErreurChamp>}
    </fieldset>
  );
}

export function MessageErreurChamp({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className={s.erreurChamp}>
      <Icone nom="croix" taille={18} />
      <span>{children}</span>
    </p>
  );
}

/* ---------- C-05 Carte ---------- */
export function Carte({
  variante = "normale", grande, accent, children, as: Balise = "section", ...reste
}: { variante?: "normale" | "brune" | "poudre" | "doux"; grande?: boolean; /** Filet indigo de 4 px à gauche : « À faire maintenant » seulement. */ accent?: boolean; children: ReactNode; as?: "section" | "div" | "article" } & React.HTMLAttributes<HTMLElement>) {
  return (
    <Balise {...reste} className={cx(s.carte, variante === "brune" && s.brune, variante === "brune" && "fond-sombre", variante === "poudre" && s.poudre, variante === "doux" && s.doux, grande && s.grande, accent && s.carteAccent, reste.className)}>
      {children}
    </Balise>
  );
}

/** En-tête de carte : titre (H2 ou H3) à gauche, actions à droite, filet de séparation quand il y a des actions. */
export function CarteEntete({ children, actions }: { children: ReactNode; actions?: ReactNode }) {
  return (
    <div className={cx(s.carteEntete, !!actions && s.carteEnteteAvecActions)}>
      {children}
      {actions}
    </div>
  );
}

export type Statut = "succes" | "attention" | "erreur" | "info" | "information" | "inactif" | "neutre" | "poudre";

export function CarteCompteur({
  titre, chiffre, note, statut, icone, lien,
}: { titre: string; chiffre: number | string; note?: ReactNode; statut?: "succes" | "erreur" | "attention"; icone?: NomIcone; lien?: ReactNode }) {
  return (
    <div className={cx(s.compteur, statut && s[statut])}>
      <span className={s.compteurTitre}>
        {icone && <Icone nom={icone} taille={18} />}
        {titre}
      </span>
      <span className={s.chiffreCompteur}>{chiffre}</span>
      {note && <span className={s.compteurNote}>{note}</span>}
      {lien && <span className={s.compteurNote}>{lien}</span>}
    </div>
  );
}

/* ---------- C-06 Badge (toujours un mot + une icône) ---------- */
const ICONE_STATUT: Record<Statut, NomIcone | null> = {
  succes: "coche", attention: "attention", erreur: "croix", info: "info", information: "info", inactif: "cercle", neutre: null, poudre: "info",
};
export function Badge({ statut, icone, children }: { statut: Statut; icone?: NomIcone | null; children: ReactNode }) {
  const i = icone === undefined ? ICONE_STATUT[statut] : icone;
  return (
    <span className={cx(s.badge, s[statut])}>
      {i && <Icone nom={i} taille={16} />}
      {children}
    </span>
  );
}

/** Badge d'un niveau d'anomalie de l'import : mot + icône (plan R-06, accessibilité). */
export function BadgeNiveau({ niveau, majuscules }: { niveau: string; majuscules?: boolean }) {
  const conf: Record<string, { statut: Statut; icone: NomIcone }> = {
    rejet: { statut: "erreur", icone: "croix" },
    incoherence: { statut: "attention", icone: "question" },
    avertissement: { statut: "attention", icone: "attention" },
    conversion: { statut: "poudre", icone: "info" },
    information: { statut: "neutre", icone: "info" },
  };
  const c = conf[niveau] ?? conf.information;
  const l = NIVEAUX[niveau] ?? NIVEAUX.information;
  return <Badge statut={c.statut} icone={c.icone}>{majuscules ? l.majuscules : l.libelle}</Badge>;
}

/** Badge « Inactif » neutre (E-13, X-05) : icône ○ + mot. */
export function BadgeInactif({ libelle = "Inactif" }: { libelle?: string }) {
  return <Badge statut="inactif" icone="cercle">{libelle}</Badge>;
}

/* ---------- C-07 Avatar (initiales, jamais de photo : RJ-11) ---------- */
export function Avatar({ prenom, nom, taille = 40 }: { prenom: string; nom: string; taille?: 32 | 40 | 56 | 64 }) {
  const initiales = `${prenom.trim().charAt(0)}${nom.trim().charAt(0)}`.toUpperCase();
  // Teinte stable (palette A, jamais le corail de Jules ni les couleurs de statut) choisie d'après les initiales
  const teinte = [s.avatarA, s.avatarB, s.avatarC][(initiales.charCodeAt(0) + (initiales.charCodeAt(1) || 0)) % 3];
  return (
    <span className={`${s.avatar} ${teinte}`} style={{ width: taille, height: taille, fontSize: Math.round(taille * 0.4) }} aria-hidden="true">
      {initiales}
    </span>
  );
}

/* ---------- C-09 Bulle ---------- */
export function Bulle({ echo, children }: { echo?: boolean; children: ReactNode }) {
  return <p className={echo ? s.bulleEcho : s.bulle}>{children}</p>;
}

/* ---------- C-12 Bannière (version non fermable) ---------- */
const ICONE_BANNIERE: Record<string, NomIcone> = { attention: "question", erreur: "croix", succes: "coche", info: "info" };
export function Banniere({
  statut, icone, titre, children, action, role, ref, tabIndex,
}: { statut: "attention" | "erreur" | "succes" | "info"; icone?: NomIcone; titre?: ReactNode; children?: ReactNode; action?: ReactNode; role?: "alert" | "status"; ref?: React.Ref<HTMLDivElement>; tabIndex?: number }) {
  return (
    <div ref={ref} tabIndex={tabIndex} className={cx(s.banniere, s[statut])} role={role ?? (statut === "erreur" ? "alert" : "status")}>
      <Icone nom={icone ?? ICONE_BANNIERE[statut]} taille={22} />
      <div className={s.banniereCorps}>
        {titre && <p className={s.banniereTitre}>{titre}</p>}
        {children}
      </div>
      {action}
    </div>
  );
}

/* ---------- C-16 Tableau (cartes empilées sous 1024 px) ---------- */
export interface ColonneTableau {
  cle: string; titre: string; libelleCarte?: string;
  /** Toujours affichée (case cochée et inactive). */ obligatoire?: boolean;
  /** Filtre par liste (Service, Type de contrat, Statut) au lieu d'un champ texte : valeurs proposées, « Tous » en plus. */ choix?: readonly string[];
  /** Colonne non triable au clic sur l'en-tête. */ sansTri?: boolean;
  /** Colonne de nombres : alignée à droite, chiffres de même largeur. */ nombre?: boolean;
}
/** `textes` : texte brut des cellules qui contiennent autre chose que du texte (utilisé par le filtre par colonne du tableau interactif). */
export interface LigneTableau {
  cle: string; cellules: Record<string, ReactNode>; textes?: Record<string, string>;
  /** Valeur de tri quand elle diffère du texte affiché (nombres, dates ISO, soldes). */
  tris?: Record<string, string | number | null>;
  /** Ligne inactive (collaborateur sorti, offre clôturée) : texte atténué (data-inactif) ; le badge « Inactif » reste dans une cellule. */
  inactif?: boolean;
}
export function Tableau({
  legende, colonnes, lignes, vide, compact, confortable,
}: { legende: string; colonnes: ColonneTableau[]; lignes: LigneTableau[]; vide?: { titre: string; texte?: ReactNode; action?: ReactNode }; compact?: boolean; confortable?: boolean }) {
  if (lignes.length === 0 && vide) {
    return <EtatVide titre={vide.titre} action={vide.action}>{vide.texte}</EtatVide>;
  }
  return (
    <div className={s.tableauCadre}>
      <table className={cx(s.tableau, compact && s.tableauCompact, confortable && s.tableauConfortable)}>
        <caption className="sr-only">{legende}</caption>
        <thead>
          <tr>
            {colonnes.map((c) => (
              <th key={c.cle} scope="col" className={c.nombre ? s.nombre : undefined}>{c.titre || <span className="sr-only">Actions</span>}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lignes.map((l) => (
            <tr key={l.cle} data-inactif={l.inactif ? "oui" : undefined}>
              {colonnes.map((c) => (
                <td key={c.cle} data-libelle={c.libelleCarte ?? c.titre} className={c.nombre ? s.nombre : undefined}>{l.cellules[c.cle]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- État vide : icône, titre, une phrase, 1 bouton (hauteur ≤ 240 px) ---------- */
export function EtatVide({ icone = "info", titre, children, action, discret }: { icone?: NomIcone; titre: string; children?: ReactNode; action?: ReactNode; /** Une seule ligne de 14 px avec petite icône, sans titre (colonne, cellule). */ discret?: boolean }) {
  if (discret) {
    return (
      <p className={s.etatVideDiscret}>
        <Icone nom={icone} taille={16} />
        {titre}
      </p>
    );
  }
  return (
    <div className={s.etatVide}>
      <span className={s.iconeEtatVide}><Icone nom={icone} taille={24} /></span>
      <p className={s.titreEtatVide}>{titre}</p>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

/* ---------- En-tête de page commun (remplace .entete, .enteteListe, .enteteFiche, .entre) ---------- */
export function EnTetePage({
  retour, ariane, titre, titreId, compteur, sousTitre, meta, avatar, actions, compact = false,
}: {
  retour?: { href: string; libelle: string; className?: string };
  /** D-348 : fil d'Ariane au-dessus du titre (écrans à 3 niveaux et plus). */
  ariane?: { href?: string; libelle: string }[];
  titre: ReactNode; titreId?: string;
  /** Pastille neutre à côté du titre (par exemple le nombre de collaborateurs), hors du H1. */
  compteur?: ReactNode;
  sousTitre?: ReactNode;
  /** 2e ligne en 13 px (matricule, pastille d'état). */
  meta?: ReactNode;
  avatar?: ReactNode;
  /** 1 primaire + 2 secondaires au plus ; sous le titre, pleine largeur, à 390 px. */
  actions?: ReactNode;
  /** D-277 : en-tête resserré (tableau d'une offre) pour que le contenu principal soit visible dès l'ouverture en 13 pouces. */
  compact?: boolean;
}) {
  return (
    <header className={compact ? `${s.entetePage} ${s.entetePageCompact}` : s.entetePage}>
      {retour && (
        <LienRetour href={retour.href}>{retour.libelle}</LienRetour>
      )}
      {ariane && <FilAriane chemin={ariane} />}
      <div className={s.entetePageLigne}>
        <div className={s.entetePageGauche}>
          {avatar}
          <div className={s.entetePageTextes}>
            <div className={s.entetePageTitre}>
              <h1 id={titreId}>{titre}</h1>
              {compteur}
            </div>
            {sousTitre && <p className={s.entetePageSous}>{sousTitre}</p>}
            {meta && <div className={s.entetePageMeta}>{meta}</div>}
          </div>
        </div>
        {actions && <div className={s.entetePageActions}>{actions}</div>}
      </div>
    </header>
  );
}

/* ---------- C-04 Onglets de navigation entre deux vues ---------- */
export function Onglets({ etiquette, onglets }: { etiquette: string; onglets: { href: string; libelle: string; actif: boolean; compteur?: number | string; /** D-401 : ce que compte le badge, dit au survol et au lecteur d'écran. */ aideCompteur?: string }[] }) {
  return (
    <nav aria-label={etiquette}>
      <div className={s.onglets}>
        {onglets.map((o) => (
          <Link key={o.href} href={o.href} className={s.onglet} aria-current={o.actif ? "page" : undefined}>
            {o.libelle}
            {o.compteur !== undefined && <span title={o.aideCompteur}><Badge statut="neutre" icone={null}>{o.compteur}</Badge>{o.aideCompteur && <span className="sr-only"> ({o.aideCompteur})</span>}</span>}
          </Link>
        ))}
      </div>
    </nav>
  );
}

/* ---------- C-18 Indicateur d'étapes ---------- */
export function IndicateurEtapes({ etapes, courante, libelleEtape }: { etapes: string[]; courante: number; libelleEtape: (i: number, n: number) => string }) {
  return (
    <ol className={s.etapes}>
      {etapes.map((e, i) => {
        const faite = i < courante;
        const enCours = i === courante;
        return (
          <li key={e} className={cx(s.etape, faite && s.etapeFaite, enCours && s.etapeEnCours)} aria-current={enCours ? "step" : undefined}>
            <span className={s.pastilleEtape} aria-hidden="true">{faite ? <Icone nom="coche" taille={16} /> : i + 1}</span>
            <span>
              {e}
              {enCours && <span className="sr-only"> — {libelleEtape(i + 1, etapes.length)}, en cours</span>}
              {faite && <span className="sr-only"> — terminée</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------- Divers ---------- */
export function PiedDePage({ className, avecSlogan = true }: { className?: string; avecSlogan?: boolean }) {
  // D-094 : le slogan reste visible en permanence en pied discret (la connexion l'affiche déjà dans son panneau).
  // Le texte « Projet M2 SIRH 2026-2027 · données fictives » est retiré (recette du 19/11/2026) : le pied ne porte plus que le slogan.
  if (!avecSlogan) return null;
  return (
    <footer className={cx(s.pied, className)}>
      <p className={s.piedSlogan} data-slogan="pied">{MARQUE.slogan}</p>
    </footer>
  );
}

export function Definitions({ elements }: { elements: { terme: ReactNode; valeur: ReactNode; cle: string }[] }) {
  return (
    <dl className={s.definitions}>
      {elements.map((e) => (
        <div key={e.cle} className={s.definitionsGroupe}>
          <dt>{e.terme}</dt>
          <dd>{e.valeur}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Repliable({ resume, ouvert, children, id, bouton }: { resume: ReactNode; ouvert?: boolean; children: ReactNode; id?: string; /** D-426 : l'intitulé a l'apparence d'un bouton secondaire (fiche candidat : toute action est un bouton). */ bouton?: boolean }) {
  return (
    <details className={cx(s.repliable, bouton && s.repliableBouton)} open={ouvert} id={id}>
      <summary>{resume}</summary>
      {children}
    </details>
  );
}

export { cx };
