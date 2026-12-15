"use client";
/**
 * État du tiroir de Jules (D-100, D-101) : ouverture, focus rendu au déclencheur, fil de la session, mémoire locale limitée, raccourci « ? ».
 * Il vit dans la coquille, qui reste montée quand on change de page : le fil ne se perd donc pas en naviguant.
 *
 * Les questions passent par les actions serveur de l'assistant (mêmes contrôles : rôle et vue relus côté serveur, limite de débit, journal sans texte).
 * Mémoire locale (règles dans `lib/assistant/memoire.ts`) : écrite SEULEMENT après une question posée, jamais à l'ouverture ; le serveur décide de ce
 * qui est conservable ; tout est purgé si le jeton d'affichage change ou disparaît (autre compte, déconnexion), au changement de vue et sur « Tout effacer ».
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { poserQuestionTiroirAction, rejouerCodeAction, restaurerFilAction } from "@/app/(app)/assistant/actions";
import { avecTextes, depuisEntrees, epurerFil, versEntrees, type Echange, type EtatEchange } from "@/lib/assistant/fil";
import {
  CLE_RECENTES, catalogueDepuis, ecrireFil, ecrireOuvert, enregistrerRecente, lireFil, lireOuvert, lireJetonCookie, lireRecentes, purger, stocksNavigateur,
  type ContexteMemoire, type Recente, type Stocks,
} from "@/lib/assistant/memoire";
import { cibleDepuisEvenement } from "@/lib/raccourci-recherche";
import { estRaccourciJules } from "@/lib/raccourci-jules";
import { JULES_TIROIR as T } from "@/lib/libelles-jules";
import type { CodeChemin, ReponseTiroir } from "@/lib/assistant/types";

export type { Echange, EtatEchange };

/** Accompagnement en cours : chemin, étape, et si l'absence de cible doit rester silencieuse (arrivée par l'adresse). */
export interface Accompagnement { chemin: CodeChemin; etape: number; silencieux: boolean; depart: number }

export interface ConfigJules {
  /** Les 3 premières questions proposées à cette personne (rôle et vue relus par le serveur). */
  exemples: string[];
  /** Jeton d'affichage donné par le serveur à la connexion (aléatoire) ; absent = la mémoire locale reste éteinte. */
  jeton?: string | null;
  /** Vue active, relue par le serveur : la mémoire d'une autre vue est purgée. */
  vue?: string;
  /** Liste fermée des questions mémorisables pour cette personne (code et question écrite par le serveur). */
  catalogue?: { code: string; question: string }[];
  /** Chemins « Y aller » permis à cette personne (serveur) : un autre chemin est ignoré, sans halo ni message (ANO-QA-03). */
  chemins?: CodeChemin[];
}
export interface RecenteAffichee { code: string; question: string; date: string }

interface ValeurJules {
  ouvert: boolean;
  ouvrir: (declencheur?: HTMLElement | null) => void;
  fermer: () => void;
  basculer: (declencheur?: HTMLElement | null) => void;
  fil: Echange[];
  poser: (texte: string) => Promise<void>;
  reposer: (code: string) => Promise<void>;
  reessayer: () => void;
  limite: boolean;
  recentes: RecenteAffichee[];
  toutEffacer: () => void;
  /** « Y aller » : démarre l'accompagnement ; « Pas maintenant » : masque la proposition de cette réponse. */
  accompagner: (chemin: CodeChemin, etape?: number, silencieux?: boolean) => void;
  ecarter: (id: number) => void;
  suite: Accompagnement | null;
  arreter: () => void;
  /** Message de confirmation après « Tout effacer ». */
  confirmation: string | null;
  config: ConfigJules;
}

const Ctx = createContext<ValeurJules | null>(null);
export const useJules = (): ValeurJules => {
  const v = useContext(Ctx);
  if (!v) throw new Error("useJules : à utiliser dans la coquille");
  return v;
};
/** Version sans erreur pour les composants rendus hors coquille (tests, pages d'exemple). */
export const useJulesSiPresent = (): ValeurJules | null => useContext(Ctx);

