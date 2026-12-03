"use client";
/**
 * Composant commun de recherche et de filtres (FIL-01 à FIL-04, RG-FIL-02, 06, 09, 10, 11, 18) : une barre unique, des boutons de filtre à cases
 * à cocher (fenêtres flottantes), des pastilles, « Tout effacer », un compteur annoncé, un état vide utile. Aucun bouton « Appliquer ».
 * Les MOTS ne vont jamais dans l'adresse : ils restent en mémoire de la session du navigateur (effacés à la fermeture de l'onglet, à la
 * déconnexion et au changement de vue). Dans l'adresse : des codes seulement (offre, étape, source, dates, tri).
 * Le composant ne décide d'aucun droit ni d'aucun résultat : il envoie des critères au parent, qui interroge le serveur.
 */
import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Banniere, Bouton, BoutonIcone, Champ, Choix, EtatVide, Selecteur } from "@/components/ui/base";
import { Icone } from "@/components/ui/Icone";
import { type DemandeFiltre, versParametres } from "@/lib/recrutement/filtre-codes";
import { annonceEffacement, boutonVoir, LIBELLES_FILTRES as L, libellePeriode, libelleBoutonFiltre, retirerFiltre, texteCompteur, UNITE_PERSONNE, type Unite } from "@/lib/recrutement/filtre-libelles";
import { LIBELLES_CORRESPONDANCE as LC, texteNonCalculees } from "@/lib/libelles-correspondance";
import { SEUILS_CORRESPONDANCE } from "@/lib/recrutement/correspondance";
import { decisionEntree, verdictAccepte } from "@/lib/recrutement/filtre-entree";
import { texteCode } from "@/lib/recrutement/messages";
import { lireMots } from "@/lib/recrutement/mots";
import s from "./filtres.module.css";

export interface OptionFiltre { valeur: string; libelle: string }
/** `correspondance` : seuil RG-FIL-19 (25, 50, 75) ; `nonCalculees` : « Afficher » de M-ACV-04 ; `comparer` : offre du vivier (RG-FIL-22). D-140. */
export interface EtatFiltres { mots: string[]; offres: string[]; etapes: string[]; sources: string[]; etiquettes: string[]; du: string; au: string; tri: string; correspondance: number | null; nonCalculees: boolean; comparer: string }
export const AUCUN_FILTRE: EtatFiltres = { mots: [], offres: [], etapes: [], sources: [], etiquettes: [], du: "", au: "", tri: "nom", correspondance: null, nonCalculees: false, comparer: "" };

/** `correspondance` : filtre « Correspondance » proposé ; `comparer` : offres de « Comparer à l'offre » (vivier, RH_ADMIN). */
export interface FiltresDisponibles { offre?: OptionFiltre[]; etape?: OptionFiltre[]; source?: OptionFiltre[]; etiquette?: OptionFiltre[]; date?: boolean; correspondance?: boolean; comparer?: OptionFiltre[] }

/** Ce qui part au serveur (les listes vides sont omises). */
export function demandeDe(e: EtatFiltres, motsSaisis: string[]): DemandeFiltre {
  const d: DemandeFiltre = {};
  if (motsSaisis.length) d.mots = motsSaisis;
  if (e.offres.length) d.offres = e.offres;
  if (e.etapes.length) d.etapes = e.etapes;
  if (e.sources.length) d.sources = e.sources;
  if (e.etiquettes.length) d.etiquettes = e.etiquettes;
  if (e.du) d.du = e.du;
  if (e.au) d.au = e.au;
  if (e.tri && e.tri !== "nom") d.tri = e.tri;
  if (e.correspondance !== null) d.correspondance = e.correspondance;
  if (e.correspondance !== null && e.nonCalculees) d.nonCalculees = true;
  if (e.comparer) d.comparer = e.comparer;
  return d;
}

