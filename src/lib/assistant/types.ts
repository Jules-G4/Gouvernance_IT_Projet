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
  /** D-342 (Jules J4) : actions que la personne peut faire depuis le tiroir APRÈS « Confirmer » ; elles appellent l'action serveur de l'écran (mêmes contrôles). */
  actions?: ActionJules[];
  /** Phrase de relance (« Tu veux que je te montre ? ») : seulement quand un « Y aller » est proposé (tiroir). */
  relance?: string;
  /** D-660 : choix proposés comme boutons (offre, candidat, deux sujets proches) ; `question` est une phrase complète, renvoyée telle quelle à Jules au clic (aucun état serveur). */
  choix?: ChoixJules[];
}

/** D-660 : un choix cliquable de Jules. */
export interface ChoixJules { libelle: string; question: string }

/** D-342 : action confirmable (liste fermée) ; `id` = identifiant opaque de la demande, `recap` = ce qui sera fait, relu avant « Confirmer ». */
export interface ActionJules {
  type: "valider-absence" | "cocher-tache-onboarding" | "deplacer-candidat" | "planifier-entretien"; id: string; libelle: string; recap: string;
  /** D-473 : phrase avant le récap et phrase de réussite propres à l'action (sinon celles de la validation d'absence). */
  introduction?: string; reussite?: string;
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
  | "people-analytics" | "rapport-pa" | "marche-pa" | "creer-campagne" | "demande-recrutement" | "suivre-demande" | "repondre-demande" | "recrutement" | "calendrier-recrutement" | "vivier" | "statistiques-recrutement" | "entretiens" | "talents";
/** Réponse du tiroir : la réponse de l'assistant, l'autorisation de mémoriser, et le chemin proposé SI la personne a le droit d'y aller (menu réel). */
export type ReponseTiroir = ReponseAssistant & { memoire: MemoireReponse | null; chemin?: CodeChemin };

/** L3 (D-467) : carte candidat telle que l'écran la montre (nombres et étape seulement ; jamais note, motif, coordonnées). */
export interface CarteSuivi { id: string; /** D-660 : numéro automatique CAN-AAAA-NNNN (quand la source le fournit). */ numero?: string | null; prenom: string; nom: string; colonne: import("@/lib/recrutement/regles").Colonne; joursEtape: number | null; correspondance: number | null; nonConsultee: boolean; motifAPreciser: boolean }
/** Offre et ses cartes, dans le périmètre de la personne (RH en vue RH ; manager de l'offre en vue Manager). */
export interface OffreSuivi { id: string; /** D-660 : numéro automatique OFF-AAAA-NNNN (quand la source le fournit). */ numero?: string | null; intitule: string; statut: string; clotureDepassee: boolean; /** Offre publiée que la personne peut modifier (écritures possibles) ; faux = lecture seule. */ ouverte: boolean; cartes: CarteSuivi[] }
/** Comptes tirés de la fiche candidat (mêmes droits que la fiche) : aucun texte libre, aucune note, aucune coordonnée. */
export interface FicheResume { cv: boolean; entretiensAVenir: number; entretiensRealises: number; grillesTerminees: number; grillesEnCours: number; criteresNonRemplis: number }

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
  /** D-342 (J4) : demandes d'absence à valider (service demandesAValider, valideur ou délégataire) ; `confirmable` faux = à traiter à l'écran. */
  absencesAValider?(): Promise<{ id: string; texte: string; confirmable: boolean }[] | null>;
  /** L3 (D-467) : offres et candidatures du périmètre (kanbanDe, droit relu par offre) et résumé de fiche (ficheCandidat en aperçu). Absent = « pas encore disponible ». */
  recrutement?: { /** D-472 : postes de référence (RH en vue RH seulement) pour préparer une offre. */ postes?(): Promise<string[] | null>; offres(): Promise<OffreSuivi[] | null>; fiche(carteId: string): Promise<FicheResume | null> };
  /** Plan Jules expert L4/L7 : onboardings en cours avec une tâche à faire ou en retard (RH en vue RH seulement). `tache` = la prochaine tâche cochable depuis Jules après « Confirmer » (null = à traiter à l'écran). */
  onboardingsARelever?(): Promise<{ id: string; texte: string; href: string; tache: { numero: number; libelle: string } | null }[] | null>;
  /** L4 : arrivées du mois en cours (dossiers d'onboarding, RH en vue RH seulement) ; absent = « pas encore disponible ». */
  arriveesDuMois?(): Promise<{ id: string; texte: string; href: string }[] | null>;
  /** L4 : délai moyen de recrutement (carte Recrutement du tableau de bord RH, même seuil et mêmes droits) ; null = refus ; `jours` null = pas assez d'offres pourvues. */
  delaiEmbauche?(): Promise<{ jours: number | null; offres: number } | null>;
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
  /** D-472 : date du jour (AAAA-MM-JJ, Paris) relue côté serveur ; sert à lire les dates écrites dans la phrase. Absent : date du jour du serveur. */
  dateRef?: string;
  limiteur: { consommer(cle: string, max: number): Promise<boolean> };
  journal: JournalAssistant;
  sources: Sources;
}
