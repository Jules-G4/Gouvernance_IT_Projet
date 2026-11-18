"use client";
/**
 * C-16 bis Tableau interactif (D-052 point 8), réutilisable par tous les tableaux :
 *  - colonnes redimensionnables à la souris ou au doigt (ordinateur) et au clavier (poignée : flèches gauche / droite) ;
 *  - choix des colonnes affichées ;
 *  - filtre par colonne (début de mot, sans casse ni accents : même règle que la recherche, D-052 point 1) ;
 *  - pagination (25 lignes sur ordinateur, « Afficher 25 de plus » sur téléphone) quand `parPage` est donné.
 * Sous 1024 px le tableau reste présenté en cartes (D-035) : pas de redimensionnement, mais choix des colonnes et filtres disponibles.
 * Les préférences ne vivent que le temps de la page (rien n'est enregistré), sauf si `cleStockage` est donné : le choix
 * des colonnes et les largeurs sont alors mémorisés DANS LE NAVIGATEUR seulement (localStorage, aucune donnée
 * personnelle, jamais en base : D-060 QF-08). Aucune donnée n'est demandée au serveur.
 * `masqueesParDefaut` et `filtresParDefaut` fixent l'affichage de départ (ex. statut « Actif ») ; « Rétablir » y revient.
 */
import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useEcranMobile } from "@/lib/ecran-mobile";
import { TABLEAU } from "@/lib/libelles";
import { correspondRecherche } from "@/lib/recherche";
import type { ColonneTableau, LigneTableau } from "./base";
import { Bouton } from "./base";
import s from "./ui.module.css";

const LARGEUR_MIN = 64;
const LARGEUR_MAX = 640;
const PAS = 16;
const GRAND_PAS = 64;

type Panneau = "colonnes" | "filtres" | null;

const borne = (n: number) => Math.min(LARGEUR_MAX, Math.max(LARGEUR_MIN, Math.round(n)));

function texteCellule(l: LigneTableau, cle: string): string {
  const t = l.textes?.[cle];
  if (t !== undefined) return t;
  const c = l.cellules[cle];
  return typeof c === "string" || typeof c === "number" ? String(c) : "";
}

