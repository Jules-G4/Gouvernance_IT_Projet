"use client";
/**
 * État du tiroir de Jules (D-100) : ouverture, focus rendu au déclencheur, fil de la session, raccourci « ? ».
 * Il vit dans la coquille, qui reste montée quand on change de page : le fil ne se perd donc pas en naviguant.
 * Les questions passent par l'action serveur existante de l'assistant (mêmes contrôles : rôle et vue relus côté serveur,
 * limite de débit, journal sans texte). Rien n'est écrit dans le navigateur par ce fichier (voir mémoire locale, étape 2).
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { poserQuestionAction } from "@/app/(app)/assistant/actions";
import { cibleDepuisEvenement } from "@/lib/raccourci-recherche";
import { estRaccourciJules } from "@/lib/raccourci-jules";
import type { ReponseAssistant } from "@/lib/assistant/types";

export type EtatEchange = "attente" | "ok" | "neutre" | "limite" | "erreur" | "session";
export interface Echange { id: number; question: string; etat: EtatEchange; reponse?: ReponseAssistant }

export interface ConfigJules {
  /** Les 3 premières questions proposées à cette personne (rôle et vue relus par le serveur). */
  exemples: string[];
}

interface ValeurJules {
  ouvert: boolean;
  ouvrir: (declencheur?: HTMLElement | null) => void;
  fermer: () => void;
  basculer: (declencheur?: HTMLElement | null) => void;
  fil: Echange[];
  poser: (texte: string) => Promise<void>;
  reessayer: () => void;
  limite: boolean;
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

/** `ouvertInitial`, `filInitial` et `limiteInitiale` servent aux tests d'écran (états de la maquette) ; l'application ne les utilise pas. */
export function FournisseurJules({
  config, children, ouvertInitial = false, filInitial = [], limiteInitiale = false,
}: { config: ConfigJules; children: ReactNode; ouvertInitial?: boolean; filInitial?: Echange[]; limiteInitiale?: boolean }) {
  const [ouvert, setOuvert] = useState(ouvertInitial);
  const [fil, setFil] = useState<Echange[]>(filInitial);
  const [limite, setLimite] = useState(limiteInitiale);
  const declencheur = useRef<HTMLElement | null>(null);
  const compteur = useRef(0);
  const dernier = useRef<string | null>(null);
  const minuteur = useRef<ReturnType<typeof setTimeout> | null>(null);

  const ouvrir = useCallback((d?: HTMLElement | null) => {
    declencheur.current = d ?? boutonJulesVisible();
    setOuvert(true);
  }, []);
  const fermer = useCallback(() => {
    setOuvert(false);
    const cible = declencheur.current && declencheur.current.isConnected && visible(declencheur.current) ? declencheur.current : boutonJulesVisible();
    // le focus revient au déclencheur une fois le tiroir démonté
    setTimeout(() => cible?.focus(), 0);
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

  useEffect(() => () => { if (minuteur.current) clearTimeout(minuteur.current); }, []);

  const envoyer = useCallback(async (id: number, texte: string) => {
    let etat: EtatEchange = "erreur";
    let reponse: ReponseAssistant | undefined;
    try {
      const r = await poserQuestionAction(texte);
      if ("texte" in r) {
        reponse = r;
        etat = r.statut === "ok" ? "ok" : r.statut === "limite" ? "limite" : "neutre"; // refusé et non compris : même réponse neutre
      } else etat = r.statut === "session" ? "session" : "erreur";
    } catch {
      etat = "erreur";
    }
    if (etat === "limite") {
      setLimite(true);
      if (minuteur.current) clearTimeout(minuteur.current);
      minuteur.current = setTimeout(() => setLimite(false), DUREE_LIMITE_MS);
    }
    setFil((f) => f.map((x) => (x.id === id ? { ...x, etat, reponse: etat === "ok" ? reponse : undefined } : x)));
  }, []);

  const poser = useCallback(async (texte: string) => {
    const q = texte.trim();
    if (!q) return;
    const id = ++compteur.current;
    dernier.current = q;
    setFil((f) => [...f, { id, question: q, etat: "attente" }]);
    await envoyer(id, q);
  }, [envoyer]);

  const reessayer = useCallback(() => {
    const q = dernier.current;
    if (q) void poser(q);
  }, [poser]);

  const valeur = useMemo<ValeurJules>(
    () => ({ ouvert, ouvrir, fermer, basculer, fil, poser, reessayer, limite, config }),
    [ouvert, ouvrir, fermer, basculer, fil, poser, reessayer, limite, config],
  );
  return <Ctx.Provider value={valeur}>{children}</Ctx.Provider>;
}