/** Les filtres qui restreignent la liste (le tri n'en est pas un). */
export const nbFiltresActifs = (e: EtatFiltres, texte: string[]) =>
  texte.length + e.offres.length + e.etapes.length + e.sources.length + e.etiquettes.length + (e.du || e.au ? 1 : 0) + (e.correspondance !== null ? 1 : 0) + (e.comparer ? 1 : 0);

const REQUETE_ETROIT = "(max-width: 639px)";
function useEtroit(): boolean {
  return useSyncExternalStore(
    (rappel) => { const m = window.matchMedia(REQUETE_ETROIT); m.addEventListener("change", rappel); return () => m.removeEventListener("change", rappel); },
    () => window.matchMedia(REQUETE_ETROIT).matches,
    () => false,
  );
}

interface Pastille { cle: string; libelle: string; retirer: () => void }

export interface PropsFiltres {
  /** Clé de la mémoire de session (mots) : une par écran. */
  cleSession: string;
  /** Identité et vue : une mémoire de session d'une autre personne ou d'une autre vue est ignorée et effacée (RG-FIL-11). */
  utilisateur: number;
  vue: string;
  initial?: Partial<EtatFiltres>;
  filtres: FiltresDisponibles;
  tris: OptionFiltre[];
  unite: Unite;
  /** Résultats retenus (null tant que rien n'est connu) et taille du périmètre. */
  n: number | null;
  m: number;
  chargement: boolean;
  /** Message du serveur à afficher sous la barre (limite, mot refusé…). La liste précédente reste affichée. */
  message: string | null;
  erreurServeur: boolean;
  /** Appelé après une courte pause, avec les critères complets ; jamais avec une saisie que le navigateur sait invalide. */
  onChange: (demande: DemandeFiltre, etat: EtatFiltres) => void;
  onReessayer: () => void;
  /** Texte d'aide complémentaire sous le champ (vivier : étiquettes non cherchées). */
  aideSupplementaire?: string;
  libelleVide: string;
  /** Les étiquettes se combinent par ET (RG-VIV-07) : phrase à afficher dans le filtre. */
  noteEtiquette?: string;
  /** RG-FIL-19 point 2 (M-ACV-04) : nombre de résultats écartés par le seuil seulement parce qu'ils ne sont pas calculés. */
  nonCalculeesEcartees?: number;
  /** Texte d'exemple de la barre (D-140 : « … ou un mot du CV »). */
  placeholder?: string;
  placeholderCourt?: string;
  /** Pas de mise à jour de l'adresse (tests). */
  sansAdresse?: boolean;
  /** Faux si la liste affichée n'a PAS été calculée avec les critères de l'adresse (le parent les enverra au premier passage). */
  serveurAJour?: boolean;
}

