/**
 * Pages et fonctionnalités proposées dans la recherche globale de l'accueil (D-083 point 3).
 * Fonction pure, appelée sur le SERVEUR avec la vue active relue en base : le navigateur ne reçoit que les entrées de sa vue
 * et ne peut pas en demander d'autres. Masquer une entrée ne protège rien : chaque page revérifie les droits.
 * Aucune donnée personnelle ici : seulement des libellés de navigation. Le texte tapé n'est ni journalisé ni envoyé au serveur
 * pour cette partie (filtrage local sur la liste reçue).
 */
import { urlImports, URL_IMPORTS } from "@/lib/liens";

export type VueRecherche = "rh" | "manager" | "collaborateur";
export interface PageRecherche {
  href: string;
  libelle: string;
  /** Mots supplémentaires qui retrouvent la page (« congé » trouve « Absences »). */
  motsCles?: string;
}

export function pagesRecherche(vue: VueRecherche, options: { delegation?: boolean } = {}): PageRecherche[] {
  const p: PageRecherche[] = [];
  if (vue === "collaborateur") {
    p.push({ href: "/absences", libelle: "Mes absences", motsCles: "absences conges solde historique brouillons" });
    p.push({ href: "/absences/nouvelle", libelle: "Faire une demande d'absence", motsCles: "absence demande" });
    p.push({ href: "/absences/feuille", libelle: "Ma feuille de temps", motsCles: "feuille temps heures semaine horaires" }); // RG-GTA-229
    p.push({ href: "/absences/signalements", libelle: "Signaler (charge, repos)", motsCles: "signaler signalement charge travail repos surcharge" });
  } else {
    p.push({ href: "/absences/a-valider", libelle: "Absences : à faire", motsCles: "absences conges demandes valider" });
    p.push({ href: "/absences/historique", libelle: "Absences : historique", motsCles: "absences decisions demandes historique export" });
    if (vue === "rh") p.push({ href: "/absences/planning", libelle: "Planning de toutes les équipes", motsCles: "planning absences equipes calendrier" }); // RG-GTA-252
    if (vue === "rh" && options.delegation) p.push({ href: "/absences/delegation", libelle: "Absences : délégations", motsCles: "absences delegation" });
    p.push({ href: "/collaborateurs", libelle: vue === "rh" ? "Collaborateurs" : "Équipe", motsCles: "liste fiches personnes" });
  }
  p.push({ href: "/recrutement", libelle: vue === "collaborateur" ? "Offres ouvertes" : vue === "manager" ? "Mes offres" : "Recrutement", motsCles: "offres ouvertes candidats entretiens" });
  if (vue === "rh") p.push({ href: "/people-analytics", libelle: "People analytics", motsCles: "people analytics effectifs statistiques recrutement people insights rapports delai conversion sources" }); // D-267
  if (vue === "rh") p.push({ href: "/onboarding", libelle: "Onboarding/Offboarding", motsCles: "onboarding offboarding departs arrivees nouveaux embauche dpae checklist" }); // D-250
  if (vue === "collaborateur") p.push({ href: "/recrutement/mes-candidatures", libelle: "Mes candidatures", motsCles: "candidatures postuler offres mobilite interne retrait" });
  p.push({ href: "/calendrier", libelle: "Calendrier", motsCles: "calendrier agenda absences entretiens jours feries" });
  p.push({ href: "/entretiens", libelle: "Entretiens", motsCles: "entretiens annuels campagnes objectifs evaluation signature" });
  if (vue !== "collaborateur") p.push({ href: "/entretiens?onglet=talents", libelle: "Entretiens : talents (9-box)", motsCles: "9-box talents potentiel performance" });
  if (vue === "rh") {
    p.push({ href: URL_IMPORTS, libelle: "Imports", motsCles: "import csv collaborateurs fichier" });
    p.push({ href: urlImports("a-traiter"), libelle: "Imports : incohérences à traiter", motsCles: "imports anomalies" });
    p.push({ href: urlImports("historique"), libelle: "Imports : historique et rejets", motsCles: "imports rejets rapports" });
  }
  // D-309 (idée 10) : actions courantes dans la même liste (touche / ou Ctrl+K depuis n'importe quelle page) : toute action en 2 touches
  if (vue === "rh") {
    p.push({ href: "/recrutement/offres/nouvelle", libelle: "Créer une offre", motsCles: "nouvelle offre publier annonce poste" });
    p.push({ href: "/recrutement/vivier", libelle: "Vivier de talents", motsCles: "vivier talents anciens candidats" });
    p.push({ href: "/recrutement/modeles-grille", libelle: "Modèles de grille d'entretien", motsCles: "grille criteres kit entretien modele" });
    p.push({ href: "/administration/import", libelle: "Importer un fichier CSV", motsCles: "import csv charger fichier collaborateurs" });
  }
  if (vue !== "collaborateur") {
    p.push({ href: "/recrutement/calendrier", libelle: "Calendrier des entretiens de recrutement", motsCles: "calendrier agenda entretiens recrutement grille" });
    p.push({ href: vue === "manager" ? "/recrutement/demandes/nouvelle" : "/recrutement/demandes", libelle: vue === "manager" ? "Demander un recrutement" : "Demandes de recrutement", motsCles: "demande besoin recrutement poste ouvrir" });
  }
  p.push({ href: "/parrainage", libelle: "Mes parrainages", motsCles: "parrain parrainage recrue accueil" }); // D-303 : la page dit s'il n'y a rien
  p.push({ href: "/moi", libelle: "Mon profil", motsCles: "moi fiche compte" });
  return p;
}
