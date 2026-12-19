"use client";
/**
 * RB-05 à RB-09 : Kanban d'une offre. Glisser-déposer ET boutons « Déplacer » équivalents (clavier, tactile) passent par la même
 * action serveur. Un choix réservé au RH s'affiche avec sa raison écrite et ne déclenche aucun appel ; le serveur décide de toute façon.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { actionChangerEtapeEntretien, actionBasculerFavori, actionAnalyserOffre, actionDeplacer, actionEnvoyerMessageCandidat, actionRechercheKanban, actionSaisirCandidat } from "@/app/(app)/recrutement/actions";
import { modelesEtape } from "@/lib/recrutement/modeles-messages";
import { Badge, Banniere, Bouton, BoutonIcone, Champ, EnTetePage, EtatVide, LienBouton, Selecteur, Tableau, ZoneTexte } from "@/components/ui/base";
import BoutonExport from "@/components/ui/BoutonExport";
import BulleInterne from "./BulleInterne";
import { FormulaireEntretien } from "./PlanificationEntretien";
import { FenetreConfirmation, PanneauLateral, Toast } from "@/components/ui/interactifs";
import { EXPORT } from "@/lib/libelles";
import FiltreReponses, { type SelectionReponses, versDemandeReponses } from "./FiltreReponses";
import type { QuestionOffre } from "@/lib/recrutement/questions-offre";
import FiltresRecherche, { type OptionFiltre } from "./FiltresRecherche";
import { annonceColonne, LIBELLES_FILTRES, titreColonne, UNITE_CANDIDATURE } from "@/lib/recrutement/filtre-libelles";
import { depuisParametres, etatDepuisDemande, type DemandeFiltre } from "@/lib/recrutement/filtre-codes";
import { candidaturesAClore, type CandidatureAClore } from "@/lib/recrutement/cloture";
import type { CarteVue, KanbanVue } from "@/lib/recrutement/candidats";
import { avertissementJour, COLONNES, dateFr, mentionEtape, mouvementsPossibles, MOTIFS_REFUS, MOTIF_A_PRECISER, SEUILS_ETAPE, SOURCES, SOURCES_SAISIE, type Colonne } from "@/lib/recrutement/regles";
import { LIBELLE_NIVEAU, niveauCorrespondance } from "@/lib/recrutement/correspondance";
import TriNouveaux from "./TriNouveaux";
import MotifParDefaut, { useMotifDefautInitial } from "./MotifParDefaut";
import PropositionsVivier from "./PropositionsVivier";
import type { PropositionVivier } from "@/lib/recrutement/vivier-propositions";
import PanneauParcours from "./PanneauParcours";
import CoutOffre from "./CoutOffre";
import { libelleCanal } from "@/lib/recrutement/canaux-regles";
import { libelleEtapeEntretien } from "@/lib/recrutement/parcours-regles";
import PanneauCandidat from "./PanneauCandidat";
import { prechargerFiche } from "./prechargement-fiche";
import s from "./recrutement.module.css";

/** RG-FIL-16 point 9 : consigne sous le champ des compétences (candidature et vivier). */
export const CONSIGNE_COMPETENCES = "Indique des compétences professionnelles. Pas d'information de santé, de handicap, de grossesse, d'opinion, de syndicat ou de vie privée.";
const ERREUR_RESEAU = "Je n'ai pas pu déplacer la candidature : elle est restée à sa place. Vérifie ta connexion, puis réessaie.";

/** D-197 : un seul tableau, toutes les étapes visibles (fin des vues « Tri » / « Suivi » du D-175 : trop de clics). */
export const COLONNES_KANBAN: readonly Colonne[] = ["Nouveau", "Présélectionné", "Entretien planifié", "Offre envoyée", "Refusé"];
/** D-641 : défilement automatique en continu pendant le glisser. La vitesse croît à l'approche du bord (horizontal : bords du tableau ; vertical : fenêtre) et continue même si la souris ne bouge plus. */
function useDefilementPendantGlisser(zoneRef: React.RefObject<HTMLElement | null>, actif: boolean) {
  useEffect(() => {
    if (!actif) return;
    const pointeur = { x: -1, y: -1, glisse: false };
    let image = 0;
    const BORD = 140, VITESSE_MAX = 32;
    const vitesse = (pos: number, debut: number, fin: number) => {
      if (pos > fin - BORD) return Math.ceil(Math.min(1, (pos - (fin - BORD)) / BORD) * VITESSE_MAX);
      if (pos < debut + BORD) return -Math.ceil(Math.min(1, (debut + BORD - pos) / BORD) * VITESSE_MAX);
      return 0;
    };
    const boucle = () => {
      if (!pointeur.glisse) { image = 0; return; }
      const zone = zoneRef.current;
      if (zone) {
        const r = zone.getBoundingClientRect();
        // le défilement horizontal ne joue que si le curseur est à la hauteur du tableau
        // D-670 : les bords utiles sont ceux de la partie VISIBLE du tableau (s'il dépasse de la fenêtre, ses bords réels sont hors écran et la zone de défilement n'était jamais atteinte)
        if (pointeur.y >= r.top - 40 && pointeur.y <= r.bottom + 40) {
          const v = vitesse(pointeur.x, Math.max(r.left, 0), Math.min(r.right, window.innerWidth));
          if (v) { const avant = zone.scrollLeft; zone.scrollLeft += v; if (zone.scrollLeft === avant) window.scrollBy(v, 0); }
        }
      }
      const v = vitesse(pointeur.y, 0, window.innerHeight);
      if (v) window.scrollBy(0, v);
      image = requestAnimationFrame(boucle);
    };
    const debut = () => { pointeur.glisse = true; if (!image) image = requestAnimationFrame(boucle); };
    const fin = () => { pointeur.glisse = false; };
    const suivre = (e: DragEvent) => { pointeur.x = e.clientX; pointeur.y = e.clientY; };
    document.addEventListener("dragstart", debut);
    document.addEventListener("dragover", suivre);
    document.addEventListener("dragend", fin);
    document.addEventListener("drop", fin);
    return () => { fin(); if (image) cancelAnimationFrame(image); document.removeEventListener("dragstart", debut); document.removeEventListener("dragover", suivre); document.removeEventListener("dragend", fin); document.removeEventListener("drop", fin); };
  }, [zoneRef, actif]);
}

const SOURCES_FILTRE: OptionFiltre[] = SOURCES.map((x) => ({ valeur: x, libelle: x }));
const TRIS_KANBAN: OptionFiltre[] = [{ valeur: "nom", libelle: "Par date de candidature, puis par nom" }];