export default function FiltresRecherche(p: PropsFiltres) {
  const { cleSession, utilisateur, vue, filtres, tris, unite, n, m, chargement, message, erreurServeur } = p;
  const idBase = useId();
  const etroit = useEtroit();
  const [etat, setEtat] = useState<EtatFiltres>({ ...AUCUN_FILTRE, ...p.initial });
  const [texte, setTexte] = useState("");
  const [ouvert, setOuvert] = useState<string | null>(null);
  const [tiroir, setTiroir] = useState(false);
  const [annonce, setAnnonce] = useState("");
  const champ = useRef<HTMLInputElement>(null);
  const zonePastilles = useRef<HTMLUListElement>(null);
  const memoireLue = useRef(false);
  // Critères auxquels correspond la liste déjà affichée : ceux de l'adresse (sans mots) si le serveur les a appliqués à la première lecture, sinon aucun.
  const derniere = useRef<string>(JSON.stringify(demandeDe(p.serveurAJour === false ? AUCUN_FILTRE : { ...AUCUN_FILTRE, ...p.initial }, [])));

  // Mémoire de session : lue une fois, après l'affichage (jamais sur le serveur, jamais dans l'adresse).
  useEffect(() => {
    try {
      const v = window.sessionStorage.getItem(cleSession);
      if (v) {
        const o = JSON.parse(v) as { u?: number; v?: string; mots?: unknown };
        if (o.u === utilisateur && o.v === vue && Array.isArray(o.mots)) {
          const mots = o.mots.filter((x): x is string => typeof x === "string").slice(0, 5);
          if (mots.length) setEtat((e) => ({ ...e, mots }));
        } else window.sessionStorage.removeItem(cleSession);
      }
    } catch { /* mémoire indisponible : aucun mot conservé */ }
    memoireLue.current = true;
  }, [cleSession, utilisateur, vue]);
  useEffect(() => {
    if (!memoireLue.current) return;
    try {
      if (etat.mots.length) window.sessionStorage.setItem(cleSession, JSON.stringify({ u: utilisateur, v: vue, mots: etat.mots }));
      else window.sessionStorage.removeItem(cleSession);
    } catch { /* idem */ }
  }, [etat.mots, cleSession, utilisateur, vue]);

  // Adresse : des codes seulement.
  useEffect(() => {
    if (p.sansAdresse) return;
    const q = versParametres(demandeDe({ ...etat, mots: [] }, [])).toString();
    const cible = `${window.location.pathname}${q ? `?${q}` : ""}`;
    if (cible !== `${window.location.pathname}${window.location.search}`) window.history.replaceState(window.history.state, "", cible);
  }, [etat, p.sansAdresse]);

  // Mots réellement envoyés : pastilles + mots en cours de frappe.
  const motsSaisis = useMemo(() => [...etat.mots, ...texte.split(/\s+/).filter(Boolean)], [etat.mots, texte]);
  const lecture = useMemo(() => lireMots(motsSaisis), [motsSaisis]);
  const erreurLocale = !lecture.ok ? texteCode(lecture.code) : null;
  const actifs = nbFiltresActifs(etat, lecture.ok ? lecture.mots : []);
  const filtreActif = actifs > 0;

  // Envoi retardé de 300 ms ; rien n'est envoyé si la saisie est invalide (la liste précédente reste affichée).
  useEffect(() => {
    if (!lecture.ok) return;
    const demande = demandeDe(etat, motsSaisis);
    const cle = JSON.stringify(demande);
    if (cle === derniere.current) return;
    const t = setTimeout(() => { if (derniere.current === cle) return; derniere.current = cle; p.onChange(demande, etat); }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [etat, motsSaisis, lecture.ok]);

  const maj = (partiel: Partial<EtatFiltres>) => setEtat((e) => ({ ...e, ...partiel }));
  const bascule = (cle: "offres" | "etapes" | "sources" | "etiquettes", v: string) =>
    setEtat((e) => ({ ...e, [cle]: e[cle].includes(v) ? e[cle].filter((x) => x !== v) : [...e[cle], v] }));

  const pastilles: Pastille[] = [
    ...etat.mots.map((x) => ({ cle: `m:${x}`, libelle: x, retirer: () => maj({ mots: etat.mots.filter((y) => y !== x) }) })),
    ...etat.offres.map((x) => ({ cle: `o:${x}`, libelle: `Offre : ${filtres.offre?.find((o) => o.valeur === x)?.libelle ?? "…"}`, retirer: () => bascule("offres", x) })),
    ...etat.etapes.map((x) => ({ cle: `e:${x}`, libelle: filtres.etape?.find((o) => o.valeur === x)?.libelle ?? x, retirer: () => bascule("etapes", x) })),
    ...etat.sources.map((x) => ({ cle: `s:${x}`, libelle: `Source : ${filtres.source?.find((o) => o.valeur === x)?.libelle ?? x}`, retirer: () => bascule("sources", x) })),
    ...etat.etiquettes.map((x) => ({ cle: `t:${x}`, libelle: `Étiquette : ${filtres.etiquette?.find((o) => o.valeur === x)?.libelle ?? x}`, retirer: () => bascule("etiquettes", x) })),
    ...(etat.du || etat.au ? [{ cle: "d", libelle: libellePeriode(etat.du, etat.au), retirer: () => maj({ du: "", au: "" }) }] : []),
    ...(etat.comparer ? [{ cle: "cmp", libelle: LC.pastilleComparee(filtres.comparer?.find((o) => o.valeur === etat.comparer)?.libelle ?? "…"), retirer: () => maj({ comparer: "", correspondance: null, nonCalculees: false, ...(etat.tri === "correspondance" ? { tri: "nom" } : {}) }) }] : []),
    ...(etat.correspondance !== null ? [{ cle: "c", libelle: LC.seuil(etat.correspondance), retirer: () => maj({ correspondance: null, nonCalculees: false }) }] : []),
    ...(etat.correspondance !== null && etat.nonCalculees ? [{ cle: "nc", libelle: LC.pastilleNonCalculees, retirer: () => maj({ nonCalculees: false }) }] : []),
  ];

  function retirer(i: number) {
    pastilles[i].retirer();
    // le focus passe à la pastille suivante, sinon au champ
    requestAnimationFrame(() => {
      const boutons = zonePastilles.current?.querySelectorAll<HTMLElement>("button[data-pastille]");
      const cible = boutons && boutons.length > 0 ? boutons[Math.min(i, boutons.length - 1)] : champ.current;
      cible?.focus();
    });
  }
  function toutEffacer() {
    // le tri est gardé, sauf « correspondance » dans le vivier : il exige une offre choisie (M-ACV-10)
    setEtat((e) => ({ ...AUCUN_FILTRE, tri: filtres.comparer && e.tri === "correspondance" ? "nom" : e.tri }));
    setTexte("");
    setOuvert(null);
    setAnnonce(annonceEffacement(m, unite));
    champ.current?.focus();
  }
  // ANO-FIL-01 : Entrée n'ajoute une pastille qu'après le verdict du serveur (voir src/lib/recrutement/filtre-entree.ts)
  const [enAttente, setEnAttente] = useState(false);
  const texteAttendu = useRef("");
  const aVuChargement = useRef(false);
  function creerPastilles(t: string) {
    const nouveaux = t.split(/\s+/).filter(Boolean);
    const deja = new Set(etat.mots.map((x) => x.toLowerCase()));
    const ajout = nouveaux.filter((x) => { const k = x.toLowerCase(); if (deja.has(k)) return false; deja.add(k); return true; });
    setEtat((e) => ({ ...e, mots: [...e.mots, ...ajout] }));
    setTexte("");
  }
  function entree() {
    const demande = demandeDe(etat, motsSaisis);
    const cle = JSON.stringify(demande);
    const d = decisionEntree({
      lectureOk: lecture.ok, messageAffiche: Boolean(message), erreurServeur, motsSaisis: texte.split(/\s+/).filter(Boolean).length,
      demandeCourante: cle, derniereEnvoyee: derniere.current, chargement,
    });
    if (d === "ignorer") return;
    if (d === "valider") { creerPastilles(texte); return; }
    texteAttendu.current = texte;
    aVuChargement.current = false;
    setEnAttente(true);
    if (d === "envoyer_et_attendre") { derniere.current = cle; p.onChange(demande, etat); }
  }
  // Verdict reçu après Entrée : pastille si accepté, sinon rien (le texte reste dans le champ, rien n'est mémorisé)
  useEffect(() => {
    if (!enAttente) return;
    if (chargement) { aVuChargement.current = true; return; }
    if (!aVuChargement.current) return;
    setEnAttente(false);
    if (verdictAccepte({ messageAffiche: Boolean(message), erreurServeur, texteAttendu: texteAttendu.current, texteCourant: texte })) creerPastilles(texte);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chargement, message, erreurServeur, enAttente]);
  // garde-fou : sans réponse au bout de 5 s, on n'ajoute rien
  useEffect(() => {
    if (!enAttente) return;
    const t = setTimeout(() => setEnAttente(false), 5000);
    return () => clearTimeout(t);
  }, [enAttente]);

  const compteur = n === null ? "" : texteCompteur(n, m, filtreActif, unite);
  const vide = n === 0 && !chargement && !erreurServeur;
  const nomsGroupes: { id: "offres" | "etapes" | "sources" | "etiquettes"; titre: string; options: OptionFiltre[] }[] = [
    ...(filtres.offre ? [{ id: "offres" as const, titre: "Offre", options: filtres.offre }] : []),
    ...(filtres.etape ? [{ id: "etapes" as const, titre: "Étape", options: filtres.etape }] : []),
    ...(filtres.source ? [{ id: "sources" as const, titre: "Source", options: filtres.source }] : []),
    ...(filtres.etiquette ? [{ id: "etiquettes" as const, titre: "Étiquette", options: filtres.etiquette }] : []),
  ];

  const listeChoix = (g: (typeof nomsGroupes)[number]) => (
    <div className={s.choix}>
      {g.id === "etiquettes" && p.noteEtiquette && <p className="legende">{p.noteEtiquette}</p>}
      {g.options.length === 0 && <p className="legende">Aucun choix pour le moment.</p>}
      {g.options.map((o) => (
        <Choix key={o.valeur} checked={etat[g.id].includes(o.valeur)} onChange={() => bascule(g.id, o.valeur)}>{o.libelle}</Choix>
      ))}
    </div>
  );
  // RG-FIL-19, 22 (D-140) : seuil de correspondance ; dans le vivier, il exige d'avoir choisi une offre à comparer (M-ACV-10)
  const seuilPossible = !filtres.comparer || etat.comparer !== "";
  const choixSeuil = (
    <div className={s.choix} role="radiogroup" aria-label={LC.filtre}>
      {!seuilPossible && <p className="legende">{LC.choisirOffre}</p>}
      {[null, ...SEUILS_CORRESPONDANCE].map((v) => (
        <label key={String(v)} className={s.radio}>
          <input type="radio" name={`${idBase}-seuil`} checked={etat.correspondance === v} disabled={!seuilPossible} onChange={() => maj({ correspondance: v, ...(v === null ? { nonCalculees: false } : {}) })} />
          {v === null ? LC.toutes : LC.seuil(v)}
        </label>
      ))}
    </div>
  );
  const selecteurComparer = filtres.comparer && (
    <Selecteur id={`${idBase}-comparer`} libelle={LC.comparer} value={etat.comparer} largeur="auto"
      onChange={(e) => maj({ comparer: e.target.value, ...(e.target.value === "" ? { correspondance: null, nonCalculees: false, ...(etat.tri === "correspondance" ? { tri: "nom" } : {}) } : {}) })}>
      <option value="">{LC.aucuneOffre}</option>
      {filtres.comparer.map((o) => <option key={o.valeur} value={o.valeur}>{o.libelle}</option>)}
    </Selecteur>
  );
  const champsDate = (
    <div className={s.dates}>
      <Champ id={`${idBase}-du`} type="date" libelle="Du" value={etat.du} max={etat.au || undefined} onChange={(e) => maj({ du: e.target.value })} />
      <Champ id={`${idBase}-au`} type="date" libelle="Au" value={etat.au} min={etat.du || undefined} onChange={(e) => maj({ au: e.target.value })} />
    </div>
  );

  return (
    <section className={s.zone} aria-label="Recherche et filtres" data-filtres>
      <div className={s.barre}>
        <div className={s.champBarre}>
          <Champ
            ref={champ} id={`${idBase}-mots`} type="text" inputMode="search" enterKeyHint="search" libelle={L.libelleBarre} placeholder={etroit ? (p.placeholderCourt ?? L.placeholderCourt) : (p.placeholder ?? L.placeholder)} value={texte} maxLength={50} autoComplete="off" spellCheck={false}
            aide={p.aideSupplementaire ? `${L.aideBarre} ${p.aideSupplementaire}` : L.aideBarre}
            erreur={erreurLocale ?? message}
            onChange={(e) => setTexte(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); entree(); } }}
          />
          {texte && <BoutonIcone icone="croix" libelle={L.effacerRecherche} discret className={s.effacerTexte} onClick={() => { setTexte(""); champ.current?.focus(); }} />}
        </div>
        {etroit && (nomsGroupes.length > 0 || filtres.date) && (
          <Bouton variante="secondaire" icone="filtre" aria-haspopup="dialog" aria-expanded={tiroir} onClick={() => setTiroir(true)}>
            {libelleBoutonFiltre(L.ouvrirFiltres, actifs)}
          </Bouton>
        )}
      </div>
      <p className={`legende ${s.consigne}`}>{L.consigne}</p>

      <div className={s.boutons}>
        {!etroit && nomsGroupes.map((g) => (
          <MenuFiltre key={g.id} id={`${idBase}-${g.id}`} libelle={libelleBoutonFiltre(g.titre, etat[g.id].length)} titre={g.titre} ouvert={ouvert === g.id} onBascule={(o) => setOuvert(o ? g.id : null)}>
            {listeChoix(g)}
          </MenuFiltre>
        ))}
        {!etroit && filtres.date && (
          <MenuFiltre id={`${idBase}-date`} libelle={libelleBoutonFiltre("Date de candidature", etat.du || etat.au ? 1 : 0)} titre="Date de candidature" ouvert={ouvert === "date"} onBascule={(o) => setOuvert(o ? "date" : null)}>
            {champsDate}
          </MenuFiltre>
        )}
        {!etroit && selecteurComparer}
        {!etroit && filtres.correspondance && (
          <MenuFiltre id={`${idBase}-correspondance`} libelle={libelleBoutonFiltre(LC.filtre, etat.correspondance !== null ? 1 : 0)} titre={LC.filtre} ouvert={ouvert === "correspondance"} onBascule={(o) => setOuvert(o ? "correspondance" : null)}>
            {choixSeuil}
          </MenuFiltre>
        )}
        {tris.length > 1 && (
          <div className={s.tri}>
            <Selecteur id={`${idBase}-tri`} libelle={L.ordre} value={etat.tri} onChange={(e) => maj({ tri: e.target.value })} largeur="auto">
              {tris.filter((t) => t.valeur !== "correspondance" || !filtres.comparer || etat.comparer).map((t) => <option key={t.valeur} value={t.valeur}>{t.libelle}</option>)}
            </Selecteur>
          </div>
        )}
      </div>

      {(pastilles.length > 0 || texte.trim() !== "") && (
        <div className={s.ligne}>
          <ul ref={zonePastilles} className={s.pastilles} aria-label="Filtres actifs">
            {pastilles.map((x, i) => (
              <li key={x.cle}>
                <button type="button" data-pastille="" className={s.pastille} aria-label={retirerFiltre(x.libelle)} onClick={() => retirer(i)} onKeyDown={(e) => { if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); retirer(i); } }}>
                  <span>{x.libelle}</span><Icone nom="croix" taille={16} />
                </button>
              </li>
            ))}
          </ul>
          {filtreActif && <Bouton variante="discret" compact onClick={toutEffacer}>{L.toutEffacer}</Bouton>}
        </div>
      )}

      <p className={s.compteur} role="status" aria-live="polite" aria-atomic="true">{chargement ? L.enCours : compteur}</p>
      {!chargement && etat.correspondance !== null && !etat.nonCalculees && (p.nonCalculeesEcartees ?? 0) > 0 && (
        <p className="legende" data-non-calculees>
          <Icone nom="info" taille={16} /> {texteNonCalculees(p.nonCalculeesEcartees ?? 0, unite === UNITE_PERSONNE ? "personne" : "candidature")}{" "}
          <Bouton variante="discret" compact onClick={() => maj({ nonCalculees: true })}>{LC.afficherNonCalculees}</Bouton>
        </p>
      )}
      <p className="sr-only" role="status" aria-live="polite">{annonce}</p>

      {erreurServeur && (
        <div className={s.erreurServeur}>
          <Banniere statut="erreur" role="alert"><p>{L.erreurServeur}</p></Banniere>
          <Bouton variante="secondaire" onClick={p.onReessayer}>{L.reessayer}</Bouton>
        </div>
      )}

      {vide && (
        m === 0 ? <EtatVide titre={L.perimetreVide} /> : (
          <EtatVide titre={p.libelleVide} action={<Bouton variante="secondaire" onClick={toutEffacer}>{L.toutEffacer}</Bouton>}>
            {L.videAide} {L.astuce}
          </EtatVide>
        )
      )}

      {etroit && tiroir && (
        <Tiroir onFermer={() => setTiroir(false)} onEffacer={toutEffacer} actif={filtreActif} texteVoir={boutonVoir(n ?? m, unite)}>
          {nomsGroupes.map((g) => (
            <fieldset key={g.id} className={s.section}><legend>{g.titre}</legend>{listeChoix(g)}</fieldset>
          ))}
          {filtres.date && <fieldset className={s.section}><legend>Date de candidature</legend>{champsDate}</fieldset>}
          {selecteurComparer && <div className={s.section}>{selecteurComparer}</div>}
          {filtres.correspondance && <fieldset className={s.section}><legend>{LC.filtre}</legend>{choixSeuil}</fieldset>}
        </Tiroir>
      )}
    </section>
  );
}