export function TableauInteractif({
  legende, colonnes, lignes, parPage, cleStockage, masqueesParDefaut = [], filtresParDefaut = {},
}: {
  legende: string; colonnes: ColonneTableau[]; lignes: LigneTableau[]; parPage?: number;
  cleStockage?: string; masqueesParDefaut?: string[]; filtresParDefaut?: Record<string, string>;
}) {
  const mobile = useEcranMobile();
  const idBase = useId();
  const [masquees, setMasquees] = useState<string[]>(masqueesParDefaut);
  const [filtres, setFiltres] = useState<Record<string, string>>(filtresParDefaut);
  const [largeurs, setLargeurs] = useState<Record<string, number> | null>(null);
  const [panneau, setPanneau] = useState<Panneau>(null);
  const [page, setPage] = useState(1);
  const [nbMobile, setNbMobile] = useState(parPage ?? 0);
  const [annonce, setAnnonce] = useState("");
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
  const filtresActifs = filtrables.filter((c) => (filtres[c.cle] ?? "").trim() !== "").length;
  const sansTri = (o: Record<string, string>) => JSON.stringify(Object.entries(o).filter(([, v]) => v.trim() !== "").sort());
  const modifie = JSON.stringify([...masquees].sort()) !== JSON.stringify([...masqueesParDefaut].sort()) || largeurs !== null || sansTri(filtres) !== sansTri(filtresParDefaut);

  const filtrees = lignes.filter((l) => filtrables.every((c) => correspondRecherche([texteCellule(l, c.cle)], filtres[c.cle] ?? "")));
  const nbPages = parPage ? Math.max(1, Math.ceil(filtrees.length / parPage)) : 1;
  const pageCourante = Math.min(page, nbPages);
  const affichees = !parPage ? filtrees : mobile ? filtrees.slice(0, nbMobile) : filtrees.slice((pageCourante - 1) * parPage, pageCourante * parPage);

  const reinitPagination = () => {
    setPage(1);
    setNbMobile(parPage ?? 0);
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
  };

  /* ---------- Redimensionnement ---------- */
  const mesurer = (): Record<string, number> => {
    const m: Record<string, number> = {};
    for (const c of visibles) m[c.cle] = borne(refsTh.current[c.cle]?.getBoundingClientRect().width ?? 120);
    return m;
  };
  const titreDe = (cle: string) => colonnes.find((c) => c.cle === cle)?.titre || TABLEAU.actions;
  const fixer = (cle: string, largeur: number, base: Record<string, number>) => {
    const l = borne(largeur);
    setLargeurs({ ...base, [cle]: l });
    setAnnonce(TABLEAU.largeur(titreDe(cle), l));
  };
  const debutGlisser = (cle: string, e: PointerEvent<HTMLButtonElement>) => {
    const base = largeurs ?? mesurer();
    glissement.current = { cle, x: e.clientX, largeur: base[cle] };
    if (!largeurs) setLargeurs(base);
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const glisser = (e: PointerEvent<HTMLButtonElement>) => {
    const g = glissement.current;
    if (!g) return;
    setLargeurs((prec) => ({ ...(prec ?? mesurer()), [g.cle]: borne(g.largeur + e.clientX - g.x) }));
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
    const base = largeurs ?? mesurer();
    const pas = (e.shiftKey ? GRAND_PAS : PAS) * (e.key === "ArrowRight" ? 1 : -1);
    fixer(cle, base[cle] + pas, base);
  };

  const retablir = () => {
    setMasquees(masqueesParDefaut);
    setFiltres(filtresParDefaut);
    setLargeurs(null);
    reinitPagination();
  };

  const basculerPanneau = (p: Exclude<Panneau, null>) => setPanneau((x) => (x === p ? null : p));
  const echap = (e: KeyboardEvent<HTMLElement>, p: Exclude<Panneau, null>) => {
    if (e.key === "Escape") {
      setPanneau(null);
      refsBoutons.current[p]?.focus();
    }
  };

  const idColonnes = `${idBase}-colonnes`;
  const idFiltres = `${idBase}-filtres`;
  const sommeLargeurs = largeurs ? visibles.reduce((t, c) => t + (largeurs[c.cle] ?? 0), 0) : 0;
  const fixe = !mobile && largeurs !== null;

  return (
    <div className={s.tableauInteractif}>
      <div className={s.barreTableau}>
        <button
          type="button" ref={(el) => { refsBoutons.current.colonnes = el; }}
          className={s.boutonBarre} aria-expanded={panneau === "colonnes"} aria-controls={idColonnes}
          onClick={() => basculerPanneau("colonnes")}
        >
          {TABLEAU.colonnes} ({visibles.filter((c) => c.titre !== "").length}/{modifiables.length})
        </button>
        <button
          type="button" ref={(el) => { refsBoutons.current.filtres = el; }}
          className={s.boutonBarre} aria-expanded={panneau === "filtres"} aria-controls={idFiltres}
          onClick={() => basculerPanneau("filtres")}
        >
          {TABLEAU.filtres}{filtresActifs > 0 ? ` (${filtresActifs})` : ""}
        </button>
        {modifie && <Bouton variante="discret" compact onClick={retablir}>{TABLEAU.retablir}</Bouton>}
        <p className={s.compteTableau} role="status">{TABLEAU.nombre(filtrees.length, lignes.length)}</p>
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
                  <label>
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
          <div className={s.grilleFiltresTableau}>
            {filtrables.map((c) => (
              <div key={c.cle} className={s.filtreTableau}>
                <label htmlFor={`${idBase}-f-${c.cle}`}>{c.titre}</label>
                <input
                  id={`${idBase}-f-${c.cle}`} type="search" value={filtres[c.cle] ?? ""}
                  aria-label={TABLEAU.filtrer(c.titre)}
                  onChange={(e) => { setFiltres((f) => ({ ...f, [c.cle]: e.target.value })); reinitPagination(); }}
                />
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
        <p>{TABLEAU.aucun}</p>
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
                  <th key={c.cle} scope="col" ref={(el) => { refsTh.current[c.cle] = el; }} className={s.enteteRedim}>
                    {c.titre || <span className="sr-only">{TABLEAU.actions}</span>}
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
                <tr key={l.cle}>
                  {visibles.map((c) => (
                    <td key={c.cle} data-libelle={c.libelleCarte ?? c.titre}>{l.cellules[c.cle]}</td>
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
              <Bouton variante="secondaire" compact disabled={pageCourante <= 1} onClick={() => setPage(pageCourante - 1)}>{TABLEAU.precedent}</Bouton>
              <span>{TABLEAU.page(pageCourante, nbPages)}</span>
              <Bouton variante="secondaire" compact disabled={pageCourante >= nbPages} onClick={() => setPage(pageCourante + 1)}>{TABLEAU.suivant}</Bouton>
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
