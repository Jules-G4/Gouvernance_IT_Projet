"use client";
/**
 * C-16 bis Tableau interactif (D-052 point 8), réutilisable par tous les tableaux :
 *  - colonnes redimensionnables à la souris ou au doigt (ordinateur) et au clavier (poignée : flèches gauche / droite) ;
 *  - choix des colonnes affichées ;
 *  - filtre par colonne (début de mot, sans casse ni accents : même règle que la recherche, D-052 point 1) ;
 *  - tri d'un clic sur l'en-tête (au clavier aussi : Entrée ou Espace), croissant puis décroissant (RG-GTA-45) ;
 *  - pagination (25 lignes sur ordinateur, « Afficher 25 de plus » sur téléphone) quand `parPage` est donné.
 * Sous 1024 px le tableau reste présenté en cartes (D-035) : pas de redimensionnement, mais choix des colonnes et filtres disponibles.
 * Les préférences ne vivent que le temps de la page (rien n'est enregistré), sauf si `cleStockage` est donné : le choix
 * des colonnes et les largeurs sont alors mémorisés DANS LE NAVIGATEUR seulement (localStorage, aucune donnée
 * personnelle, jamais en base : D-060 QF-08). Aucune donnée n'est demandée au serveur.
 * `masqueesParDefaut` et `filtresParDefaut` fixent l'affichage de départ (ex. statut « Actif ») ; « Rétablir » y revient.
 */
import { normaliser } from "@/lib/recherche";
import { trierAlphabetique } from "@/lib/tri-alphabetique";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import BoutonsFiltresDefaut from "./FiltresParDefaut";
import { useEcranMobile } from "@/lib/ecran-mobile";
import { TABLEAU } from "@/lib/libelles";
import { basculerTri, correspondFiltre, pagePar, trierPar, type Tri } from "@/lib/tableau";
import type { ColonneTableau, LigneTableau } from "./base";
import { Bouton, EtatVide } from "./base";
import { Icone } from "./Icone";
import s from "./ui.module.css";

const LARGEUR_MIN = 64;
const LARGEUR_MAX = 640;
const PAS = 16;
const GRAND_PAS = 64;

type Panneau = "colonnes" | "filtres" | null;

/** État courant d'un tableau, transmis au bouton d'export : ce que la personne voit, toutes pages comprises. */
export interface EtatTableau {
  /** Clés des colonnes affichées (hors colonne d'actions), dans l'ordre de l'écran. */
  colonnes: string[];
  /** Filtres actifs par clé de colonne (texte non vide seulement). */
  filtres: Record<string, string>;
  tri: Tri | null;
  /** Nombre de lignes après filtres (toutes pages). */
  nbLignes: number;
}

const borne = (n: number) => Math.min(LARGEUR_MAX, Math.max(LARGEUR_MIN, Math.round(n)));

function texteCellule(l: LigneTableau, cle: string): string {
  const t = l.textes?.[cle];
  if (t !== undefined) return t;
  const c = l.cellules[cle];
  return typeof c === "string" || typeof c === "number" ? String(c) : "";
}