/** Bouton de filtre et sa fenêtre flottante à cases à cocher : Échap ferme et rend le focus au bouton ; un clic à côté ferme. */
function MenuFiltre({ id, libelle, titre, ouvert, onBascule, children }: { id: string; libelle: string; titre: string; ouvert: boolean; onBascule: (o: boolean) => void; children: ReactNode }) {
  const racine = useRef<HTMLDivElement>(null);
  const bouton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!ouvert) return;
    const dehors = (e: PointerEvent) => { if (racine.current && !racine.current.contains(e.target as Node)) onBascule(false); };
    document.addEventListener("pointerdown", dehors);
    return () => document.removeEventListener("pointerdown", dehors);
  }, [ouvert, onBascule]);
  return (
    <div ref={racine} className={s.menu} onKeyDown={(e) => { if (e.key === "Escape" && ouvert) { e.stopPropagation(); onBascule(false); bouton.current?.focus(); } }}>
      <Bouton ref={bouton} variante="secondaire" icone={ouvert ? "chevronHaut" : "chevronBas"} aria-expanded={ouvert} aria-controls={`${id}-panneau`} onClick={() => onBascule(!ouvert)}>{libelle}</Bouton>
      {ouvert && <div id={`${id}-panneau`} role="group" aria-label={titre} className={s.panneau}>{children}</div>}
    </div>
  );
}