export const DUREE_LIMITE_MS = 60_000;
const visible = (el: HTMLElement) => el.getClientRects().length > 0;

/** Bouton « Jules » visible de l'en-tête (il y en a un pour l'ordinateur et un pour le téléphone ; un seul est affiché). */
export function boutonJulesVisible(): HTMLElement | null {
  return [...document.querySelectorAll<HTMLElement>("[data-bouton-jules]")].find(visible) ?? null;
}

/** `ouvertInitial`, `filInitial`, `limiteInitiale` et `recentesInitiales` servent aux tests d'écran (états de la maquette) ; l'application ne les utilise pas. */
export function FournisseurJules({
  config, children, ouvertInitial = false, filInitial = [], limiteInitiale = false, recentesInitiales = [],
}: {
  config: ConfigJules; children: ReactNode; ouvertInitial?: boolean; filInitial?: Echange[]; limiteInitiale?: boolean; recentesInitiales?: RecenteAffichee[];
}) {
  const [ouvert, setOuvert] = useState(ouvertInitial);
  const [fil, setFil] = useState<Echange[]>(filInitial);
  const [limite, setLimite] = useState(limiteInitiale);
  const [recentes, setRecentes] = useState<RecenteAffichee[]>(recentesInitiales);
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [suite, setSuite] = useState<Accompagnement | null>(null);
  const declencheur = useRef<HTMLElement | null>(null);
  const compteur = useRef(0);
  const dernier = useRef<(() => Promise<void>) | null>(null);
  const minuteur = useRef<ReturnType<typeof setTimeout> | null>(null);
  const minuteurMessage = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Vrai seulement après une question posée dans cette page : avant, rien n'est écrit dans le navigateur (D-101, art. 82). */
  const ecritureAutorisee = useRef(false);
  const stocks = useRef<Stocks>({ local: null, session: null });

  const jeton = config.jeton ?? null;
  const vueMemoire = config.vue ?? "";
  const clefCatalogue = (config.catalogue ?? []).map((x) => x.code).join("|");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const catalogue = useMemo(() => catalogueDepuis(config.catalogue ?? []), [clefCatalogue]);

  const vider = useCallback(() => {
    setFil([]);
    setRecentes([]);
    ecritureAutorisee.current = false;
  }, []);

  /** La mémoire n'est utilisable que si le jeton de la page est celui du cookie du moment : sinon autre compte ou déconnexion, tout est purgé. */
  const verifier = useCallback((): ContexteMemoire | null => {
    stocks.current = stocksNavigateur();
    const cookie = lireJetonCookie(document.cookie);
    if (!jeton || cookie !== jeton) {
      purger(stocks.current);
      return null;
    }
    return { jeton, vue: vueMemoire, catalogue };
  }, [jeton, vueMemoire, catalogue]);

  const afficher = useCallback((l: Recente[]): RecenteAffichee[] => l.map((r) => ({ code: r.c, question: catalogue.get(r.c) ?? r.c, date: r.d })), [catalogue]);

  /** Relit les questions récentes (30 jours et 10 au plus vérifiés à CHAQUE lecture). Si la mémoire n'est plus valable, vide l'état. */
  const relire = useCallback((): boolean => {
    const ctx = verifier();
    // Jeton absent côté serveur : la mémoire locale reste éteinte, mais la conversation en cours n'est pas touchée (le tiroir reste ouvert)
    if (!ctx) { if (jeton) vider(); return false; }
    setRecentes(afficher(lireRecentes(stocks.current, ctx, Date.now())));
    return true;
  }, [verifier, vider, afficher, jeton]);

  // Au premier affichage : contrôle du jeton, puis relecture du fil de l'onglet et des questions récentes (rien n'est écrit)
  useEffect(() => {
    const ctx = verifier();
    if (!ctx) { vider(); return; }
    // Changement d'écran avec rechargement complet : le tiroir ouvert dans cet onglet se rouvre (rien d'autre n'est lu)
    if (lireOuvert(stocks.current)) setOuvert(true);
    setRecentes(afficher(lireRecentes(stocks.current, ctx, Date.now())));
    const entrees = lireFil(stocks.current, ctx);
    if (entrees.length) {
      setFil((f) => (f.length ? f : depuisEntrees(entrees, catalogue, ++compteur.current * 1000)));
      // le texte des fiches est recalculé par le serveur (jamais lu dans le stockage) ; sans réponse, « Reposer la question »
      const codes = entrees.filter((x) => !x.k).map((x) => x.c);
      if (codes.length) void restaurerFilAction(codes).then((textes) => setFil((f) => avecTextes(f, textes))).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jeton, vueMemoire, clefCatalogue]);

  // Retour sur l'onglet, page restaurée, autre onglet : si le jeton a changé, purge complète avant tout affichage
  useEffect(() => {
    const controle = () => { if (!relire() && jeton) setOuvert(false); }; // fermé seulement si le jeton a changé (autre compte, déconnexion)
    const stockage = (e: StorageEvent) => {
      if (e.key !== null && e.key !== CLE_RECENTES) return;
      if (e.newValue === null) {
        // « Tout effacer » ou déconnexion dans un autre onglet : le fil de CET onglet part aussi
        purger(stocksNavigateur());
        vider();
      } else controle();
    };
    const visibilite = () => { if (document.visibilityState === "visible") controle(); };
    window.addEventListener("focus", controle);
    window.addEventListener("pageshow", controle);
    window.addEventListener("storage", stockage);
    document.addEventListener("visibilitychange", visibilite);
    return () => {
      window.removeEventListener("focus", controle);
      window.removeEventListener("pageshow", controle);
      window.removeEventListener("storage", stockage);
      document.removeEventListener("visibilitychange", visibilite);
    };
  }, [relire, vider, jeton]);

  // Le fil de l'onglet est réécrit après une question posée seulement
  useEffect(() => {
    if (!ecritureAutorisee.current) return;
    const ctx = verifier();
    if (!ctx) return;
    ecrireFil(stocks.current, ctx, versEntrees(fil));
  }, [fil, verifier]);

  const ouvrir = useCallback((d?: HTMLElement | null) => {
    declencheur.current = d ?? boutonJulesVisible();
    const ok = relire();
    setOuvert(true);
    if (ok) ecrireOuvert(stocks.current, true);
  }, [relire]);
  const fermer = useCallback(() => {
    setOuvert(false);
    ecrireOuvert(stocksNavigateur(), false);
    // À la fermeture, ce qui n'est pas mémorisable disparaît (réponse sensible, de donnée, erreur) ; le contenu d'une réponse de donnée aussi
    setFil((f) => epurerFil(f));
    setConfirmation(null);
    const cible = declencheur.current && declencheur.current.isConnected && visible(declencheur.current) ? declencheur.current : boutonJulesVisible();
    setTimeout(() => cible?.focus(), 0); // le focus revient au déclencheur une fois le tiroir démonté
  }, []);
  const basculer = useCallback((d?: HTMLElement | null) => { if (ouvert) fermer(); else ouvrir(d); }, [ouvert, ouvrir, fermer]);

  // Raccourci « ? » (hors champs de saisie et fenêtres de dialogue) et Échap
  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing) return;
      if (e.key === "Escape" && ouvert) { e.preventDefault(); fermer(); return; }
      if (!estRaccourciJules(e, cibleDepuisEvenement(e.target))) return;
      e.preventDefault();
      basculer(null);
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [ouvert, fermer, basculer]);

  useEffect(() => () => {
    if (minuteur.current) clearTimeout(minuteur.current);
    if (minuteurMessage.current) clearTimeout(minuteurMessage.current);
  }, []);

  const appliquer = useCallback((id: number, r: ReponseTiroir | { statut: "session" } | { statut: "erreur" } | null) => {
    let etat: EtatEchange = "erreur";
    let reponse: ReponseTiroir | undefined;
    if (r && "texte" in r) {
      reponse = r;
      etat = r.statut === "ok" ? "ok" : r.statut === "limite" ? "limite" : "neutre"; // refusé et non compris : même réponse neutre
    } else if (r) etat = r.statut === "session" ? "session" : "erreur";
    if (etat === "limite") {
      setLimite(true);
      if (minuteur.current) clearTimeout(minuteur.current);
      minuteur.current = setTimeout(() => setLimite(false), DUREE_LIMITE_MS);
    }
    // Le serveur seul déclare une réponse mémorisable ; sinon rien ne sera écrit
    const memoire = etat === "ok" ? reponse?.memoire ?? null : null;
    if (memoire) {
      const ctx = verifier();
      if (ctx) setRecentes(afficher(enregistrerRecente(stocks.current, ctx, memoire.code, Date.now())));
    }
    setFil((f) => f.map((x) => (x.id === id
      ? { ...x, etat, reponse: etat === "ok" ? reponse : undefined, memoire, ...(memoire ? { question: memoire.question } : {}), chemin: etat === "ok" ? reponse?.chemin : undefined }
      : x)));
  }, [verifier, afficher]);

  const lancer = useCallback(async (question: string, appel: () => Promise<ReponseTiroir | { statut: "session" } | { statut: "erreur" }>) => {
    const id = ++compteur.current;
    ecritureAutorisee.current = true; // une question vient d'être posée : la mémoire locale peut s'écrire
    setConfirmation(null);
    setFil((f) => [...f, { id, question, etat: "attente" }]);
    const rejouer = async () => {
      let r: ReponseTiroir | { statut: "session" } | { statut: "erreur" } | null = null;
      try { r = await appel(); } catch { r = null; }
      appliquer(id, r);
    };
    dernier.current = () => lancer(question, appel);
    await rejouer();
  }, [appliquer]);

  const poser = useCallback(async (texte: string) => {
    const q = texte.trim();
    if (!q) return;
    await lancer(q, () => poserQuestionTiroirAction(q));
  }, [lancer]);
  const reposer = useCallback(async (code: string) => {
    await lancer(catalogue.get(code) ?? code, () => rejouerCodeAction(code));
  }, [lancer, catalogue]);
  const reessayer = useCallback(() => { void dernier.current?.(); }, []);

  const cheminsPermis = (config.chemins ?? []).join("|");
  const accompagner = useCallback((chemin: CodeChemin, etape = 1, silencieux = false) => {
    if (!cheminsPermis.split("|").includes(chemin)) return; // chemin d'un autre rôle ou d'une autre vue : rien ne se passe
    setSuite({ chemin, etape, silencieux, depart: Date.now() });
    // sur tous les formats le tiroir se replie : le bandeau « étape n sur 2 » et le halo restent lisibles ; il se rouvre par le bouton Jules, le fil est conservé
    setOuvert(false);
    ecrireOuvert(stocksNavigateur(), false);
    setFil((f) => epurerFil(f));
  }, [cheminsPermis]);
  const arreter = useCallback(() => setSuite(null), []);
  const ecarter = useCallback((id: number) => setFil((f) => f.map((x) => (x.id === id ? { ...x, chemin: undefined } : x))), []);

  const toutEffacer = useCallback(() => {
    const s = stocksNavigateur();
    // signal pour les autres onglets (l'événement « stockage » n'arrive que sur un changement), puis purge de tout
    try { s.local?.setItem(CLE_RECENTES, ""); } catch { /* indisponible */ }
    purger(s);
    vider();
    setConfirmation(T.effaceToast);
    if (minuteurMessage.current) clearTimeout(minuteurMessage.current);
    minuteurMessage.current = setTimeout(() => setConfirmation(null), 6000);
  }, [vider]);

  const valeur = useMemo<ValeurJules>(
    () => ({ ouvert, ouvrir, fermer, basculer, fil, poser, reposer, reessayer, limite, recentes, toutEffacer, accompagner, ecarter, suite, arreter, confirmation, config }),
    [ouvert, ouvrir, fermer, basculer, fil, poser, reposer, reessayer, limite, recentes, toutEffacer, accompagner, ecarter, suite, arreter, confirmation, config],
  );
  return <Ctx.Provider value={valeur}>{children}</Ctx.Provider>;
}