export function TableauInteractif({
  legende, colonnes, lignes, parPage, cleStockage, masqueesParDefaut = [], filtresParDefaut = {}, triParDefaut = null, panneauInitial, exporter, epure = false, compteSeulementFiltre = false, surRetablir,
}: {
  legende: string; colonnes: ColonneTableau[]; lignes: LigneTableau[]; parPage?: number;
  cleStockage?: string; masqueesParDefaut?: string[]; filtresParDefaut?: Record<string, string>;
  /** Tri de départ (déjà appliqué par la page qui fournit les lignes) : un clic sur cette colonne l'inverse. */
  triParDefaut?: Tri | null;
  /** Panneau ouvert au départ (utile à l'impression de la maquette et aux tests de l'écran). */
  panneauInitial?: "colonnes" | "filtres";
  /** Emplacement du bouton « Exporter en Excel » : reçoit l'état courant (colonnes affichées, filtres, tri, nombre de lignes après filtres). */
  exporter?: (etat: EtatTableau) => ReactNode;
  /** RG-GTA-264 : n'affiche « N lignes » que si un filtre réduit la liste (le badge de l'écran porte déjà l'effectif). */
  compteSeulementFiltre?: boolean;
  /** RG-GTA-224 : barre épurée : ni « Colonnes » ni « Filtres », seulement l'export discret (colonnes par défaut, aucun filtre). */
  epure?: boolean;
  /** Appelé par « Rétablir l'affichage » pour remettre à zéro ce que la page garde à côté du tableau (recherche, cartes). */
  surRetablir?: () => void;
}) {
  const mobile = useEcranMobile();
  const idBase = useId();
  const [masquees, setMasquees] = useState<string[]>(masqueesParDefaut);
  const [filtres, setFiltres] = useState<Record<string, string>>(filtresParDefaut);
  const [outilsOuverts, setOutilsOuverts] = useState(false);
  const [largeurs, setLargeurs] = useState<Record<string, number> | null>(null);
  const [panneau, setPanneau] = useState<Panneau>(panneauInitial ?? null);
  const [page, setPage] = useState(1);
  const [nbMobile, setNbMobile] = useState(parPage ?? 0);
  const [annonce, setAnnonce] = useState("");
  const [tri, setTri] = useState<Tri | null>(triParDefaut);
  // Quand la liste reçue change (filtre de la page, nouvel import…), on revient à la première page.
  const [longueurPrecedente, setLongueurPrecedente] = useState(lignes.length);
  if (longueurPrecedente !== lignes.length) {
    setLongueurPrecedente(lignes.length);
    setPage(1);
    setNbMobile(parPage ?? 0);
  }
  // Préférences du navigateur (colonnes et largeurs seulement, jamais les filtres : ils peuvent contenir un nom)
  const [pret, setPret] = useState(false);
  useEffect(() => {
    if (!cleStockage) return;
    try {
      const brut = localStorage.getItem(cleStockage);
      if (brut) {
        const p = JSON.parse(brut) as { masquees?: unknown; largeurs?: unknown };
        const cles = colonnes.map((c) => c.cle);
        if (Array.isArray(p.masquees)) setMasquees(p.masquees.filter((x): x is string => typeof x === "string" && cles.includes(x) && !colonnes.find((c) => c.cle === x)?.obligatoire));
        if (p.largeurs && typeof p.largeurs === "object") {
          const l: Record<string, number> = {};
          for (const [k, v] of Object.entries(p.largeurs)) if (cles.includes(k) && typeof v === "number") l[k] = borne(v);
          if (Object.keys(l).length) setLargeurs(l);
        }
      }
    } catch { /* préférences illisibles : on repart de l'affichage par défaut */ }
    setPret(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleStockage]);
  useEffect(() => {
    if (!cleStockage || !pret) return;
    try { localStorage.setItem(cleStockage, JSON.stringify({ masquees, largeurs })); } catch { /* stockage plein ou refusé */ }
  }, [cleStockage, pret, masquees, largeurs]);
  const refsTh = useRef<Record<string, HTMLTableCellElement | null>>({});
  const refsBoutons = useRef<Record<string, HTMLButtonElement | null>>({});
  const glissement = useRef<{ cle: string; x: number; largeur: number } | null>(null);

  const visibles = colonnes.filter((c) => !masquees.includes(c.cle));
  const modifiables = colonnes.filter((c) => c.titre !== ""); // une colonne sans titre (actions) reste toujours affichée
  const filtrables = visibles.filter((c) => c.titre !== "");
  // D-212 : filtres par défaut = seulement les listes de choix (statut, type…), jamais une saisie libre qui pourrait contenir un nom
  const colonnesChoix = filtrables.filter((c) => c.choix !== undefined).map((c) => c.cle);
  const choixCourants = Object.fromEntries(colonnesChoix.map((k) => [k, filtres[k] ?? ""]).filter(([, v]) => v !== ""));
  const appliquerDefaut = useCallback((d: Record<string, string>) => {
    const permis = new Set(colonnes.filter((c) => c.choix !== undefined).map((c) => c.cle));
    setFiltres((f) => ({ ...f, ...Object.fromEntries(Object.entries(d).filter(([k, v]) => permis.has(k) && typeof v === "string")) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const filtresActifs = filtrables.filter((c) => (filtres[c.cle] ?? "").trim() !== "").length;
  const sansTri = (o: Record<string, string>) => JSON.stringify(Object.entries(o).filter(([, v]) => v.trim() !== "").sort());
  const modifie = JSON.stringify([...masquees].sort()) !== JSON.stringify([...masqueesParDefaut].sort()) || largeurs !== null || sansTri(filtres) !== sansTri(filtresParDefaut) || JSON.stringify(tri) !== JSON.stringify(triParDefaut);

  const filtrees0 = lignes.filter((l) => filtrables.every((c) => correspondFiltre(texteCellule(l, c.cle), filtres[c.cle] ?? "", c.choix !== undefined)));
  const valeurTri = (l: LigneTableau, cle: string) => l.tris?.[cle] ?? (typeof l.cellules[cle] === "number" ? (l.cellules[cle] as number) : texteCellule(l, cle));
  const filtrees = tri && visibles.some((c) => c.cle === tri.cle) ? trierPar(filtrees0, tri, valeurTri) : filtrees0;
  const decoupe = parPage ? pagePar(filtrees, page, parPage) : null;
  const nbPages = decoupe?.nbPages ?? 1;
  const pageCourante = decoupe?.page ?? 1;
  const affichees = !parPage || !decoupe ? filtrees : mobile ? filtrees.slice(0, nbMobile) : decoupe.lignes;

  const reinitPagination = () => {
    setPage(1);
    setNbMobile(parPage ?? 0);
  };
  const trierSur = (c: ColonneTableau) => {
    const n = basculerTri(tri, c.cle);
    setTri(n);
    reinitPagination(); // RG-GTA-45 point 6 : un changement de tri revient à la page 1
    setAnnonce(TABLEAU.trie(c.titre, n.sens));
  };

  /* ---------- Colonnes affichées ---------- */
  const basculerColonne = (cle: string) => {
    if (colonnes.find((c) => c.cle === cle)?.obligatoire) return;
    const masquee = masquees.includes(cle);
    if (!masquee && visibles.filter((c) => c.titre !== "").length <= 1) return; // au moins une colonne reste affichée
    setMasquees(masquee ? masquees.filter((m) => m !== cle) : [...masquees, cle]);
    if (!masquee) setFiltres((f) => ({ ...f, [cle]: "" })); // un filtre sur une colonne masquée ne reste pas actif
    setLargeurs(null); // les largeurs sont recalculées avec les nouvelles colonnes
    reinitPagination();
    surRetablir?.();
  };

  /* ---------- Redimensionnement ---------- */
  const mesurer = (): Record<string, number> => {
    const m: Record<string, number> = {};
    for (const c of visibles) m[c.cle] = borne(refsTh.current[c.cle]?.getBoundingClientRect().width ?? 120);
    return m;
  };
  // D-220 : des largeurs mémorisées avant l'ajout d'une colonne ne couvrent pas toutes les colonnes : on complète par la largeur mesurée
  const baseComplete = (): Record<string, number> => ({ ...mesurer(), ...(largeurs ?? {}) });
  const titreDe = (cle: string) => colonnes.find((c) => c.cle === cle)?.titre || TABLEAU.actions;
  const fixer = (cle: string, largeur: number, base: Record<string, number>) => {
    const l = borne(largeur);
    setLargeurs({ ...base, [cle]: l });
    setAnnonce(TABLEAU.largeur(titreDe(cle), l));
  };
  const debutGlisser = (cle: string, e: PointerEvent<HTMLButtonElement>) => {
    const base = baseComplete();
    glissement.current = { cle, x: e.clientX, largeur: base[cle] };
    setLargeurs(base);
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const glisser = (e: PointerEvent<HTMLButtonElement>) => {
    const g = glissement.current;
    if (!g) return;
    setLargeurs((prec) => ({ ...mesurer(), ...(prec ?? {}), [g.cle]: borne(g.largeur + e.clientX - g.x) }));
  };
  const finGlisser = (e: PointerEvent<HTMLButtonElement>) => {
    const g = glissement.current;
    glissement.current = null;
    if (g) {
      const l = borne(g.largeur + e.clientX - g.x);
      setAnnonce(TABLEAU.largeur(titreDe(g.cle), l));
    }
  };
  const clavierPoignee = (cle: string, e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const base = baseComplete();
    const pas = (e.shiftKey ? GRAND_PAS : PAS) * (e.key === "ArrowRight" ? 1 : -1);
    fixer(cle, base[cle] + pas, base);
  };

  const retablir = () => {
    setMasquees(masqueesParDefaut);
    setFiltres(filtresParDefaut);
    setLargeurs(null);
    setTri(triParDefaut);
    reinitPagination();
  };

  const basculerPanneau = (p: Exclude<Panneau, null>) => setPanneau((x) => (x === p ? null : p));
  const echap = (e: KeyboardEvent<HTMLElement>, p: Exclude<Panneau, null>) => {
    if (e.key === "Escape") {
      setPanneau(null);
      refsBoutons.current[p]?.focus();
    }
  };

  // D-246 : un clic n'importe où hors des panneaux « Colonnes » / « Filtres » (et de leurs boutons) les ferme
  useEffect(() => {
    if (!panneau) return;
    const dehors = (ev: globalThis.PointerEvent) => {
      const cible = ev.target;
      if (!(cible instanceof Element)) return;
      if (cible.closest(`.${s.panneauTableau}`) || cible.closest(`.${s.barreTableau} button`)) return;
      setPanneau(null);
    };
    document.addEventListener("pointerdown", dehors);
    return () => document.removeEventListener("pointerdown", dehors);
  }, [panneau]);
  const idColonnes = `${idBase}-colonnes`;
  const idFiltres = `${idBase}-filtres`;
  const sommeLargeurs = largeurs ? visibles.reduce((t, c) => t + (largeurs[c.cle] ?? 0), 0) : 0;
  const fixe = !mobile && largeurs !== null && visibles.every((c) => typeof largeurs[c.cle] === "number");

  return (
    <div className={s.tableauInteractif}>
      <div className={s.barreTableau}>
        {/* RG-GTA-259 : à 390 px, Colonnes / Filtres / Exporter se rangent dans un menu « ⋯ » ; sur ordinateur le bloc est transparent (display: contents) */}
        <button type="button" className={s.boutonPlus} aria-expanded={outilsOuverts} aria-label={TABLEAU.plusDOutils} onClick={() => setOutilsOuverts((o) => !o)}>⋯</button>
        <div className={`${s.outilsTableau} ${outilsOuverts ? s.outilsOuverts : ""}`}>
        {!epure && <Bouton
          variante="secondaire" compact icone="colonnes" ref={(el) => { refsBoutons.current.colonnes = el; }}
          aria-expanded={panneau === "colonnes"} aria-controls={idColonnes}
          onClick={() => basculerPanneau("colonnes")}
        >
          {TABLEAU.colonnes} ({visibles.filter((c) => c.titre !== "").length}/{modifiables.length})
        </Bouton>}
        {!epure && <Bouton
          variante="secondaire" compact icone="filtre" ref={(el) => { refsBoutons.current.filtres = el; }}
          aria-expanded={panneau === "filtres"} aria-controls={idFiltres}
          onClick={() => basculerPanneau("filtres")}
        >
          {TABLEAU.filtres}{filtresActifs > 0 ? ` (${filtresActifs})` : ""}
        </Bouton>}
        {!epure && modifie && <Bouton variante="discret" compact onClick={retablir}>{TABLEAU.retablir}</Bouton>}
        {!epure && colonnes.some((c) => c.choix !== undefined) && <BoutonsFiltresDefaut cle={`tableau-${cleStockage ?? legende}`} courant={choixCourants} onAppliquer={appliquerDefaut} />}
        {exporter && exporter({
          colonnes: filtrables.map((c) => c.cle),
          filtres: Object.fromEntries(filtrables.map((c) => [c.cle, (filtres[c.cle] ?? "").trim()]).filter(([, v]) => v !== "")),
          tri,
          nbLignes: filtrees.length,
        })}
        </div>
        {(!compteSeulementFiltre || filtrees.length !== lignes.length) && <p className={s.compteTableau} role="status">{TABLEAU.nombre(filtrees.length, lignes.length)}</p>}
      </div>

      {panneau === "colonnes" && (
        <div id={idColonnes} className={s.panneauTableau} role="group" aria-label={TABLEAU.titreColonnes} onKeyDown={(e) => echap(e, "colonnes")}>
          <p className="legende">{TABLEAU.aideColonnes}</p>
          <ul>
            {modifiables.map((c) => {
              const affichee = !masquees.includes(c.cle);
              const derniere = (affichee && visibles.filter((v) => v.titre !== "").length <= 1) || c.obligatoire === true;
              return (
                <li key={c.cle}>
                  <label className={s.choixLigne}>
                    <input type="checkbox" checked={affichee} disabled={derniere} onChange={() => basculerColonne(c.cle)} /> {c.titre}{c.obligatoire ? ` (${TABLEAU.obligatoire})` : ""}
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {panneau === "filtres" && (
        <div id={idFiltres} className={s.panneauTableau} role="group" aria-label={TABLEAU.titreFiltres} onKeyDown={(e) => echap(e, "filtres")}>
          <p className="legende">{TABLEAU.aideFiltres}</p>
          <div className={cleStockage?.startsWith("liste-collaborateurs-") ? s.grilleAnnuaire : undefined}>
            {filtrables.map((c) => (
              <div key={c.cle} className={s.filtreTableau}>
                <label htmlFor={`${idBase}-f-${c.cle}`} className={s.libelle}>{c.titre}</label>
                {c.choix ? (
                  <ChoixListe
                    id={`${idBase}-f-${c.cle}`} classe={s.saisie} titre={c.titre} choix={c.choix} valeur={filtres[c.cle] ?? ""}
                    onChange={(v) => { setFiltres((f) => ({ ...f, [c.cle]: v })); reinitPagination(); }}
                  />
                ) : (
                  <input
                    id={`${idBase}-f-${c.cle}`} className={s.saisie} type="search" value={filtres[c.cle] ?? ""}
                    aria-label={TABLEAU.filtrer(c.titre)}
                    onChange={(e) => { setFiltres((f) => ({ ...f, [c.cle]: e.target.value })); reinitPagination(); }}
                  />
                )}
              </div>
            ))}
          </div>
          {filtresActifs > 0 && (
            <div><Bouton variante="secondaire" compact onClick={() => { setFiltres({}); reinitPagination(); }}>{TABLEAU.effacerFiltres}</Bouton></div>
          )}
        </div>
      )}

      <span className="sr-only" role="status" aria-live="polite">{annonce}</span>

      {filtrees.length === 0 ? (
        <EtatVide titre={TABLEAU.aucun} />
      ) : (
        <div className={s.tableauCadre}>
          <table className={s.tableau} data-fixe={fixe ? "oui" : undefined} style={fixe ? { width: sommeLargeurs } : undefined}>
            <caption className="sr-only">{legende}</caption>
            {fixe && (
              <colgroup>
                {visibles.map((c) => <col key={c.cle} style={{ width: largeurs?.[c.cle] }} />)}
              </colgroup>
            )}
            <thead>
              <tr>
                {visibles.map((c) => (
                  <th
                    key={c.cle} scope="col" ref={(el) => { refsTh.current[c.cle] = el; }} className={`${s.enteteRedim}${c.nombre ? ` ${s.nombre}` : ""}`}
                    aria-sort={tri?.cle === c.cle ? (tri.sens === "asc" ? "ascending" : "descending") : c.titre !== "" && !c.sansTri ? "none" : undefined}
                  >
                    {c.titre === "" ? <span className="sr-only">{TABLEAU.actions}</span> : c.sansTri ? c.titre : (
                      <button type="button" className={s.boutonTri} onClick={() => trierSur(c)} aria-label={TABLEAU.trierPar(c.titre)}>
                        {c.titre}
                        <span aria-hidden="true" className={s.fleche}><Icone nom={tri?.cle === c.cle ? (tri.sens === "asc" ? "chevronHaut" : "chevronBas") : "tri"} taille={16} /></span>
                      </button>
                    )}
                    {!mobile && c.titre !== "" && (
                      <button
                        type="button" className={s.poignee} aria-label={TABLEAU.redimensionner(c.titre)}
                        onPointerDown={(e) => debutGlisser(c.cle, e)} onPointerMove={glisser} onPointerUp={finGlisser} onPointerCancel={finGlisser}
                        onKeyDown={(e) => clavierPoignee(c.cle, e)}
                      />
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {affichees.map((l) => (
                <tr key={l.cle} data-inactif={l.inactif ? "oui" : undefined}>
                  {visibles.map((c) => (
                    <td key={c.cle} data-libelle={c.libelleCarte ?? c.titre} className={c.nombre ? s.nombre : undefined}>{l.cellules[c.cle]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {parPage && filtrees.length > 0 && (mobile ? (
        nbMobile < filtrees.length && <Bouton variante="secondaire" pleineLargeur onClick={() => setNbMobile((n) => n + parPage)}>{TABLEAU.afficherPlus(parPage)}</Bouton>
      ) : (
        <div className={s.paginationTableau}>
          <span>{TABLEAU.pagination((pageCourante - 1) * parPage + 1, Math.min(pageCourante * parPage, filtrees.length), filtrees.length)}</span>
          {nbPages > 1 && (
            <span className={s.actionsTableau}>
              <Bouton variante="secondaire" compact icone="retour" disabled={pageCourante <= 1} onClick={() => setPage(pageCourante - 1)}>{TABLEAU.precedent}</Bouton>
              <span>{TABLEAU.page(pageCourante, nbPages)}</span>
              <Bouton variante="secondaire" compact disabled={pageCourante >= nbPages} onClick={() => setPage(pageCourante + 1)}>{TABLEAU.suivant}<Icone nom="suivant" /></Bouton>
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

/** D-222 : liste de choix d'un filtre de colonne : rangée par ordre alphabétique, avec un champ « Rechercher » dès plus de 5 choix (la valeur choisie reste toujours dans la liste). */
function ChoixListe({ id, classe, titre, choix, valeur, onChange }: { id: string; classe: string; titre: string; choix: readonly string[]; valeur: string; onChange: (v: string) => void }) {
  const [mot, setMot] = useState("");
  const cherche = normaliser(mot.trim());
  const visibles = trierAlphabetique(choix, (v) => v).filter((v) => !cherche || v === valeur || normaliser(v).includes(cherche));
  return (
    <>
      {choix.length > 5 && <input type="search" className={classe} value={mot} onChange={(e) => setMot(e.target.value)} placeholder="Rechercher" aria-label={`Rechercher dans « ${titre} »`} autoComplete="off" maxLength={60} />}
      <select id={id} className={classe} value={valeur} aria-label={TABLEAU.filtrer(titre)} onChange={(e) => onChange(e.target.value)}>
        <option value="">{TABLEAU.tous}</option>
        {visibles.map((v) => <option key={v} value={v}>{v}</option>)}
      </select>
    </>
  );
}
