/**
 * Types de l'assistant RH « Jules » (D-084). Sans IA : reconnaissance de mots-clés, réponses calculées par les services existants.
 */
import type { SourcesIdentite } from "./identite";
export type ProfilAssistant = "RH_ADMIN" | "MANAGER" | "COLLABORATEUR";
export type VueAssistant = "rh" | "manager" | "collaborateur";

export interface LienReponse { href: string; libelle: string }

/** Réponse structurée : texte court, lignes éventuelles (max 10), lien vers l'écran concerné. Jamais de contenu libre ni de motif d'absence. */
export interface ReponseAssistant {
  statut: "ok" | "refuse" | "inconnue" | "limite";
  texte: string;
  lignes: string[];
  lien: LienReponse | null;
  /** Phrase de relance (« Tu veux que je te montre ? ») : seulement quand un « Y aller » est proposé (tiroir). */
  relance?: string;
}

/**
 * Ce que le SERVEUR autorise le navigateur à garder (D-101) : le code de la question (liste fermée), la question écrite par le serveur, et si c'est une
 * réponse de DONNÉES (alors jamais conservée). Absent = non conservable : c'est le défaut. Le navigateur ne décide jamais de ce qui se garde.
 */
export interface MemoireReponse { code: string; question: string; donnees: boolean }
/** Les chemins accompagnés « Y aller » (liste fermée, D-100 ; complétée par le chantier D-099). */
export type CodeChemin =
  | "creer-offre" | "poser-conge" | "valider" | "onboarding" | "importer"
  | "suivre-absences" | "historique-absences" | "delegation" | "accueil" | "imports-a-traiter" | "trouver-collaborateur"
  | "recrutement" | "calendrier-recrutement" | "vivier" | "statistiques-recrutement" | "entretiens" | "talents";
/** Réponse du tiroir : la réponse de l'assistant, l'autorisation de mémoriser, et le chemin proposé SI la personne a le droit d'y aller (menu réel). */
export type ReponseTiroir = ReponseAssistant & { memoire: MemoireReponse | null; chemin?: CodeChemin };

/** Ligne d'une liste fournie par le module Talent & Performance ; `personneId` sert seulement à écarter la personne elle-même. */
export interface LigneListe { libelle: string; personneId?: number }

/**
 * Sources de données : UNIQUEMENT des fonctions qui enveloppent les services existants (GTA, Recrutement, module C).
 * `null` = le service a refusé (droit, vue, statut) : l'assistant répond de façon neutre. Aucune lecture directe de la base ici.
 */
export interface Sources {
  /** Identité de la personne connectée (J-ID) : lue côté serveur pour elle et sa vue seulement. Absent = « pas encore disponible ». */
  identite?: SourcesIdentite;
  soldes(): Promise<{ cp: number | null; rtt: number | null } | null>;
  offresEnCours(): Promise<{ intitule: string; candidatures: number | null }[] | null>;
  candidatsEnAttenteEntretien(): Promise<{ nom: string; offre: string }[] | null>;
  /** D-270 : ce qui reste à faire en recrutement pour la personne (nombres seuls, jamais de nom) ; absent = « pas encore disponible ». */
  resteAFaireRecrutement?(): Promise<{ texte: string; href: string }[] | null>;
  /** D-340 (J1) : problèmes repérés sur la carte « À faire maintenant » de la personne (rôle et vue relus côté serveur). Absent = « pas encore disponible ». */
  problemes?(): Promise<{ texte: string; href: string; libelle: string }[] | null>;
  /** Module C (branché quand ses services existent). Absent = « pas encore disponible ». */
  moduleC?: {
    entretiensARealiser(): Promise<LigneListe[] | null>;
    objectifsEnRetard(): Promise<LigneListe[] | null>;
    talentsFortPotentiel(): Promise<LigneListe[] | null>;
    campagnesIncompletes(): Promise<LigneListe[] | null>;
  };
}

/** Journal sans donnée personnelle : code de la question, rôle, vue, résultat (la date est posée par le journal). */
export interface JournalAssistant {
  noter(e: { code: string; role: ProfilAssistant; vue: VueAssistant; resultat: ReponseAssistant["statut"] }): Promise<void>;
}

export interface ContexteAssistant {
  /** Identité, rôle et vue RELUS côté serveur (jamais envoyés par le navigateur). */
  moi: { id: number; profil: ProfilAssistant };
  vue: VueAssistant;
  limiteur: { consommer(cle: string, max: number): Promise<boolean> };
  journal: JournalAssistant;
  sources: Sources;
}