export default function KanbanClient({ kanban, moi = 0, vue = "rh", adresse = {}, propositions = [], demandeId = null, questions = [], cout = null, canaux = [] }: { kanban: KanbanVue; demandeId?: string | null; /** D-564 : coût de diffusion (RH), canaux de diffusion, mails proposés pour cette offre (RH) et mode d'envoi. */ cout?: number | null; canaux?: string[]; /** D-403 : questions de l'offre (filtre sur les réponses). */ questions?: QuestionOffre[]; propositions?: PropositionVivier[]; moi?: number; vue?: string; adresse?: Record<string, string | string[] | undefined> }) {
  const routeur = useRouter();
  // D-381 : le manager consulte seulement (le RH trie, présélectionne et planifie) ; le serveur refuse aussi ces actions
  const { offre, estRh } = kanban;
  const ouverte = kanban.ouverte && estRh;
  // D-382 : favoris du manager (étoile pour lui, badge pour le RH)
  const [favLocal, setFavLocal] = useState<Record<string, boolean>>({});
  const estFavori = (c: { id: string; favori?: boolean }) => favLocal[c.id] ?? !!c.favori;
  const [menu, setMenu] = useState<string | null>(null);
  const zoneKanban = useRef<HTMLDivElement>(null);
  useDefilementPendantGlisser(zoneKanban, true);
  // D-564 : les aides secondaires de l'offre s'ouvrent à la demande (plus de bandeaux dans la page)
  const [panneau, setPanneau] = useState<"vivier" | "offre" | null>(null);
  const [toast, setToast] = useState<{ type: "succes" | "erreur" | "info"; actualiser?: boolean; texte: string; lien?: { href: string; texte: string }; planifier?: CarteVue; modeles?: CarteVue } | null>(null);
  const [annonce, setAnnonce] = useState("");
  const [survol, setSurvol] = useState<string | null>(null);
  const [refus, setRefus] = useState<CarteVue | null>(null);
  const [integre, setIntegre] = useState<CarteVue | null>(null);
  const [saisie, setSaisie] = useState(false);
  // D-158 : bouton « Planifier un entretien » sur les cartes « Présélectionné » : ouvre directement le formulaire d'entretien
  const [planification, setPlanification] = useState<CarteVue | null>(null);
  // D-180 : déplacement vers « Entretien planifié » sans entretien : le formulaire s'ouvre tout de suite, puis la carte est déplacée après la planification
  const [deplacerApres, setDeplacerApres] = useState(false);
  const [fiche, setFiche] = useState<{ carte: CarteVue; onglet?: "candidature" | "notes" | "historique" } | null>(null);
  const [occupe, setOccupe] = useState(false);
  // D-236 (R7) : sélection multiple : refus groupé avec un motif commun (le serveur revérifie chaque déplacement)
  const [selection, setSelection] = useState<Set<string>>(new Set());
  const [refusGroupe, setRefusGroupe] = useState(false);
  const [comparaison, setComparaison] = useState(false);
  // D-350 : sous 900 px, une étape à la fois (sélecteur) au lieu de 5 colonnes à faire défiler ; sans effet sur grand écran
  // D-390 : sur téléphone, on ouvre la première étape qui contient une candidature (Nouveau vide + une carte plus loin = pas d'écran « vide » trompeur)
  const [etapeMobile, setEtapeMobile] = useState<Colonne>(() => COLONNES_KANBAN.find((c) => kanban.cartes.some((x) => x.colonne === c)) ?? COLONNES_KANBAN[0]);
  const nouveauxSel = kanban.cartes.filter((x) => selection.has(x.id) && x.colonne === "Nouveau");
  /** D-312 : « Présélectionner » la sélection ; ok = nombre de cartes passées. */
  async function presélectionnerSelection() {
    let ok = 0;
    for (const c of nouveauxSel) if (await envoyer(c, "Présélectionné")) ok += 1;
    setSelection(new Set());
    setToast(ok === nouveauxSel.length ? { type: "succes", texte: ok === 1 ? "1 candidature est présélectionnée." : `${ok} candidatures sont présélectionnées.` } : { type: "erreur", texte: `${ok} candidature(s) présélectionnée(s) sur ${nouveauxSel.length} : vérifie les autres.` });
  }
  /** D-671 : déplacement groupé ; chaque carte passe par la même action serveur que le glisser (droits, historique, soldes relus). */
  async function deplacerSelection(vers: Colonne) {
    const cibles = kanban.cartes.filter((x) => selection.has(x.id) && x.colonne !== vers);
    let ok = 0;
    for (const c of cibles) if (await envoyer(c, vers)) ok += 1;
    setSelection(new Set());
    setToast(ok === cibles.length ? { type: "succes", texte: ok === 1 ? `1 candidature est passée en « ${vers} ».` : `${ok} candidatures sont passées en « ${vers} ».` } : { type: "erreur", texte: `${ok} candidature(s) déplacée(s) sur ${cibles.length} : les autres ne peuvent pas aller en « ${vers} » depuis leur étape.` });
  }
  /** D-312 : accusé de réception (modèle RG-REC-120, texte inchangé, signé à l'envoi) à chaque candidat de « Nouveau » de la sélection. */
  async function accuserSelection() {
    setOccupe(true);
    let ok = 0; let sansAdresse = 0;
    for (const c of nouveauxSel) {
      const m = modelesEtape("Nouveau", { prenom: c.prenom, nom: c.nom, poste: offre.intitule, entretien: null, delaiReponse: null }).find((x) => x.id === "accuse");
      if (!m) continue;
      try {
        const r = await actionEnvoyerMessageCandidat(c.id, "accuse", m.texte);
        if ("statut" in r && r.statut === "ok") ok += 1; else sansAdresse += 1;
      } catch { sansAdresse += 1; }
    }
    setOccupe(false); setSelection(new Set());
    setToast(sansAdresse === 0 ? { type: "succes", texte: ok === 1 ? "1 accusé de réception est envoyé." : `${ok} accusés de réception sont envoyés.` } : { type: "erreur", texte: `${ok} accusé(s) envoyé(s) sur ${nouveauxSel.length} : les autres candidats n'ont pas d'adresse valable ou l'envoi a échoué.` });
    routeur.refresh();
  }
  const basculer = (id: string) => setSelection((x) => { const n = new Set(x); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  // D-179 : mode tri des nouveaux : les candidatures « Nouveau » s'ouvrent une à une (ordre du tableau, jamais classées par pourcentage)
  /** D-232 : `reportes` = candidatures reportées (« Reporter ») : elles ne reviennent pas dans la boucle, on les revoit à la demande à la fin du tri. */
  const [tri, setTri] = useState<{ ids: string[]; pos: number; etape: "Nouveau" | "Présélectionné"; reportes: string[] } | null>(null);
  const [triPlanif, setTriPlanif] = useState(false);
  // D-188 : « Je préciserai le motif plus tard » : coché une fois, il le reste (mémorisé sur cet appareil) ; décochable à tout moment
  const [motifPlusTard, setMotifPlusTardEtat] = useState(false);
  const [motifTri, setMotifTri] = useState("");
  useMotifDefautInitial(motifTri, setMotifTri);
  const [erreurMotifTri, setErreurMotifTri] = useState<string | null>(null);
  useEffect(() => { try { setMotifPlusTardEtat(localStorage.getItem("jules-motif-plus-tard") === "1"); } catch { /* stockage indisponible : la case reste décochée */ } }, []);
  // D-278 : « ?fiche=<id> » (lien de « Mon pipeline ») ouvre la fiche de cette candidature si elle est dans ce tableau (le serveur a déjà filtré les cartes)
  useEffect(() => {
    const id = typeof adresse.fiche === "string" ? adresse.fiche : null;
    const c = id ? kanban.cartes.find((x) => x.id === id) : undefined;
    if (c) setFiche({ carte: c });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // D-346 : la fiche ouverte a une adresse (?fiche=<id>) : Précédent la ferme, le rechargement la rouvre, le lien se partage.
  // Passer d'un candidat à l'autre remplace l'entrée d'historique ; ouvrir une fiche en ajoute une ; la fermer revient en arrière.
  const ficheId = fiche?.carte.id ?? null;
  useEffect(() => {
    const url = new URL(window.location.href);
    const courant = url.searchParams.get("fiche");
    if (ficheId && courant !== ficheId) {
      url.searchParams.set("fiche", ficheId);
      const etat = { ...(window.history.state ?? {}), jFiche: true };
      if (courant) window.history.replaceState(etat, "", url); else window.history.pushState(etat, "", url);
    } else if (!ficheId && courant) {
      if (window.history.state?.jFiche) window.history.back();
      else { url.searchParams.delete("fiche"); window.history.replaceState(window.history.state, "", url); }
    }
  }, [ficheId]);
  useEffect(() => {
    const surPopstate = () => {
      const id = new URL(window.location.href).searchParams.get("fiche");
      if (!id) { setFiche(null); return; }
      const c = kanban.cartes.find((x) => x.id === id);
      if (c) setFiche((f) => (f?.carte.id === id ? f : { carte: c }));
    };
    window.addEventListener("popstate", surPopstate);
    return () => window.removeEventListener("popstate", surPopstate);
  }, [kanban.cartes]);
  const changerMotifPlusTard = (b: boolean) => { setMotifPlusTardEtat(b); try { localStorage.setItem("jules-motif-plus-tard", b ? "1" : "0"); } catch { /* sans effet */ } };
  // D-175 : deux vues du même tableau (« Tri » : Nouveau → Présélectionné → Refusé ; « Suivi » : Présélectionné → Entretien planifié → Offre envoyée → Refusé) ; plus de colonne « Intégré »
  const fermerToast = useCallback(() => setToast(null), []);

  // Filtres (RG-FIL-07) : le serveur ne renvoie que les identifiants des cartes retenues ; les colonnes restent toutes affichées, les cartes non retenues sont masquées.
  const [retenus, setRetenus] = useState<Set<string> | null>(null);
  const [epinglees, setEpinglees] = useState<Set<string>>(new Set());
  const [messageFiltre, setMessageFiltre] = useState<string | null>(null);
  const [erreurFiltre, setErreurFiltre] = useState(false);
  const [chargementFiltre, setChargementFiltre] = useState(false);
  const demandeFiltre = useRef<DemandeFiltre>({});
  // D-403 : filtre sur les réponses aux questions à choix, combiné aux autres filtres
  const [selReponses, setSelReponses] = useState<SelectionReponses>({});
  const selReponsesRef = useRef<SelectionReponses>({});
  const rangFiltre = useRef(0);
  const filtreActif = retenus !== null;

  const chercher = useCallback(async (dBrute: DemandeFiltre): Promise<Set<string> | null> => {
    const rep = versDemandeReponses(selReponsesRef.current);
    const d: DemandeFiltre = rep.length ? { ...dBrute, reponses: rep } : dBrute;
    demandeFiltre.current = d;
    const mon = ++rangFiltre.current;
    if (Object.keys(d).length === 0) { setRetenus(null); setMessageFiltre(null); setErreurFiltre(false); setEpinglees(new Set()); return null; }
    setChargementFiltre(true);
    try {
      const r = await actionRechercheKanban(offre.id, d);
      if (mon !== rangFiltre.current) return null;
      if (r.statut === "session") { window.location.assign("/connexion"); return null; }
      if (r.statut === "ok") { const e = new Set(r.retenus); setRetenus(e); setMessageFiltre(null); setErreurFiltre(false); setEpinglees(new Set()); return e; }
      if (r.statut === "echec") setMessageFiltre(r.message);
      else setErreurFiltre(true); // « refuse » ou panne : la liste n'est pas filtrée sur une réponse qu'on n'a pas
    } catch { if (mon === rangFiltre.current) setErreurFiltre(true); }
    finally { if (mon === rangFiltre.current) setChargementFiltre(false); }
    return null;
  }, [offre.id]);

  // D-425 : « Favoris du manager » : n'affiche que les cartes marquées par le manager de l'offre (combiné aux filtres)
  const [seulementFavoris, setSeulementFavoris] = useState(false);
  // D-670 (maquette v2) : filtres rapides en pastilles, combinés aux autres filtres (aucun appel serveur : lecture des cartes déjà reçues)
  // D-671 (spec UX 19/12, critère 16) : filtres rapides et tri conservés dans l'adresse (rechargement, retour depuis une fiche, lien partagé)
  const param = (k: string) => (typeof adresse[k] === "string" ? (adresse[k] as string) : "");
  const [rapideSansAction, setRapideSansAction] = useState(param("sans") === "1");
  const [rapideScore, setRapideScore] = useState(param("score") === "1");
  const [rapideSource, setRapideSource] = useState<string | null>(param("src") || null);
  const [rapideDoublons, setRapideDoublons] = useState(param("dbl") === "1");
  const [affichageListe, setAffichageListe] = useState(param("affichage") === "liste");
  const [ordre, setOrdre] = useState<"" | "anciennete" | "date" | "score">((["anciennete", "date", "score"] as const).find((x) => x === param("tri")) ?? "");
  useEffect(() => {
    const url = new URL(window.location.href);
    const poser = (k: string, v: string | null) => { if (v) url.searchParams.set(k, v); else url.searchParams.delete(k); };
    poser("sans", rapideSansAction ? "1" : null); poser("score", rapideScore ? "1" : null); poser("src", rapideSource); poser("tri", ordre || null); poser("dbl", rapideDoublons ? "1" : null); poser("affichage", affichageListe ? "liste" : null);
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, "", url);
  }, [rapideSansAction, rapideScore, rapideSource, ordre, rapideDoublons, affichageListe]);
  /** D-671 : tri choisi par la personne (jamais automatique) ; sans choix, l'ordre du serveur est conservé. */
  const classer = (l: CarteVue[]) => (ordre === "" ? l : [...l].sort((a, b) => ordre === "anciennete" ? (b.joursEtape ?? -1) - (a.joursEtape ?? -1) : ordre === "date" ? b.dateCandidature.localeCompare(a.dateCandidature) : (b.correspondance ?? -1) - (a.correspondance ?? -1)));
  const SEUIL_SANS_ACTION = 7;
  const enEtapeActive = (x: CarteVue) => SEUILS_ETAPE[x.colonne] !== undefined && typeof x.joursEtape === "number";
  const sansAction = (x: CarteVue) => enEtapeActive(x) && (x.joursEtape ?? 0) >= SEUIL_SANS_ACTION;
  const sourcesPresentes = [...new Set(kanban.cartes.map((x) => x.source))].slice(0, 4);
  const visible = (x: CarteVue) => (retenus === null || retenus.has(x.id) || epinglees.has(x.id)) && (!seulementFavoris || estFavori(x))
    && (!rapideSansAction || sansAction(x)) && (!rapideScore || (typeof x.correspondance === "number" && x.correspondance >= 70)) && (rapideSource === null || x.source === rapideSource) && (!rapideDoublons || !!x.doublon);
  const nbDoublons = kanban.cartes.filter((x) => x.doublon).length;
  const nbSansAction = kanban.cartes.filter(sansAction).length;
  const nbStagnantes = kanban.cartes.filter((x) => enEtapeActive(x) && (x.joursEtape ?? 0) >= 5).length;
  /** D-670 : temps moyen dans l'étape et nombre de candidatures en retard (au-delà du seuil indicatif RG-REC-116), par colonne. */
  const statColonne = (cartesCol: CarteVue[], col: Colonne) => {
    const seuil = SEUILS_ETAPE[col];
    const avecJours = cartesCol.filter((x) => typeof x.joursEtape === "number");
    if (seuil === undefined || avecJours.length === 0) return null;
    const moy = Math.round(avecJours.reduce((n, x) => n + (x.joursEtape ?? 0), 0) / avecJours.length);
    return { moy, seuil, retard: avecJours.filter((x) => (x.joursEtape ?? 0) > seuil).length };
  };
  useEffect(() => {
    if (selection.size === 0) return;
    const echap = (e: KeyboardEvent) => { if (e.key === "Escape" && !document.querySelector('[aria-modal="true"]')) setSelection(new Set()); };
    document.addEventListener("keydown", echap);
    return () => document.removeEventListener("keydown", echap);
  }, [selection.size]);
  const parColonne = (c: Colonne) => kanban.cartes.filter((x) => x.colonne === c && visible(x));
  /** D-279 : précédent / suivant dans l'ordre visuel du tableau (colonnes de gauche à droite, cartes de haut en bas), filtres compris. */
  const navigationFiche = (id: string) => {
    const ordre = COLONNES_KANBAN.flatMap((c) => parColonne(c));
    const i = ordre.findIndex((x) => x.id === id);
    if (i < 0) return undefined;
    const aller = (j: number) => { const c = ordre[j]; if (c) setFiche({ carte: c }); };
    return { position: i + 1, total: ordre.length, precedent: i > 0 ? () => aller(i - 1) : null, suivant: i < ordre.length - 1 ? () => aller(i + 1) : null, voisins: [ordre[i - 1]?.id, ordre[i + 1]?.id].filter((x): x is string => !!x) };
  };
  /** D-491 (RG-REC-161) : « Entretien planifié » se découpe en une colonne par étape du parcours (4 colonnes de base fixes + étapes ajoutées par le RH). */
  const etapesParcours = kanban.etapesEntretien ?? ["Entretien"];
  const colonnesVisuelles = COLONNES_KANBAN.flatMap((c) => c === "Entretien planifié" && etapesParcours.length > 1 ? etapesParcours.map((t, i) => ({ cle: `${c}#${i + 1}`, col: c, etape: i + 1, titre: t })) : [{ cle: c as string, col: c, etape: 0, titre: c as string }]);
  const dansColonne = (x: CarteVue, d: { col: Colonne; etape: number }) => x.colonne === d.col && (!d.etape || (x.etapeEntretien ?? 1) === d.etape);
  /** Dépôt d'une carte sur une colonne visuelle : déplacement de colonne, puis choix de l'étape du parcours si besoin. */
  async function deposer(c: CarteVue, d: { col: Colonne; etape: number }) {
    if (!d.etape) { demander(c, d.col); return; }
    if (c.colonne === "Entretien planifié") { if ((c.etapeEntretien ?? 1) !== d.etape) { const r = await actionChangerEtapeEntretien(c.id, d.etape).catch(() => null); if (r && "statut" in r && r.statut === "ok") routeur.refresh(); else setToast({ type: "erreur", texte: r && "statut" in r && r.statut === "echec" ? r.message : ERREUR_RESEAU }); } return; }
    const ok = await envoyer(c, "Entretien planifié");
    if (ok && d.etape > 1) { await actionChangerEtapeEntretien(c.id, d.etape).catch(() => null); routeur.refresh(); }
  }
  const totalColonne = (c: Colonne) => kanban.cartes.filter((x) => x.colonne === c).length;
  const retenuesColonne = (c: Colonne) => kanban.cartes.filter((x) => x.colonne === c && retenus !== null && retenus.has(x.id)).length;

  async function envoyer(carte: CarteVue, vers: Colonne, extra: { motif?: string; commentaire?: string; dateArrivee?: string } = {}) {
    setOccupe(true);
    setMenu(null);
    try {
      const r = await actionDeplacer(carte.id, { depuis: carte.colonne, vers, ...extra });
      if (r.statut === "session") { window.location.assign("/connexion"); return false; }
      if (r.statut === "ok") {
        const nom = `${carte.prenom} ${carte.nom}`;
        if (vers === "Refusé") setToast({ type: "succes", texte: extra.motif === MOTIF_A_PRECISER ? `La candidature de ${nom} est refusée. Le motif est à préciser plus tard (voir « Motif à préciser » dans la colonne Refusé).` : `La candidature de ${nom} est refusée. Le motif est enregistré dans l'historique.`, modeles: { ...carte, colonne: "Refusé" } });
        // D-299 : candidat externe (RH) → enchaînement direct sur la création de la fiche et du compte, sans chercher le bouton
        else if (vers === "Intégré" && estRh && r.onboarding && carte.source !== "Interne") routeur.push(`/onboarding/${r.onboarding}/creer`);
        else if (vers === "Intégré") setToast({ type: "succes", texte: `C'est fait ! ${nom} est intégré(e). L'offre est pourvue${estRh ? " et sa fiche d'onboarding est prête" : ""}.`, lien: estRh && r.onboarding ? { href: `/onboarding/${r.onboarding}`, texte: "Ouvrir la fiche d'onboarding" } : undefined });
        else {
          const recul = COLONNES.indexOf(vers) < COLONNES.indexOf(carte.colonne);
          setToast({ type: "succes", texte: recul ? `La candidature de ${nom} est revenue en « ${vers} ».` : `La candidature de ${nom} est passée en « ${vers} ».` });
        }
        setAnnonce(`${nom} déplacé(e) vers ${vers}.`);
        routeur.refresh();
        if (retenus !== null) {
          // RG-FIL-07 point 3 : une carte déplacée qui ne correspond plus au filtre reste visible jusqu'à l'actualisation, avec une étiquette.
          const apres = await chercher(demandeFiltre.current);
          if (apres && !apres.has(carte.id)) {
            setEpinglees(new Set([...epinglees, carte.id]));
            setToast({ type: "info", texte: `${nom} est passée en « ${vers} ». Elle ne correspond plus à ton filtre ; elle reste affichée jusqu'à l'actualisation.`, actualiser: true });
          }
        }
        return true;
      }
      if (r.statut === "echec" && r.code === "REC_ENTRETIEN_REQUIS" && vers === "Entretien planifié") {
        setDeplacerApres(true);
        setPlanification(carte);
        return false;
      }
      if (r.statut === "echec") {
        setToast({ type: "erreur", texte: r.message, planifier: r.code === "REC_ENTRETIEN_REQUIS" || r.code === "REC_ENTRETIEN_A_VENIR" ? carte : undefined });
        if (r.code === "REC_DEPLACEE") routeur.refresh();
        return false;
      }
      setToast({ type: "erreur", texte: r.statut === "refuse" ? "Oups, cette action n'est pas pour toi." : ERREUR_RESEAU });
      return false;
    } catch {
      setToast({ type: "erreur", texte: ERREUR_RESEAU });
      return false;
    } finally {
      setOccupe(false);
    }
  }

  /** D-188 : les CV pas encore lus sont analysés avant d'ouvrir le tri (au mieux : un échec n'empêche pas de trier). */
  async function entrerTri(ids: string[], etape: "Nouveau" | "Présélectionné" = "Nouveau") {
    setTriPlanif(false);
    setTri({ ids, pos: 0, etape, reportes: [] }); // ouverture immédiate : l'analyse des CV se fait en arrière-plan
  }

  // D-630 : « Trier » depuis le bloc « À faire » ouvre l'offre avec l'écran de tri déjà ouvert (?tri=nouveau)
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("tri") !== "nouveau") return;
    url.searchParams.delete("tri");
    window.history.replaceState(window.history.state, "", url);
    const ids = kanban.cartes.filter((x) => x.colonne === "Nouveau").map((x) => x.id);
    if (ouverte && estRh && ids.length) void entrerTri(ids, "Nouveau");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // D-197 : analyse des CV pas encore lus, en arrière-plan à l'ouverture du tableau ; le tableau se rafraîchit seulement si quelque chose a été analysé
  useEffect(() => {
    if (kanban.cartes.length === 0) return;
    let actif = true;
    actionAnalyserOffre(offre.id).then((r) => { if (actif && "analyses" in r && r.analyses > 0) routeur.refresh(); }).catch(() => { /* sans effet */ });
    return () => { actif = false; };
  }, [offre.id]); // eslint-disable-line react-hooks/exhaustive-deps

  /** D-197 : une candidature triée (présélectionnée ou refusée) quitte aussitôt la file ; à la fin, le tri se termine. */
  function triRetirer(id: string) {
    setTri((t) => {
      if (!t) return null;
      const ids = t.ids.filter((x) => x !== id);
      if (ids.length === 0 && t.reportes.length > 0) return { ...t, ids, pos: 0 }; // écran de fin : il reste des candidatures reportées
      if (ids.length === 0) {
        setToast({ type: "succes", texte: t.etape === "Présélectionné" ? "Tri terminé : toutes les candidatures présélectionnées ont été passées en revue." : "Tri terminé : toutes les nouvelles candidatures ont été passées en revue." });
        routeur.refresh();
        return null;
      }
      return { ...t, ids, pos: Math.min(t.pos, ids.length - 1) };
    });
    setErreurMotifTri(null);
  }
  /** « Reporter » : la candidature est mise de côté (elle garde son étape) et ne revient pas dans la boucle ; on la revoit à la fin, sur demande. */
  function triReporter(id: string) {
    setTri((t) => {
      if (!t) return null;
      const ids = t.ids.filter((x) => x !== id);
      return { ...t, ids, reportes: t.reportes.includes(id) ? t.reportes : [...t.reportes, id], pos: Math.max(0, Math.min(t.pos, ids.length - 1)) };
    });
    setErreurMotifTri(null);
  }
  const triSuivant = () => { if (tri) triRetirer(tri.ids[tri.pos]); };
  const actionsTri = useRef<{ pre: () => void; ref: () => void; passer: () => void } | null>(null);
  useEffect(() => {
    if (!tri) return;
    const touche = (e: KeyboardEvent) => {
      const cible = e.target as HTMLElement | null;
      if (refus || occupe || e.metaKey || e.ctrlKey || e.altKey) return;
      if (cible && (["INPUT", "TEXTAREA", "SELECT"].includes(cible.tagName) || cible.isContentEditable)) return;
      if (document.querySelector('[aria-modal="true"] [aria-modal="true"]')) return;
      if (e.key === "ArrowRight") { e.preventDefault(); actionsTri.current?.pre(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); actionsTri.current?.ref(); }
      else if (e.key === "ArrowDown") { e.preventDefault(); actionsTri.current?.passer(); }
    };
    document.addEventListener("keydown", touche);
    return () => document.removeEventListener("keydown", touche);
  }, [tri, refus, occupe]);

  function demander(carte: CarteVue, vers: Colonne) {
    if (vers === carte.colonne) return;
    if (vers === "Refusé") setRefus(carte);
    else if (vers === "Intégré") setIntegre(carte);
    else envoyer(carte, vers);
  }

  const nbInternes = kanban.cartes.filter((c) => c.source === "Interne").length; // M-INT-26 : phrase fixe, le nombre seul change, aucune IA
  return (
    <div className={s.pile}>
      <EnTetePage
        compact
        retour={{ href: "/recrutement", className: "lien-autonome", libelle: "Retour aux offres" }}
        titre={offre.intitule}
        meta={[offre.numero, offre.typeContrat, offre.niveau, kanban.cartes.length === 1 ? "1 candidature" : `${kanban.cartes.length} candidatures`].filter(Boolean).join(" · ")}
        compteur={offre.clotureDepassee || (ouverte && estRh && propositions.length > 0) ? (
          <>
            {offre.clotureDepassee && <Badge statut="attention">Clôture dépassée</Badge>}
            {/* D-309 (lot C, point 22) : les propositions du vivier visibles dès l'en-tête, lien vers la section en bas du tableau */}
            {ouverte && estRh && propositions.length > 0 && <button type="button" className="lien-autonome" aria-haspopup="dialog" onClick={() => setPanneau("vivier")}><Badge statut="information">{propositions.length > 1 ? `${propositions.length} profils du vivier` : "1 profil du vivier"}</Badge></button>}
          </>
        ) : undefined}
        actions={(
          <>
            <BoutonExport
              e={{
                tableau: "candidats", titre: "candidats de l'offre", offreId: offre.id, messagePret: "nombre", libelleAccessible: EXPORT.accessibleCandidats, texteVide: EXPORT.videCandidats,
                // ANO-EX-06 : la liste des candidats ne contient ni salaire ni date de naissance : la phrase M-EXP-11 n'y a pas de sens
                avertissements: [EXPORT.candidats],
              }}
              colonnes={["offre", "nom", "prenom", "etape", "candidature", "source"]} filtres={{}} tri={null} nbLignes={kanban.cartes.length}
            />
            {/* D-630 : « Gérer l'offre » ouvre directement le formulaire de modification (coût et parcours s'y trouvent) */}
            {estRh && !kanban.autrui && (offre.statut === "publiee" || offre.statut === "brouillon") && <LienBouton href={`/recrutement/offres/${offre.id}/modifier`} variante="secondaire">Gérer l&apos;offre</LienBouton>}
            {(estRh ? !(!kanban.autrui && (offre.statut === "publiee" || offre.statut === "brouillon")) : !!demandeId) && <Bouton variante="secondaire" aria-haspopup="dialog" onClick={() => setPanneau("offre")}>{estRh ? "Gérer l'offre" : "Demande d'origine"}</Bouton>}
            {ouverte && estRh && <Bouton icone="ajouter" onClick={() => setSaisie(true)}>Ajouter un candidat</Bouton>}
          </>
        )}
      />
      {!ouverte && <Banniere statut="info"><p>{!estRh ? "Tu consultes les candidatures de ton offre : le service RH fait le tri et planifie les entretiens, tu peux ouvrir chaque fiche." : kanban.autrui ? "Cette offre est gérée par une autre personne du service RH : tu peux consulter le tableau et les fiches, pas les modifier." : offre.statut === "brouillon" ? "Cette offre est un brouillon : elle n'est pas encore publiée, donc aucune candidature ne peut arriver. Publie-la pour ouvrir le tableau." : `Cette offre est ${offre.statut === "pourvue" ? "pourvue" : "annulée"} : le tableau est en lecture seule.`}</p></Banniere>}
      {offre.clotureDepassee && <Banniere statut="attention"><p>La date de clôture est dépassée ({offre.dateCloture ? dateFr(offre.dateCloture) : ""}). Tu peux saisir une candidature, mais pense à prolonger l'offre ou à l'annuler.</p></Banniere>}
      {/* État vide plein : une seule fois, en haut ; les colonnes gardent une ligne discrète */}
      {kanban.cartes.length === 0 && <EtatVide titre={`Aucune candidature pour le moment.${ouverte && estRh ? " Ajoute la première avec « Ajouter un candidat »." : ""}`} />}
      {toast && (
        <Toast type={toast.type} onFermer={fermerToast}>
          {toast.texte} {toast.lien && <Link href={toast.lien.href}>{toast.lien.texte}</Link>}
          {toast.modeles && <Bouton variante="secondaire" compact onClick={() => { const c = toast.modeles!; setToast(null); setFiche({ carte: c }); }}>Voir les messages de refus</Bouton>}
          {toast.actualiser && <Bouton variante="secondaire" compact onClick={() => { setToast(null); setEpinglees(new Set()); chercher(demandeFiltre.current); routeur.refresh(); }}>Actualiser la liste</Bouton>}
          {toast.planifier && <Bouton variante="secondaire" compact onClick={() => { const c = toast.planifier!; setToast(null); setFiche({ carte: c }); }}>Ouvrir la fiche (entretiens)</Bouton>}
        </Toast>
      )}
      <p className={s.annonce} role="status" aria-live="polite">{annonce}</p>
      {kanban.cartes.length > 0 && (
        <FiltresRecherche
          sansConsigne cleSession={`jules-fil-kanban-${offre.id}`} utilisateur={moi} vue={vue} initial={etatDepuisDemande(depuisParametres(adresse))} serveurAJour={false}
          filtres={{ source: SOURCES_FILTRE, date: true }} tris={TRIS_KANBAN} unite={UNITE_CANDIDATURE}
          boutonsSupplementaires={kanban.cartes.some((x) => estFavori(x)) ? (
            /* D-426 : même ligne et même style que Source et Date de candidature ; coche quand le filtre est actif */
            <Bouton variante="secondaire" icone={seulementFavoris ? "coche" : undefined} aria-pressed={seulementFavoris} onClick={() => setSeulementFavoris((v) => !v)}>
              {estRh ? "Favoris du manager" : "Mes favoris"} ({kanban.cartes.filter((x) => estFavori(x)).length})
            </Bouton>
          ) : undefined}
          n={retenus ? retenus.size : kanban.cartes.length} m={kanban.cartes.length} chargement={chargementFiltre} message={messageFiltre} erreurServeur={erreurFiltre}
          onChange={(d) => { chercher(d); }} onReessayer={() => chercher(demandeFiltre.current)} libelleVide={LIBELLES_FILTRES.videCandidatures}
        />
      )}
      {kanban.cartes.length > 0 && (
        <div className={s.filtresRapides} role="group" aria-label="Filtres rapides">
          <button type="button" className={s.pastilleFiltre} aria-pressed={rapideSansAction} onClick={() => setRapideSansAction((v) => !v)}>Sans action depuis {SEUIL_SANS_ACTION} j<span className={s.pastilleNb}>{nbSansAction}</span></button>
          <button type="button" className={s.pastilleFiltre} aria-pressed={rapideScore} onClick={() => setRapideScore((v) => !v)}>Correspondance ≥ 70 %</button>
          {nbDoublons > 0 && <button type="button" className={s.pastilleFiltre} aria-pressed={rapideDoublons} onClick={() => setRapideDoublons((v) => !v)}>Doublons possibles<span className={s.pastilleNb}>{nbDoublons}</span></button>}
          <span className={s.bascule} role="group" aria-label="Affichage">
            <button type="button" className={s.pastilleFiltre} aria-pressed={!affichageListe} onClick={() => setAffichageListe(false)}>Kanban</button>
            <button type="button" className={s.pastilleFiltre} aria-pressed={affichageListe} onClick={() => setAffichageListe(true)}>Liste</button>
          </span>
          <label className={s.triRapide}>Trier par
            <select value={ordre} onChange={(e) => setOrdre(e.target.value as typeof ordre)}>
              <option value="">Ordre d&apos;arrivée</option><option value="anciennete">Ancienneté dans l&apos;étape ↓</option><option value="date">Date de réception ↓</option><option value="score">Correspondance ↓ (aide, ne décide pas)</option>
            </select>
          </label>
          {sourcesPresentes.length > 1 && sourcesPresentes.map((src) => <button key={src} type="button" className={s.pastilleFiltre} aria-pressed={rapideSource === src} onClick={() => setRapideSource((v) => (v === src ? null : src))}>Source : {src}</button>)}
        </div>
      )}
      {kanban.cartes.length > 0 && questions.some((q) => q.genre !== "texte") && (
        <FiltreReponses questions={questions} selection={selReponses} onChange={(sel) => {
          selReponsesRef.current = sel; setSelReponses(sel);
          const { reponses: _ignore, ...reste } = demandeFiltre.current; void _ignore;
          void chercher(reste);
        }} />
      )}
      {kanban.cartes.filter((x) => x.colonne === "Intégré").map((x) => (
        <Banniere key={x.id} statut="succes"><p><strong>Embauché(e)</strong> : {x.prenom} {x.nom}. Recrutement conclu, l&apos;offre est pourvue.{estRh && <> <Link href="/onboarding">Voir l&apos;onboarding</Link></>}</p></Banniere>
      ))}
      {selection.size > 0 && (
        <div className={s.barreSelection} role="region" aria-label="Actions sur la sélection">
          <span>{selection.size === 1 ? "1 candidature sélectionnée" : `${selection.size} candidatures sélectionnées`}</span>
          {selection.size >= 2 && selection.size <= 4 && <Bouton variante="secondaire" compact onClick={() => setComparaison(true)}>Comparer</Bouton>}
          {/* D-312 (idée 7) : actions groupées sur les candidatures de « Nouveau » de la sélection (le serveur revérifie chaque carte) */}
          {ouverte && nouveauxSel.length > 0 && <Bouton compact enCours={occupe} onClick={() => void presélectionnerSelection()}>{nouveauxSel.length === 1 ? "Présélectionner (1)" : `Présélectionner (${nouveauxSel.length})`}</Bouton>}
          {ouverte && estRh && nouveauxSel.length > 0 && <Bouton variante="secondaire" compact enCours={occupe} onClick={() => void accuserSelection()}>{nouveauxSel.length === 1 ? "Envoyer l'accusé (1)" : `Envoyer l'accusé (${nouveauxSel.length})`}</Bouton>}
          {/* D-671 : « Déplacer vers… » : le serveur revérifie chaque déplacement (une carte qui ne peut pas y aller reste en place, avec son message) */}
          {ouverte && estRh && !kanban.autrui && (
            <label className={s.deplacerGroupe}>Déplacer vers…
              <select value="" disabled={occupe} onChange={(e) => { const vers = e.target.value as Colonne; if (vers) void deplacerSelection(vers); }}>
                <option value="">Choisir</option><option value="Nouveau">Nouveau</option><option value="Présélectionné">Présélectionné</option>
              </select>
            </label>
          )}
          <Bouton variante="refus" compact onClick={() => setRefusGroupe(true)}>Refuser la sélection</Bouton>
          <Bouton variante="secondaire" compact onClick={() => setSelection(new Set())}>Tout désélectionner</Bouton>
        </div>
      )}
      <div className={s.etapeMobile}>
        <Selecteur ordreFixe id="etape-mobile" libelle="Étape affichée" value={etapeMobile} onChange={(e) => setEtapeMobile(e.target.value as Colonne)}>
          {COLONNES_KANBAN.map((c) => <option key={c} value={c}>{`${c} (${retenuesColonne(c) || totalColonne(c)})`}</option>)}
        </Selecteur>
      </div>
      {affichageListe && (
        <Tableau
          legende="Candidatures de l'offre, en liste"
          colonnes={[{ cle: "nom", titre: "Candidat", sansTri: true }, { cle: "etape", titre: "Étape", sansTri: true }, { cle: "source", titre: "Source", sansTri: true }, { cle: "date", titre: "Reçue le", sansTri: true }, { cle: "jours", titre: "Jours dans l'étape", nombre: true, sansTri: true }, { cle: "corr", titre: "Correspondance", nombre: true, sansTri: true }]}
          lignes={classer(kanban.cartes.filter(visible)).map((c) => ({
            cle: c.id,
            cellules: {
              nom: <Bouton variante="discret" compact onClick={() => setFiche({ carte: c })}>{c.prenom} {c.nom}{c.doublon ? " (doublon possible)" : ""}</Bouton>,
              etape: c.colonne, source: c.source, date: dateFr(c.dateCandidature),
              jours: typeof c.joursEtape === "number" ? <span className={s.pastilleJours} data-ton={c.joursEtape <= 3 ? "vert" : c.joursEtape <= 7 ? "ambre" : "rouge"}>{c.joursEtape} j</span> : "—",
              corr: typeof c.correspondance === "number" ? `${c.correspondance} %` : "—",
            },
          }))}
        />
      )}
      <div ref={zoneKanban} className={s.kanban} role="group" aria-label="Colonnes du tableau de candidatures" hidden={affichageListe}>
        {colonnesVisuelles.map((d) => {
          const col = d.col;
          const cartes = classer(kanban.cartes.filter((x) => dansColonne(x, d) && visible(x)));
          const nbTot = kanban.cartes.filter((x) => dansColonne(x, d)).length;
          const nbRet = kanban.cartes.filter((x) => dansColonne(x, d) && retenus !== null && retenus.has(x.id)).length;
          return (
            <div key={d.cle} className={s.colonneEtTri} data-etape-active={col === etapeMobile ? "oui" : "non"}>
            <section
              aria-label={annonceColonne(d.titre, nbRet, nbTot, filtreActif)}
              className={`${s.colonne} ${survol === d.cle ? s.colonneSurvol : ""}`}
              onDragOver={(e) => { if (ouverte) { e.preventDefault(); setSurvol(d.cle); } }}
              onDragLeave={() => setSurvol(null)}
              onDrop={(e) => {
                e.preventDefault(); setSurvol(null);
                const c = kanban.cartes.find((x) => x.id === e.dataTransfer.getData("text/plain"));
                if (c && ouverte) void deposer(c, d);
              }}
            >
              <h3><span>{d.titre}</span><span aria-hidden="true"><Badge statut="neutre" icone={null}>{titreColonne(nbRet, nbTot, filtreActif)}</Badge></span></h3>
              {(() => { const st = statColonne(kanban.cartes.filter((x) => dansColonne(x, d)), col); return st && (
                <p className={s.statColonne}>Temps moyen : {st.moy} j · objectif {st.seuil} j{st.retard > 0 && <span className={s.etapeAttention}>{st.retard} en retard</span>}</p>
              ); })()}
              {/* D-389 : rangée d'actions de hauteur fixe, identique dans toutes les colonnes (boutons « Trier » alignés) */}
              {estRh && <div className={s.actionsColonne} data-actions-colonne="">
{estRh && !kanban.autrui && col === "Refusé" && kanban.cartes.some((x) => x.colonne === "Refusé" && x.motifAPreciser) && <LienBouton href={`/recrutement/offres/${offre.id}/refus`} variante="secondaire" compact aria-label={`Refus à préciser (${kanban.cartes.filter((x) => x.colonne === "Refusé" && x.motifAPreciser).length})`}>À préciser</LienBouton>}
{ouverte && estRh && col === "Nouveau" && kanban.cartes.some((x) => x.colonne === "Nouveau") && <Bouton compact aria-label={`Trier les nouveaux (${kanban.cartes.filter((x) => x.colonne === "Nouveau" && visible(x)).length}), tri à l'aveugle possible`} title="Un candidat à la fois ; « Tri à l'aveugle » masque le nom (D-309)" enCours={occupe} onClick={() => { const ids = kanban.cartes.filter((x) => x.colonne === "Nouveau" && visible(x)).map((x) => x.id); if (ids.length) void entrerTri(ids, "Nouveau"); }}>Trier</Bouton>}
{ouverte && estRh && col === "Présélectionné" && kanban.cartes.some((x) => x.colonne === "Présélectionné") && <Bouton compact aria-label={`Trier les présélectionnés (${kanban.cartes.filter((x) => x.colonne === "Présélectionné" && visible(x)).length})`} variante="secondaire" enCours={occupe} onClick={() => { const ids = kanban.cartes.filter((x) => x.colonne === "Présélectionné" && visible(x)).map((x) => x.id); if (ids.length) void entrerTri(ids, "Présélectionné"); }}>Trier</Bouton>}
              </div>}
              {cartes.length === 0 ? <EtatVide discret icone="personne" titre="Aucune candidature dans cette étape" /> : (
                <ul className={s.cartes}>
                  {cartes.map((c) => {
                    const mouvements = mouvementsPossibles(c.colonne, estRh, ouverte);
                    return (
                      <li
                        key={c.id} className={s.carte} draggable={ouverte && mouvements.length > 0} onDragStart={(e) => e.dataTransfer.setData("text/plain", c.id)}
                        onKeyDown={(e) => { if (e.key === "Escape" && menu === c.id) { setMenu(null); e.currentTarget.querySelector<HTMLElement>("[data-deplacer]")?.focus(); } }}
                      >
                        <div className={s.carteHaut}>
                          {ouverte && estRh && !kanban.autrui && mouvements.some((m) => m.vers === "Refusé") && (
                            <input type="checkbox" className={s.carteCase} checked={selection.has(c.id)} onChange={() => basculer(c.id)} aria-label={`Sélectionner ${c.prenom} ${c.nom}`} />
                          )}
                          <Bouton variante="discret" compact className={s.carteNom} onMouseEnter={() => prechargerFiche(c.id)} onFocus={() => prechargerFiche(c.id)} title={`${c.prenom} ${c.nom}`} onClick={() => setFiche({ carte: c })}><span className={s.carteNomTexte}>{c.prenom} {c.nom}</span></Bouton>
                        {typeof c.correspondance === "number" && ["Nouveau", "Présélectionné"].includes(c.colonne) && (
                                  <span className={s.notifMatch} data-niveau={niveauCorrespondance(c.correspondance)} role="img" title="Correspondance des compétences avec l'offre : une aide, qui ne décide de rien"
                                    aria-label={`Correspondance des compétences avec l'offre : ${c.correspondance} %, ${LIBELLE_NIVEAU[niveauCorrespondance(c.correspondance)]}. Une aide, qui ne décide de rien.`}>{c.correspondance} %</span>
                                )}
                          {mouvements.length > 0 && (
                            <BoutonIcone
                              icone="deplacer" libelle={`Déplacer ${c.prenom} ${c.nom}`} data-deplacer="" className={s.carteDeplacer}
                              aria-expanded={menu === c.id} onClick={() => setMenu(menu === c.id ? null : c.id)} disabled={occupe}
                            />
                          )}
                        </div>
                        {epinglees.has(c.id) && <Badge statut="information">{LIBELLES_FILTRES.noMatchFiltre}</Badge>}
                        {/* D-300 : date et source sur une seule ligne, pour une carte plus compacte */}
                        <div className={s.metaLigne}><span className={s.meta}>Reçue le {dateFr(c.dateCandidature)}{c.source !== "Interne" && <> · {c.source}</>}</span>
                        {/* RG-REC-116 : ancienneté dans l'étape (calcul serveur) ; style attention au-delà du seuil indicatif, jamais un blocage */}
                        {typeof c.joursEtape === "number" && (() => { const m = mentionEtape(c.colonne, c.joursEtape); return m && <span className={s.pastilleJours} data-ton={(c.joursEtape ?? 0) <= 3 ? "vert" : (c.joursEtape ?? 0) <= 7 ? "ambre" : "rouge"} data-jours={c.joursEtape} title="Jours depuis l'entrée dans cette étape">{m.texte}</span>; })()}
                        {c.source === "Interne" && <span className={s.pastilleInterne}><Badge statut="information" icone="info">Interne</Badge></span>}
                        </div>
                        {estRh && c.favori && <Badge statut="attention" icone="info">Favori du manager</Badge>}
                        {!estRh && (
                          <Bouton variante="discret" compact aria-pressed={estFavori(c)} onClick={async () => { const r = await actionBasculerFavori(c.id); if (r && "favori" in r) setFavLocal((f) => ({ ...f, [c.id]: r.favori })); }}>
                            {estFavori(c) ? "★ Favori" : "☆ Marquer comme favori"}
                          </Bouton>
                        )}
                        {c.doublon && <Badge statut="attention" icone="info">Doublon possible</Badge>}
                        {c.motifAPreciser && <Badge statut="attention" icone="info">Motif à préciser</Badge>}
                        {c.nonConsultee && <Badge statut="attention" icone="info">Non consultée</Badge>}
                        {c.source === "Interne" && c.message && <p className={s.messageInterne}>« {c.message} »</p>}
                        {c.colonne === "Présélectionné" && ouverte && (
                          <Bouton variante="secondaire" compact enCours={occupe} onClick={() => setPlanification(c)}>Planifier un entretien</Bouton>
                        )}
                        {c.colonne === "Entretien planifié" && (kanban.etapesEntretien?.length ?? 1) > 1 && (() => {
                          const etapes = kanban.etapesEntretien ?? []; const n = c.etapeEntretien ?? 1; const aller = async (vers: number) => { const r = await actionChangerEtapeEntretien(c.id, vers).catch(() => null); if (r && "statut" in r && r.statut === "ok") routeur.refresh(); else setToast({ type: "erreur", texte: r && "statut" in r && r.statut === "echec" ? r.message : ERREUR_RESEAU }); };
                          return (
                            <>
                              <span className={s.etapeBadge} title={libelleEtapeEntretien(etapes, n) ?? undefined}><Badge statut="information" icone={null}>{`Étape ${n}/${etapes.length}`}</Badge></span>
                              {(ouverte || c.colonne === "Entretien planifié") && <div className={s.actionsCarte}>
                                {ouverte && n > 1 && <Bouton variante="discret" compact enCours={occupe} aria-label={`Retour : ${etapes[n - 2]}`} title={`Retour : ${etapes[n - 2]}`} onClick={() => aller(n - 1)}>←</Bouton>}
                                {ouverte && n < etapes.length && <Bouton variante="secondaire" compact enCours={occupe} className={s.boutonSuite} aria-label={`Passer à : ${etapes[n]}`} title={`Passer à : ${etapes[n]}`} onClick={() => aller(n + 1)}><span className={s.carteNomTexte}>→ {etapes[n]}</span></Bouton>}
                                {estRh && ouverte && <Bouton variante="secondaire" compact enCours={occupe} onClick={() => demander(c, "Intégré")}>Intégrer</Bouton>}
                              </div>}
                            </>
                          );
                        })()}
                        {/* D-565 : on intègre dès « Entretien planifié » ; D-641 : pour une colonne à plusieurs étapes, « Intégrer » est sur la même ligne que « Passer à » */}
                        {(c.colonne === "Offre envoyée" || (c.colonne === "Entretien planifié" && (kanban.etapesEntretien?.length ?? 1) <= 1)) && ouverte && estRh && (
                          <Bouton variante="secondaire" compact enCours={occupe} onClick={() => demander(c, "Intégré")}>Intégrer</Bouton>
                        )}
                        {mouvements.length > 0 && (
                          <>
                            {menu === c.id && (
                              <ul className={s.menuDeplacer} aria-label={`Déplacer ${c.prenom} ${c.nom}`}>
                                {mouvements.map((m) => (
                                  <li key={m.vers}>
                                    <Bouton variante={m.vers === "Refusé" ? "refus" : "discret"} compact aria-disabled={!m.autorise} aria-describedby={!m.autorise && m.raison ? `raison-${c.id}-${m.vers}` : undefined} onClick={() => m.autorise && demander(c, m.vers)}>{m.libelle}</Bouton>
                                    {!m.autorise && m.raison && <span className="legende" id={`raison-${c.id}-${m.vers}`}> {m.raison}</span>}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
            </div>
          );
        })}
      </div>
      {/* D-277 : aides secondaires sous le tableau, pour que les colonnes soient visibles dès l'ouverture */}
      {panneau === "vivier" && ouverte && estRh && <PropositionsVivier offreId={offre.id} propositions={propositions} onFermer={() => setPanneau(null)} />}
      {panneau === "offre" && (
        <PanneauLateral titre="Gérer l'offre" libelleFermer="Fermer" onFermer={() => setPanneau(null)}>
          <div className={s.pile}>
            {demandeId && <p className={s.meta}>Demande d&apos;origine : <Link href={`/recrutement/demandes#demande-${demandeId}`}>voir la demande du manager</Link></p>}
            {estRh && !kanban.autrui && (offre.statut === "publiee" || offre.statut === "brouillon") && <div><LienBouton href={`/recrutement/offres/${offre.id}/modifier`} variante="secondaire">Modifier l&apos;offre</LienBouton></div>}
            {estRh && canaux.length > 0 && <p className="legende">Diffusion : {canaux.map(libelleCanal).join(", ")}</p>}
            {estRh && <CoutOffre offreId={offre.id} cout={cout} candidatures={kanban.cartes.length} embauches={kanban.cartes.filter((x) => x.colonne === "Intégré").length} />}
            {estRh && !kanban.autrui && kanban.offre.statut !== "pourvue" && kanban.offre.statut !== "annulee" && <PanneauParcours key={(kanban.etapesEntretien ?? []).join("|")} offreId={offre.id} etapes={kanban.etapesEntretien ?? ["Entretien"]} typeContrat={offre.typeContrat ?? ""} />}
          </div>
        </PanneauLateral>
      )}
      {nbStagnantes > 0 && (
        <div className={s.bandeauJules} role="status">
          <span className={s.etiquetteJules}>Jules</span>
          <p>{nbStagnantes === 1 ? "1 candidature n'a pas bougé depuis 5 jours ou plus." : `${nbStagnantes} candidatures n'ont pas bougé depuis 5 jours ou plus.`}</p>
          <Bouton variante="secondaire" compact onClick={() => { setRapideSansAction(true); }}>Voir celles de 7 j et plus</Bouton>
        </div>
      )}
      <BulleInterne internes={nbInternes} total={kanban.cartes.length} />

      {comparaison && (
        <PanneauLateral titre="Comparer les candidatures" libelleFermer="Fermer" onFermer={() => setComparaison(false)} centre>
          <p className="legende">Aide à la lecture : le pourcentage de correspondance ne décide de rien.</p>
          <Tableau
            legende="Comparaison de candidatures"
            colonnes={[{ cle: "nom", titre: "Candidat" }, { cle: "etape", titre: "Étape" }, { cle: "source", titre: "Source" }, { cle: "date", titre: "Candidature" }, { cle: "corr", titre: "Correspondance", nombre: true }]}
            lignes={kanban.cartes.filter((x) => selection.has(x.id)).map((c) => ({ cle: c.id, cellules: { nom: `${c.prenom} ${c.nom}`, etape: c.colonne, source: c.source, date: dateFr(c.dateCandidature), corr: typeof c.correspondance === "number" ? `${c.correspondance} %` : "—" } }))}
          />
        </PanneauLateral>
      )}
      {refusGroupe && (
        <DialogueRefus
          titre={`Refuser ${selection.size} candidature${selection.size > 1 ? "s" : ""} avec le même motif ?`} occupe={occupe} plusTard={motifPlusTard} onPlusTard={changerMotifPlusTard} onAnnuler={() => setRefusGroupe(false)}
          onConfirmer={async (motif, commentaire) => {
            const cibles = kanban.cartes.filter((x) => selection.has(x.id));
            let ok = 0;
            for (const c of cibles) if (await envoyer(c, "Refusé", { motif, commentaire })) ok += 1;
            setRefusGroupe(false); setSelection(new Set());
            setToast(ok === cibles.length ? { type: "succes", texte: ok === 1 ? "1 candidature est refusée." : `${ok} candidatures sont refusées.` } : { type: "erreur", texte: `${ok} candidature(s) refusée(s) sur ${cibles.length} : les autres n'ont pas pu l'être, vérifie leur étape.` });
          }}
        />
      )}
      {refus && <DialogueRefus carte={refus} occupe={occupe} plusTard={motifPlusTard} onPlusTard={changerMotifPlusTard} onAnnuler={() => setRefus(null)} onConfirmer={async (motif, commentaire) => { if (await envoyer(refus, "Refusé", { motif, commentaire })) { setRefus(null); if (tri) triSuivant(); } }} />}
      {integre && <DialogueIntegre carte={integre} aClore={candidaturesAClore(kanban.cartes, integre.id)} occupe={occupe} onAnnuler={() => setIntegre(null)} onConfirmer={async (date) => { if (await envoyer(integre, "Intégré", { dateArrivee: date })) setIntegre(null); }} />}
      {saisie && <DialogueSaisie offreId={offre.id} onFermer={() => setSaisie(false)} onAjoute={(nom, avert) => { setSaisie(false); setToast({ type: "succes", texte: `C'est ajouté ! La candidature de ${nom} est dans « Nouveau ».${avert.length ? " " + avert.join(" ") : ""}` }); routeur.refresh(); }} />}
      {planification && (
        <FormulaireEntretien
          carteId={planification.id} onFermer={() => { setPlanification(null); setDeplacerApres(false); }}
          onFait={async () => {
            const nom = `${planification.prenom} ${planification.nom}`;
            const carte = planification;
            setPlanification(null);
            if (deplacerApres) {
              // la carte rejoint « Entretien planifié » juste après la planification (le serveur revérifie l'entretien)
              setDeplacerApres(false);
              await envoyer(carte, "Entretien planifié");
              return;
            }
            setToast({ type: "succes", texte: `L'entretien de ${nom} est planifié. Tu peux maintenant la passer en « Entretien planifié ».` });
            routeur.refresh();
          }}
        />
      )}
      {tri && !fiche && (() => {
        const cartesTri = tri.ids.map((id) => kanban.cartes.find((x) => x.id === id)).filter((x): x is CarteVue => !!x);
        const carte = cartesTri[tri.pos];
        if (!carte) {
          const misDeCote = tri.reportes.filter((id) => kanban.cartes.some((x) => x.id === id));
          actionsTri.current = null;
          if (misDeCote.length === 0) return null;
          return <FinTri etape={tri.etape} nb={misDeCote.length} onRevoir={() => setTri({ ...tri, ids: misDeCote, reportes: [], pos: 0 })} onFermer={() => { setTri(null); routeur.refresh(); }} />;
        }
        const presel = tri.etape === "Présélectionné";
        // étape « Nouveau » : Présélectionner ; étape « Présélectionné » : Planifier un entretien (formulaire dans la fenêtre), puis la carte passe en « Entretien planifié »
        const pre = async () => { if (presel) { setTriPlanif(true); return; } if (await envoyer(carte, "Présélectionné")) triRetirer(carte.id); };
        const refuser = async () => {
          // « motif plus tard » : refus immédiat avec le motif provisoire ; sinon le motif choisi dans le champ du volet de droite est obligatoire (pas de fenêtre : le tri reste fluide)
          if (motifPlusTard) { if (await envoyer(carte, "Refusé", { motif: MOTIF_A_PRECISER })) triRetirer(carte.id); return; }
          if (!motifTri) { setErreurMotifTri("Choisis un motif pour refuser, ou coche « Je préciserai le motif plus tard »."); return; }
          if (await envoyer(carte, "Refusé", { motif: motifTri })) triRetirer(carte.id);
        };
        actionsTri.current = { pre, ref: refuser, passer: () => triReporter(carte.id) };
        return (
          <TriNouveaux
            offre={offre} cartes={cartesTri} pos={tri.pos} onPos={(n) => setTri({ ...tri, pos: n })} occupe={occupe}
            motifPlusTard={motifPlusTard} onMotifPlusTard={changerMotifPlusTard}
            onPresel={pre} onRefuser={refuser} onPlusTard={() => triReporter(carte.id)}
            motif={motifTri} onMotif={(m) => { setMotifTri(m); setErreurMotifTri(null); }} erreurMotif={erreurMotifTri}
            etape={tri.etape} planifOuvert={triPlanif} onPlanif={setTriPlanif}
            onPlanifie={async () => { if (await envoyer(carte, "Entretien planifié")) triRetirer(carte.id); }}
            onFermer={() => { setTri(null); routeur.refresh(); }} onOuvrirFiche={() => setFiche({ carte })}
          />
        );
      })()}
      {fiche && <PanneauCandidat key={fiche.carte.id} navigation={navigationFiche(fiche.carte.id)} carte={fiche.carte} estRh={estRh} ouverte={ouverte} poste={offre.intitule} onRefuser={() => { const c = fiche.carte; setFiche(null); setRefus(c); }} onFermer={() => { setFiche(null); routeur.refresh(); }} />}
    </div>
  );
}

/** D-232 : fin du tri : plus rien à trier ; les candidatures reportées se revoient à la demande (jamais en boucle). */
function FinTri({ etape, nb, onRevoir, onFermer }: { etape: "Nouveau" | "Présélectionné"; nb: number; onRevoir: () => void; onFermer: () => void }) {
  return (
    <PanneauLateral titre="Tri terminé" libelleFermer="Fermer" onFermer={onFermer} centre>
      <div className={s.formulaire}>
        <p>{etape === "Présélectionné" ? "Tu as passé en revue toutes les candidatures présélectionnées." : "Tu as passé en revue toutes les nouvelles candidatures."}</p>
        <p>{nb === 1 ? "1 candidature est reportée." : `${nb} candidatures sont reportées.`}</p>
        <div className={s.actions}>
          <Bouton onClick={onRevoir}>{nb === 1 ? "Revoir la candidature reportée" : `Revoir les ${nb} candidatures reportées`}</Bouton>
          <Bouton variante="secondaire" onClick={onFermer}>Fermer</Bouton>
        </div>
      </div>
    </PanneauLateral>
  );
}

function DialogueRefus({ carte, titre, occupe, plusTard, onPlusTard, onAnnuler, onConfirmer }: { carte?: CarteVue; titre?: string; occupe: boolean; /** D-232 : « Je préciserai le motif plus tard » (même case que dans le tri). */ plusTard: boolean; onPlusTard: (b: boolean) => void; onAnnuler: () => void; onConfirmer: (motif: string, commentaire: string) => void }) {
  const [motif, setMotif] = useState("");
  useMotifDefautInitial(motif, setMotif);
  const [commentaire, setCommentaire] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  return (
    <FenetreConfirmation
      titre={titre ?? `Refuser la candidature de ${carte?.prenom} ${carte?.nom} ?`} libelleConfirmer="Refuser" libelleAnnuler="Ne pas refuser" danger enCours={occupe} onAnnuler={onAnnuler}
      onConfirmer={() => {
        if (plusTard) { onConfirmer(MOTIF_A_PRECISER, commentaire); return; }
        if (!motif) { setErreur("Choisis un motif de refus, ou coche « Je préciserai le motif plus tard »."); return; }
        if (commentaire.length > 255) { setErreur(`Ton commentaire dépasse 255 caractères. Raccourcis-le (il en compte ${commentaire.length}).`); return; }
        onConfirmer(motif, commentaire);
      }}
    >
      <div className={s.formulaire}>
        <p className="legende">Indique uniquement des éléments objectifs en lien avec le poste. Seuls le service RH et le manager de l'offre liront le motif et le commentaire.</p>
        {erreur && <Banniere statut="erreur"><p>{erreur}</p></Banniere>}
        {!plusTard && (
          <>
            <Selecteur id="motif" libelle="Motif de refus" obligatoire value={motif} onChange={(e) => { setMotif(e.target.value); setErreur(null); }}>
              <option value="">À choisir</option>{MOTIFS_REFUS.map((m) => <option key={m} value={m}>{m}</option>)}
            </Selecteur>
            <MotifParDefaut motif={motif} />
          </>
        )}
        <label className={s.triCase}>
          <input type="checkbox" checked={plusTard} onChange={(e) => { onPlusTard(e.target.checked); setErreur(null); }} />
          <span>Je préciserai le motif plus tard</span>
        </label>
        <ZoneTexte id="comm-refus" libelle="Commentaire (facultatif)" value={commentaire} onChange={(e) => setCommentaire(e.target.value)} aide={`${commentaire.length} / 255 caractères`} />
      </div>
    </FenetreConfirmation>
  );
}

function DialogueIntegre({ carte, aClore, occupe, onAnnuler, onConfirmer }: { carte: CarteVue; aClore: CandidatureAClore[]; occupe: boolean; onAnnuler: () => void; onConfirmer: (date: string) => void }) {
  const [date, setDate] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const avert = date ? avertissementJour(date) : null;
  // RG-INT-13 : un candidat interne est déjà collaborateur, aucune création
  const interne = carte.source === "Interne";
  return (
    <FenetreConfirmation
      titre={interne ? `Intégrer ${carte.prenom} ${carte.nom} ?` : `Créer le collaborateur de ${carte.prenom} ${carte.nom} ?`} libelleConfirmer={interne ? "Intégrer" : "Intégrer et créer le profil"} libelleAnnuler="Annuler" enCours={occupe} onAnnuler={onAnnuler}
      onConfirmer={() => { if (!date) { setErreur("Indique la date d'arrivée."); return; } onConfirmer(date); }}
    >
      <div className={s.formulaire}>
        {/* D-630 : message unique, ni liste ni décompte des autres candidats */}
        {aClore.length > 0 && <p>Cette action entraîne l&apos;envoi automatique des mails de refus aux candidats pour le motif suivant : personne déjà recrutée.</p>}
        {erreur && <Banniere statut="erreur"><p>{erreur}</p></Banniere>}
        <Champ id="arrivee" type="date" libelle="Date d'arrivée" obligatoire value={date} onChange={(e) => { setDate(e.target.value); setErreur(null); }} />
        {avert && <Banniere statut="attention"><p>{avert}</p></Banniere>}
      </div>
    </FenetreConfirmation>
  );
}

function DialogueSaisie({ offreId, onFermer, onAjoute }: { offreId: string; onFermer: () => void; onAjoute: (nom: string, avertissements: string[]) => void }) {
  const [v, setV] = useState({ nom: "", prenom: "", email: "", telephone: "", source: "", dateCandidature: "", competences: "" });
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [global, setGlobal] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const maj = (k: keyof typeof v, val: string) => setV((x) => ({ ...x, [k]: val }));
  const champ = (k: keyof typeof v, libelle: string, type = "text", obligatoire = false, aide?: string) => (
    <Champ id={`c-${k}`} type={type} libelle={libelle} obligatoire={obligatoire} value={v[k]} onChange={(e) => maj(k, e.target.value)} erreur={erreurs[k]} aide={aide} />
  );
  return (
    <FenetreConfirmation
      titre="Ajouter un candidat" libelleConfirmer="Ajouter" libelleAnnuler="Annuler" enCours={occupe} onAnnuler={onFermer}
      onConfirmer={async () => {
        setOccupe(true); setGlobal(null); setErreurs({});
        try {
          const r = await actionSaisirCandidat(offreId, v);
          if (r.statut === "ok") { onAjoute(`${v.prenom} ${v.nom}`, r.avertissements); return; }
          if (r.statut === "echec") { setErreurs(r.champs ?? {}); setGlobal(r.message); }
          else setGlobal("Oups, ça n'a pas marché : rien n'a été ajouté. Vérifie ta connexion, puis réessaie.");
        } catch { setGlobal("Oups, ça n'a pas marché : rien n'a été ajouté. Vérifie ta connexion, puis réessaie."); }
        finally { setOccupe(false); }
      }}
    >
      <div className={s.formulaire}>
        <Banniere statut="attention"><p>Personnes fictives uniquement. Utilise une adresse en @example.org.</p></Banniere>
        {global && <Banniere statut="erreur"><p>{global}</p></Banniere>}
        {champ("nom", "Nom", "text", true)}
        {champ("prenom", "Prénom", "text", true)}
        {champ("email", "Adresse e-mail", "email", true)}
        {champ("telephone", "Téléphone (facultatif)", "tel")}
        <Selecteur id="c-source" libelle="Source" obligatoire value={v.source} onChange={(e) => maj("source", e.target.value)} erreur={erreurs.source}>
          <option value="">À choisir</option>{SOURCES_SAISIE.map((x) => <option key={x} value={x}>{x}</option>)}
        </Selecteur>
        {champ("dateCandidature", "Date de candidature (par défaut : aujourd'hui)", "date")}
        {champ("competences", "Compétences déclarées (séparées par des virgules)", "text", false, CONSIGNE_COMPETENCES)}
      </div>
    </FenetreConfirmation>
  );
}