/** FIL-04 : tiroir plein écran par le bas, pour le téléphone. Échap ou la croix le ferme et rend le focus au bouton qui l'a ouvert. */
function Tiroir({ onFermer, onEffacer, actif, texteVoir, children }: { onFermer: () => void; onEffacer: () => void; actif: boolean; texteVoir: string; children: ReactNode }) {
  const idTitre = useId();
  const ref = useRef<HTMLDivElement>(null);
  const fermer = useCallback(onFermer, [onFermer]);
  useEffect(() => {
    const precedent = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = overflow; precedent?.focus?.(); };
  }, []);
  return (
    <div className={s.voile}>
      <div ref={ref} tabIndex={-1} className={s.tiroir} role="dialog" aria-modal="true" aria-labelledby={idTitre} onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); fermer(); } }}>
        <div className={s.tiroirEntete}>
          <h2 id={idTitre}>{L.ouvrirFiltres}</h2>
          <BoutonIcone icone="croix" libelle={L.fermer} onClick={fermer} />
        </div>
        <div className={s.tiroirCorps}>{children}</div>
        <div className={s.tiroirActions}>
          <Bouton onClick={fermer} pleineLargeur>{texteVoir}</Bouton>
          {actif && <Bouton variante="discret" onClick={onEffacer} pleineLargeur>{L.toutEffacer}</Bouton>}
        </div>
      </div>
    </div>
  );
}
