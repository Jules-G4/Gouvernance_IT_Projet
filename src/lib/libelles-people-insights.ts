/**
 * Libellés de « Aide à la lecture » (People Insights), bloc du tableau de bord RH (M-PIN-01 à 90 et « Adaptations D-108 » de
 * docs/maquettes/people-insights.md). Tutoiement. Interdits (RG-PIN-11) : risque, alerte, à surveiller, préoccupant, bon, mauvais,
 * talent, fidélité, départ probable ; aucun mot « Maladie » ; aucune flèche de tendance.
 */
import { nombreFr } from "@/lib/libelles-tableau-rh";

const pluriel = (n: number, un: string, plusieurs: string) => (n > 1 ? plusieurs : un);
const dateFr = (iso: string) => iso.split("-").reverse().join("/");

export const PIN = {
  titre: "Aide à la lecture",
  /** D-273 : titre dans l'onglet de People analytics (même nom que l'onglet). */
  titreOnglet: "People Insights",
  sousTitre: "Ancienneté, absentéisme par service, rotation sur 12 mois",
  phraseGras: "Aide à la lecture, pas une décision.",
  phraseSuite: "Ces chiffres décrivent des groupes, jamais une personne.",
  ouvrir: "Afficher les chiffres",
  fermer: "Masquer les chiffres",
  population: (n: number) => `${n} ${pluriel(n, "personne prise en compte", "personnes prises en compte")} (freelances non comptés).`,

  chargement: "Chargement de l'indicateur",
  aucuneDonnee: "Aucune donnée.",
  indisponible: "Cet indicateur est momentanément indisponible.",
  reessayer: "Réessayer",
  limite: "Réessaie dans un instant.",
  refus: "Oups, cette page n'est pas pour toi.",
  tropReduit: "Effectif trop réduit pour être détaillé.",
  nonApplicable: "Non applicable",
  nonApplicableLegende: "Pas assez de jours ou de personnes pour calculer.",
  infoPour: (titre: string) => `Définition : ${titre}`,

  anciennete: {
    titre: "Ancienneté",
    info: "Temps écoulé depuis la date d'embauche, en mois complets. Les freelances ne sont pas comptés. Les groupes de moins de 5 personnes sont regroupés pour protéger les personnes.",
    legende: "d'ancienneté moyenne",
    moyenne: (x: number) => `${nombreFr(x)} ans`,
    valeur: (nombre: number, pourcent: number) => `${nombre} · ${nombreFr(pourcent)} %`,
    resume: (lignes: { libelle: string; nombre: number; pourcent: number }[]) =>
      `Répartition par tranche d'ancienneté : ${lignes.map((l) => `${l.libelle} ${l.nombre} (${nombreFr(l.pourcent)} %)`).join(", ")}.`,
  },
  absenteisme: {
    titre: "Jours d'absence pour 100 jours ouvrés",
    sousTitre: "Par service, mois en cours",
    info: "Jours d'absence validés depuis le 1er du mois, pour 100 jours ouvrés du service. Tous types d'absence confondus. Même calcul que la carte « Absences ». Pour protéger les personnes, les services de moins de 10 personnes sont regroupés.",
    valeur: (x: number) => nombreFr(x),
    resume: (lignes: { libelle: string; valeur: number }[]) =>
      `Jours d'absence pour 100 jours ouvrés par service : ${lignes.map((l) => `${l.libelle} ${nombreFr(l.valeur)}`).join(", ")}.`,
  },
  rotation: {
    titre: "Rotation sur 12 mois (toutes fins de contrat)",
    info: "Fins de contrat des 12 derniers mois, divisées par l'effectif moyen. Toute fin de contrat compte (CDD, stage, alternance, CDI). Aucun motif de départ n'est connu. Sous 5 entrées ou sorties, le nombre et le taux ne sont pas affichés.",
    periode: (du: string, au: string) => `Du ${dateFr(du)} au ${dateFr(au)}`,
    entrees: (n: number) => `Entrées : ${n}`,
    sorties: (n: number) => `Sorties : ${n}`,
    entreesMasquees: "Moins de 5 entrées sur la période, non détaillé.",
    sortiesMasquees: "Moins de 5 sorties sur la période, non détaillé.",
    effectifMoyen: (x: number) => `Effectif moyen : ${String(x).replace(".", ",")}`,
    taux: (x: number) => `${nombreFr(x)} %`,
  },

  // Bulle de Jules (M-PIN-50 à 52) : trois phrases fixes, première condition vraie, sans chiffre ni nom
  jules: {
    indisponible: "Un indicateur n'a pas pu se charger : tu peux réessayer.",
    petitsGroupes: "Les petits groupes sont regroupés pour protéger les personnes.",
    contexte: "Ces chiffres décrivent des groupes : lis-les avec le contexte que tu connais.",
  },
} as const;
