/**
 * Guides de formulaire de Jules (suite de « Y aller », D-100) : après avoir amené la personne jusqu'à l'écran, Jules la guide champ par champ :
 * à quoi sert le champ, comment le remplir, des idées. Liste FERMÉE, textes écrits à l'avance (aucune IA, aucune lecture de donnée).
 * `cible` = identifiant exact d'un élément de la page (comparaison de texte, jamais de sélecteur construit). Un champ absent (ex. motif CDD) est sauté.
 * Le guide ne donne aucun droit : il désigne ce que la page affiche déjà. Règles : RG-REC-01, 05, 06, 54, 151, 160, 161 ; décisions D-100, D-420, D-490, D-491.
 */
import type { Etape } from "./accompagnement";

const champ = (repere: string, cible: string, nom: string, consigne: string, explication: string, idees: string[], facultatif = false): Etape =>
  ({ repere, cible, zone: "champ", nom, consigne, explication, idees, facultatif });

/** Créer une offre (page /recrutement/offres/nouvelle) : de « Poste de référence » à l'enregistrement. */
export const GUIDE_CREER_OFFRE: readonly Etape[] = [
  champ("creer-offre-3", "poste", "Poste de référence", "Tu peux partir d'un poste existant.",
    "Choisir un poste de référence pré-remplit l'offre (service, contrat, niveau, textes). Rien n'est enregistré tant que tu n'as pas validé.",
    ["Un poste proche existe ? Pars de lui, tu gagnes 10 minutes.", "Sinon laisse « Aucun » et remplis les champs suivants."], true),
  champ("creer-offre-4", "intitule", "Intitulé du poste", "Donne un intitulé clair.",
    "C'est le titre que verront les candidats sur le site carrière. Obligatoire.",
    ["Métier + spécialité : « Gestionnaire paie », « Chargé de recrutement ».", "Évite les sigles internes et ne mets aucun nom de personne."]),
  champ("creer-offre-5", "service", "Service", "Choisis le service qui recrute.",
    "Le service sert au rattachement de l'offre et aux statistiques de recrutement.", ["Prends le service de rattachement du futur poste, pas celui du demandeur."]),
  champ("creer-offre-6", "contrat", "Type de contrat", "Choisis le type de contrat.",
    "Le type de contrat règle le parcours d'entretiens proposé plus bas. Un CDD ouvre un bloc « Motif du CDD ».", ["CDI pour un besoin durable ; CDD seulement avec un motif légal (remplacement, surcroît d'activité).", "Alternance ou stage : pense à la durée dans la description."]),
  champ("creer-offre-7", "niveau", "Niveau de classification", "Indique le niveau visé.",
    "Le niveau de classification cible cadre le poste et, plus tard, la rémunération.", ["Prends le niveau de la grille de l'entreprise le plus proche du poste."]),
  champ("creer-offre-8", "cloture", "Date de clôture", "Fixe une date de clôture.",
    "Après cette date, l'offre n'accepte plus de candidatures et remonte dans les alertes de retard.", ["Compte 3 à 4 semaines : assez pour recevoir des candidatures, assez court pour garder le rythme."], true),
  champ("creer-offre-9", "salaire-min", "Fourchette de salaire", "Renseigne la fourchette (facultatif).",
    "Fourchette brute mensuelle, interne : jamais publiée. Elle cadre la négociation avec les candidats.", ["Mets une fourchette réaliste : elle te servira de garde-fou en fin de process."], true),
  champ("creer-offre-10", "manager", "Manager", "Choisis le manager qui suit les candidatures.",
    "Ce manager voit les candidatures de l'offre et conduit les entretiens.", ["Le futur N+1 du poste : c'est lui qui connaît le besoin."]),
  champ("creer-offre-11", "description", "Description du poste", "Décris le poste.",
    "Texte public (2 000 caractères maximum) : missions et contexte. Il apparaît sur le site carrière.", ["Commence par la mission en une phrase, puis 4 à 6 missions concrètes.", "Dis ce que le poste apporte (équipe, projets, évolution).", "Aucune donnée interne ni nom de personne."]),
  champ("creer-offre-12", "profil", "Profil recherché", "Décris le profil recherché.",
    "Texte public (2 000 caractères maximum) : expérience, formation, qualités.", ["Sépare l'indispensable du souhaitable : tu élargis ainsi le vivier.", "Dis combien d'années d'expérience, sans exclure les profils en reconversion."]),
  champ("creer-offre-13", "competences", "Compétences", "Ajoute les compétences souhaitées.",
    "Au moins une compétence est nécessaire pour publier. Elles servent à repérer les CV qui correspondent.", ["3 à 6 compétences suffisent.", "Choisis dans la liste du référentiel ; ajoute-en une seulement si elle manque."]),
  champ("creer-offre-14", "h-parcours", "Entretiens", "Vérifie le parcours d'entretiens.",
    "Le parcours proposé dépend du type de contrat : tu peux ajouter, retirer ou réordonner les étapes.", ["Un entretien RH puis un entretien manager suffit pour la plupart des postes."], true),
  champ("creer-offre-15", "h-canaux", "Diffusion", "Choisis les canaux de diffusion.",
    "Le site carrière est toujours inclus. Les autres canaux servent au suivi et aux statistiques : aucun envoi automatique.", ["Coche les canaux où tu publies vraiment, pour mesurer ce qui rapporte des candidats."], true),
  champ("creer-offre-16", "offre-enregistrer", "Enregistrer", "Enregistre en brouillon, ou publie.",
    "L'enregistrement en brouillon ne publie rien : tu peux revenir compléter. « Enregistrer et publier » exige la case « J'ai relu » cochée.", ["Dans le doute : brouillon d'abord, relecture à froid, puis publication."]),
];
