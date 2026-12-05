/**
 * Sujets « Recrutement » de Jules (chantier D-099) : réponse en un fil (chemin, règle en langage simple, raison). Texte FIXE : aucune lecture, aucun nom, aucun chiffre.
 * Écarts du PROCESS appliqués (ils priment sur le COMMENT) : J-REC-14 (le bouton « Créer le collaborateur » est dans l'onboarding), J-REC-15 (« Ajouter au vivier »,
 * avec consentement), J-REC-23 (« Pourvue » est automatique), J-REC-19 (pas de filtre par étape sur le Kanban). J-REC-18 (filtrer les offres) : SANS RÈGLE, non codé.
 * Les sujets J-REC-01, 03 et 12 sont portés par les fiches du lot D-091 (créer une offre, avancer un candidat, onboarding) : voir `PLUS_ANCIENNES`.
 */
import { RH_MANAGER, RH_SEUL, T6, MANAGER_SEUL, definir, estC, apresVueC, lienMenu, type Sujet } from "./sujets-outils";
import type { ProfilAssistant, VueAssistant } from "./types";

const REC = (p: ProfilAssistant, v: VueAssistant) => (estC(p, v) ? "Offres ouvertes" : v === "manager" ? "Mes offres" : "Recrutement");
const LIEN_REC = (p: ProfilAssistant, v: VueAssistant) => lienMenu("/recrutement", `Ouvrir « ${REC(p, v)} »`, "/recrutement");

export const SUJETS_REC: Sujet[] = [
  definir({
    id: "J-REC-02", exemple: "Comment mettre une offre en ligne ?", droits: RH_SEUL, sources: ["RG-REC-02", "RG-REC-03", "RG-REC-07"], chemin: "recrutement", lien: LIEN_REC,
    plus: ["passer une offre de brouillon à publiée", "rendre l'offre visible", "mettre en ligne mon offre", "offre en brouillon"],
    texte: "Ouvre l'offre dans Recrutement puis clique sur Publier : tous les champs doivent être remplis et un manager actif doit lui être rattaché. La date de publication est inscrite par l'application et ne change plus, et une offre publiée ne revient jamais en brouillon. Tant qu'elle est en brouillon, seul le service RH la voit, pour qu'une offre incomplète ne circule pas.",
  }),
  definir({
    id: "J-REC-04", exemple: "Que signifient les colonnes du Kanban ?", droits: RH_MANAGER, sources: ["RG-REC-09", "RG-REC-27"], sensible: true, chemin: "recrutement", lien: LIEN_REC,
    plus: ["comment lire le tableau des candidats", "étapes du recrutement", "colonnes du kanban", "à quoi servent les colonnes", "ordre des colonnes"],
    texte: "Chaque colonne est une étape, de gauche à droite : Nouveau, Présélectionné, Entretien planifié, Offre envoyée, Intégré, puis Refusé. Chaque carte montre le nom, la date de candidature et la source, sans note ni score, et l'en-tête de colonne donne le nombre de cartes. Ouvre une offre dans Recrutement pour voir son tableau.",
  }),
  definir({
    id: "J-REC-05", exemple: "Comment ajouter un candidat ?", droits: RH_MANAGER, sources: ["RG-REC-10", "RG-REC-16", "RG-REC-17", "RG-REC-18"], sensible: true, chemin: "recrutement", lien: LIEN_REC,
    plus: ["enregistrer une candidature", "saisir un cv", "nouveau candidat", "saisir une nouvelle candidature"],
    texte: "Ouvre une offre publiée dans Recrutement et clique sur Ajouter un candidat : il arrive dans la colonne Nouveau. Le CV est facultatif, un PDF léger ou un lien sécurisé, car on ne demande que ce qui sert au recrutement. Deux candidatures avec la même adresse e-mail sur une même offre sont refusées, et en démonstration on ne saisit que des personnes fictives.",
  }),
  definir({
    id: "J-REC-06", exemple: "Comment ouvrir la fiche d'un candidat ?", droits: RH_MANAGER, sources: ["RG-REC-08", "RG-REC-17", "RG-REC-19", "RG-REC-20"], sensible: true, chemin: "recrutement", lien: LIEN_REC,
    plus: ["voir un candidat", "où est le cv du candidat", "fiche candidat", "consulter une candidature", "ouvrir une candidature"],
    texte: "Ouvre l'offre dans Recrutement puis clique sur la carte : la fiche s'ouvre avec le CV, les compétences, les notes et l'historique. Seuls le service RH et le manager rattaché à l'offre la voient, car elle contient des données personnelles : un autre manager ou un collaborateur n'y a pas accès, même en tapant l'adresse.",
  }),
  definir({
    id: "J-REC-07", exemple: "Comment rejeter une candidature ?", droits: RH_MANAGER, sources: ["RG-REC-13", "RG-REC-14", "RG-REC-21"], sensible: true, chemin: "recrutement", lien: LIEN_REC,
    plus: ["écarter un profil", "répondre non à un candidat", "refus d'un candidat", "dire non à une candidature"],
    texte: "Dans la fiche du candidat, clique sur Refuser et choisis la raison dans la liste : elle est obligatoire, et la liste évite les remarques subjectives. La carte passe alors en lecture seule et part la durée de conservation prévue pour les candidatures non retenues. Tout est tracé dans l'historique.",
  }),
  definir({
    id: "J-REC-08", exemple: "Comment planifier un entretien de recrutement ?", droits: RH_MANAGER, sources: ["RG-REC-23", "RG-REC-24", "RG-REC-25"], sensible: true, chemin: "calendrier-recrutement",
    lien: lienMenu("/recrutement/calendrier", "Ouvrir « Calendrier »", "/recrutement"),
    plus: ["fixer un rendez-vous avec un candidat", "convoquer un candidat", "organiser un rendez-vous de recrutement", "planifier un rendez-vous"],
    texte: "Dans la fiche du candidat, clique sur Planifier un entretien : type, date, heure, durée et une à cinq personnes présentes parmi les collaborateurs actifs. L'instant doit être dans le futur, et un week-end ou un férié donne seulement un avertissement. Si une personne présente est absente ce jour-là, tu es prévenu sans savoir pourquoi, car la raison d'une absence est privée.",
  }),
  definir({
    id: "J-REC-09", exemple: "Comment noter un entretien de recrutement ?", droits: RH_MANAGER, sources: ["RG-REC-20", "RG-REC-25", "RG-REC-27"], sensible: true, chemin: "recrutement", lien: LIEN_REC,
    plus: ["compte rendu d'entretien de recrutement", "mettre une note à un candidat", "évaluer un candidat", "grille d'entretien de recrutement"],
    texte: "Dans la fiche du candidat, ajoute une note : elle est horodatée, ne se modifie ni ne se supprime, et une correction passe par une nouvelle note. Seuls le service RH et le manager de l'offre la lisent, car elle contient des jugements sur une personne : note des faits liés au poste, jamais d'éléments sur la vie privée, la famille ou les opinions. L'application ne génère aucune note chiffrée.",
  }),
  definir({
    id: "J-REC-10", exemple: "Où voir le calendrier des entretiens de recrutement ?", droits: RH_MANAGER, sources: ["RG-REC-26"], sensible: true, chemin: "calendrier-recrutement",
    lien: lienMenu("/recrutement/calendrier", "Ouvrir « Calendrier »", "/recrutement"),
    plus: ["entretiens de recrutement de la semaine", "calendrier du recrutement", "mes rendez-vous de recrutement"],
    texte: "Ouvre Recrutement, puis l'onglet Calendrier : tu choisis la vue semaine ou la vue mois, avec les rendez-vous prévus et réalisés. Le service RH voit tout, le manager seulement ses offres. Le rappel de l'Accueil couvre la semaine à venir et n'affiche rien quand il n'y a rien.",
  }),
  definir({
    id: "J-REC-11", exemple: "Pourquoi je ne peux pas passer une carte en Intégré ?", droits: RH_MANAGER, sources: ["RG-REC-12", "RG-REC-28", "RG-REC-29"], sensible: true, chemin: "recrutement", lien: LIEN_REC,
    plus: ["offre envoyée est grisé", "qui peut intégrer", "qui peut envoyer l'offre de contrat", "pourquoi offre envoyée est bloqué"],
    texte: "Les colonnes Offre envoyée et Intégré engagent l'entreprise, donc seul le service RH les décide, ce qui évite qu'une offre parte sans contrôle. Intégré se fait seulement depuis Offre envoyée, avec la date d'arrivée, et il est définitif. Si tu es manager, préviens le service RH hors de l'application : c'est lui qui fait le dernier pas.",
  }),
  definir({
    id: "J-REC-13", exemple: "Comment exporter l'onboarding en PDF ?", droits: RH_SEUL, sources: ["RG-REC-33", "RG-REC-40"], sensible: true, chemin: "onboarding",
    lien: lienMenu("/recrutement/onboarding", "Ouvrir « Onboarding »", "/recrutement/onboarding"),
    plus: ["pdf d'intégration", "imprimer la checklist d'accueil", "télécharger la fiche d'onboarding", "exporter la fiche d'accueil"],
    texte: "Dans la fiche d'onboarding, clique sur Exporter en PDF : le fichier est généré par le serveur et se télécharge tout de suite, avec la mention « Document fictif ». Il reflète l'état au moment de l'export, sans e-mail, téléphone, CV ni notes, et chaque export est tracé. Comme il sort de l'application, partage-le seulement avec les personnes qui préparent l'arrivée.",
  }),
  definir({
    id: "J-REC-14", exemple: "Que se passe-t-il après l'intégration d'un candidat ?", droits: RH_SEUL, sources: ["RG-REC-34", "RG-REC-42", "RG-REC-43"], sensible: true, chemin: "onboarding",
    lien: lienMenu("/recrutement/onboarding", "Ouvrir « Onboarding »", "/recrutement/onboarding"),
    plus: ["créer le collaborateur après l'intégration", "le candidat a signé et après", "créer le salarié", "ajouter le nouveau dans la liste des collaborateurs"],
    texte: "Passer en Intégré ne crée pas le collaborateur : l'offre devient Pourvue et la fiche d'onboarding est créée. C'est ensuite le service RH, et lui seul, qui clique sur Créer le collaborateur dans cette fiche et valide le formulaire ; rien n'est automatique. Le fichier CSV reste la voie pour charger beaucoup de personnes d'un coup, et un candidat interne n'est jamais recréé.",
  }),
  definir({
    id: "J-REC-15", exemple: "Comment garder un candidat dans le vivier ?", droits: RH_SEUL, sources: ["RG-VIV-02", "RG-VIV-03", "RG-VIV-04"], sensible: true, chemin: "vivier",
    lien: lienMenu("/recrutement/vivier", "Ouvrir « Vivier »", "/recrutement"),
    plus: ["vivier", "candidats refusés à recontacter", "base de profils", "ajouter au vivier", "garder un profil pour plus tard"],
    texte: "Le vivier est réservé au service RH, en vue RH. Sur une carte refusée, clique sur Ajouter au vivier : le consentement du candidat doit être enregistré, avec un à trois étiquettes dont un domaine. Garder quelqu'un pour un autre poste demande son accord ; la fiche expire à la date prévue, avec un rappel avant, et le retrait du consentement est possible.",
  }),
  definir({
    id: "J-REC-16", exemple: "Comment postuler à une offre en interne ?", droits: T6, sources: ["RG-INT-01", "RG-INT-02", "RG-INT-03", "RG-INT-07"], sensible: true, chemin: "recrutement",
    plus: ["candidater à une offre", "changer de poste", "mobilité interne", "postuler en interne", "je veux candidater en interne"],
    lien: (p, v) => (estC(p, v) ? lienMenu("/recrutement", "Ouvrir « Offres ouvertes »", "/recrutement") : null),
    texte: (p, v) => (p === "RH_ADMIN"
      ? "La candidature interne se fait depuis la vue Collaborateur, mais elle n'est pas ouverte au service RH. Tu gères les offres, tu n'y postules pas."
      : apresVueC(p, v, "ouvre Offres ouvertes, choisis une offre publiée puis clique sur Postuler : tu écris un court message, avec un CV si tu veux, et tu ne peux postuler qu'une fois par offre. Ton manager actuel n'est pas prévenu, sauf si le manager de l'offre est l'un de tes supérieurs : tu en es alors averti avant l'envoi. Tu ne vois ensuite que l'état de ta candidature, jamais les notes.")),
  }),
  definir({
    id: "J-REC-17", exemple: "Où voir les offres publiées ?", droits: T6, sources: ["RG-REC-07", "RG-REC-29"], chemin: "recrutement", lien: LIEN_REC,
    plus: ["y a-t-il des offres à pourvoir", "voir les annonces de l'entreprise", "offres à pourvoir", "où sont les annonces"],
    texte: (p, v) => `Ouvre « ${REC(p, v)} » dans le menu : tu y vois les offres publiées, visibles de tous. ${estC(p, v) ? "Tu lis le contenu de chaque offre, sans aucun chiffre de suivi ni aucun nom." : "Une offre pourvue ou annulée quitte cette liste et n'est plus visible que du service RH et du manager rattaché."}`,
  }),
  definir({
    id: "J-REC-19", exemple: "Comment filtrer les cartes d'une offre ?", droits: RH_MANAGER, sources: ["RG-FIL-01", "RG-FIL-06", "RG-FIL-07"], sensible: true, chemin: "recrutement", lien: LIEN_REC,
    plus: ["chercher un candidat dans l'offre", "filtrer par source", "barre de recherche du kanban", "trier les candidatures", "filtrer les candidatures par date"],
    texte: "Ouvre l'offre dans Recrutement : la barre au-dessus du tableau cherche par début de mot et filtre par source ou par date de candidature, les colonnes restant affichées. Les filtres se combinent et ne classent jamais par pertinence. Tu ne cherches que parmi les candidats que tu as le droit de voir, donc jamais ceux d'une autre offre.",
  }),
  definir({
    id: "J-REC-20", exemple: "Où voir les statistiques de recrutement ?", droits: RH_SEUL, sources: ["RG-REC-35", "RG-REC-36", "RG-REC-37", "RG-REC-38"], chemin: "statistiques-recrutement",
    lien: lienMenu("/people-analytics?onglet=recrutement", "Ouvrir « People analytics »", "/people-analytics"),
    plus: ["délai moyen de recrutement", "taux de conversion", "combien de candidats par source", "bilan du recrutement", "statistiques des offres"],
    texte: "Ouvre « People analytics » dans le menu, puis l'onglet Recrutement : le délai de recrutement, la conversion d'étape en étape, les sources et les recrutements par mois. Elles sont réservées au service RH et calculées à la demande, avec seulement des totaux et aucun nom : on regarde le processus, pas des personnes.",
  }),
  definir({
    id: "J-REC-21", exemple: "Pourquoi je ne vois pas une offre ?", droits: T6, sources: ["RG-REC-06", "RG-REC-07", "RG-REC-08"], chemin: "recrutement", lien: LIEN_REC,
    plus: ["offre disparue", "offre introuvable", "je ne retrouve plus mon offre"],
    texte: "Une offre en brouillon n'est visible que du service RH. Une offre pourvue ou annulée n'est visible que du service RH et du manager rattaché, et une offre publiée est visible de tous. Pour une offre hors de ton périmètre, la réponse est volontairement la même que pour une offre qui n'existe pas : une offre masquée ne veut donc pas dire qu'elle a disparu.",
  }),
  definir({
    id: "J-REC-22", exemple: "Comment rattacher un manager à une offre ?", droits: RH_SEUL, sources: ["RG-REC-06", "RG-INT-03"], sensible: true, chemin: "recrutement", lien: LIEN_REC,
    plus: ["donner l'offre à un manager", "qui suit l'offre", "changer le manager de l'offre", "réaffecter une offre"],
    texte: "Dans la fiche de l'offre, choisis le manager rattaché : un manager actif, obligatoire pour publier. Dès la réaffectation, le nouveau manager accède aux candidatures et l'ancien perd l'accès, et la modification est tracée. Choisis donc la personne qui recrute vraiment, car c'est la seule hors service RH à voir les candidats de l'offre.",
  }),
  definir({
    id: "J-REC-23", exemple: "Comment annuler une offre ?", droits: RH_SEUL, sources: ["RG-REC-02", "RG-REC-04", "RG-REC-29"], chemin: "recrutement", lien: LIEN_REC,
    plus: ["fermer une offre", "annuler un recrutement", "poste pourvu", "offre terminée", "clôturer une offre"],
    texte: "Dans la fiche de l'offre, choisis Annuler et confirme : la confirmation indique le nombre de cartes concernées, et celles encore actives passent en Refusé avec une raison automatique. Pourvue n'est pas un choix manuel : l'offre le devient d'elle-même quand une carte passe en Intégré. Pourvue et Annulée sont définitives, et le tableau passe en lecture seule.",
  }),
  definir({
    id: "J-REC-24", exemple: "Où voir les offres qui me sont rattachées ?", droits: MANAGER_SEUL, sources: ["RG-REC-08", "RG-REC-12", "RG-REC-20"], sensible: true, chemin: "recrutement", lien: LIEN_REC,
    plus: ["offres de mon équipe", "suivre les candidatures de mon poste", "offres rattachées à moi"],
    texte: "Ouvre Mes offres dans le menu : tu y vois uniquement les offres qui te sont rattachées, avec leurs candidats, notes et entretiens, parce que les candidatures sont des données personnelles. Ta ligne hiérarchique n'y donne aucun accès. Tu fais avancer les cartes jusqu'à Entretien planifié, mais pas Offre envoyée ni Intégré, réservés au service RH.",
  }),
  // ---- D-270 : accompagner jusqu'au bout (demande de recrutement, onboarding, candidatures). Texte FIXE, aucun nom, aucun chiffre. ----
  definir({
    id: "J-REC-25", exemple: "Comment faire une demande de recrutement ?", droits: MANAGER_SEUL, sources: ["RG-REC-DEM-01"], sensible: true, chemin: "recrutement", lien: LIEN_REC,
    plus: ["j'ai besoin d'un nouveau poste dans mon équipe", "demander un recrutement", "déposer une demande de poste", "ouvrir un besoin de recrutement"],
    texte: "Ouvre Mes offres puis l'onglet Demandes, et clique sur la création d'une demande : indique le poste, le service, le contrat, le nombre de postes et explique ton besoin. C'est le service RH qui accepte ou refuse, et qui crée ensuite l'offre à partir de ta demande. Tu peux annuler ta demande tant qu'elle n'est pas traitée.",
  }),
  definir({
    id: "J-REC-26", exemple: "Où en est ma demande de recrutement ?", droits: MANAGER_SEUL, sources: ["RG-REC-DEM-01"], sensible: true, chemin: "recrutement", lien: LIEN_REC,
    plus: ["ma demande a-t-elle été acceptée", "statut de ma demande de poste", "demande de recrutement refusée pourquoi", "suivre ma demande de recrutement"],
    texte: "Ouvre l'onglet Demandes de Mes offres : chaque demande y a son statut, En attente, Acceptée ou Refusée, et un refus affiche la raison donnée par le service RH. Une demande acceptée donne une offre que le service RH complète puis publie. Tant que l'offre n'est pas publiée, tu ne la vois pas encore dans Mes offres.",
  }),
  definir({
    id: "J-REC-27", exemple: "Comment répondre au besoin de recrutement d'un manager ?", droits: RH_SEUL, sources: ["RG-REC-DEM-01"], sensible: true, chemin: "recrutement", lien: LIEN_REC,
    plus: ["accepter le besoin de poste d'un manager", "donner suite au besoin de recrutement d'un manager", "décider d'un besoin de recrutement", "répondre au besoin de poste d'un manager"],
    texte: "Ouvre l'onglet Demandes de Recrutement : tu y vois les demandes à traiter et celles que tu as déjà décidées. Accepter crée une offre en brouillon avec les informations du manager, que tu complètes ensuite ; refuser demande une raison, que le manager lira. Une demande décidée par une autre personne du service RH n'apparaît plus dans ta liste.",
  }),
  definir({
    id: "J-REC-29", exemple: "Comment cocher les tâches de la checklist d'onboarding ?", droits: RH_SEUL, sources: ["RG-REC-31"], sensible: true, chemin: "onboarding",
    lien: lienMenu("/recrutement/onboarding", "Ouvrir « Onboarding »", "/recrutement/onboarding"),
    plus: ["valider les tâches d'intégration", "cocher la remise du matériel", "décocher une tâche d'accueil", "qui coche accès informatiques"],
    texte: "Dans la fiche d'onboarding, coche chaque tâche au fur et à mesure : accueil RH, remise du matériel, accès informatiques, présentation de l'équipe, formation d'intégration et fin de période d'essai. Seul le service RH y a accès : le manager ne voit pas l'onboarding. Chaque case garde la date, l'heure et l'auteur, et on peut la décocher.",
  }),
  definir({
    id: "J-REC-30", exemple: "Comment est calculé l'avancement de l'onboarding ?", droits: RH_SEUL, sources: ["RG-REC-31", "RG-REC-32"], sensible: true, chemin: "onboarding",
    lien: lienMenu("/recrutement/onboarding", "Ouvrir « Onboarding »", "/recrutement/onboarding"),
    plus: ["pourcentage d'avancement de l'intégration", "pourquoi l'avancement est sur cinq tâches", "tâche sans objet onboarding", "avancement de la fiche d'accueil"],
    texte: "L'avancement est le nombre de tâches cochées divisé par le nombre de tâches applicables, arrondi à l'unité. La tâche de fin de période d'essai ne compte pas quand elle est sans objet, par exemple pour un stage ou un freelance : l'avancement se calcule alors sur une tâche de moins. Aucune échéance n'est imposée, sauf la fin de période d'essai.",
  }),
  definir({
    id: "J-REC-31", exemple: "Comment est calculée la fin de période d'essai ?", droits: RH_SEUL, sources: ["RG-REC-32"], sensible: true, chemin: "onboarding",
    lien: lienMenu("/recrutement/onboarding", "Ouvrir « Onboarding »", "/recrutement/onboarding"),
    plus: ["date de fin d'essai d'un nouvel arrivant", "durée de la période d'essai", "période d'essai d'un CDD", "pourquoi la fin d'essai n'est pas calculée"],
    texte: "Pour un CDI, la fin est calculée depuis la date d'arrivée avec la durée maximale légale de la catégorie : deux mois pour un employé, trois pour un agent de maîtrise ou technicien, quatre pour un cadre. Pour un CDD ou une alternance elle dépend du contrat et n'est pas calculée, et pour un stage ou un freelance elle est sans objet. La durée réelle est celle du contrat et le renouvellement n'est pas géré.",
  }),
  definir({
    id: "J-REC-32", exemple: "Comment corriger la date d'arrivée d'un nouvel arrivant ?", droits: RH_SEUL, sources: ["RG-REC-28", "RG-REC-32"], sensible: true, chemin: "onboarding",
    lien: lienMenu("/recrutement/onboarding", "Ouvrir « Onboarding »", "/recrutement/onboarding"),
    plus: ["modifier la date d'arrivée", "le nouveau arrive plus tard", "changer la date d'embauche prévue", "décaler l'arrivée d'une personne intégrée"],
    texte: "Ouvre la fiche d'onboarding de la personne et corrige la date d'arrivée : seul le service RH le peut. La fin de période d'essai est recalculée tout de suite à partir de la nouvelle date. Le changement est tracé dans l'historique de la fiche.",
  }),
  definir({
    id: "J-REC-33", exemple: "Comment créer le collaborateur et envoyer son lien d'activation ?", droits: RH_SEUL, sources: ["RG-REC-34", "RG-REC-109", "RG-REC-110"], sensible: true, chemin: "onboarding",
    lien: lienMenu("/recrutement/onboarding", "Ouvrir « Onboarding »", "/recrutement/onboarding"),
    plus: ["envoyer le lien d'activation au nouvel arrivant", "activer le compte du nouveau", "donner un accès au candidat intégré", "inviter le nouvel arrivant à se connecter"],
    texte: "Dans la fiche d'onboarding, clique sur Créer le collaborateur, contrôle les champs préremplis et valide : la fiche et le compte sont créés ensemble. La personne reçoit dans sa boîte personnelle un lien à usage unique puis un code pour activer son compte, et ses accès normaux s'ouvrent le jour de son arrivée. Tant qu'aucun service d'envoi réel n'est configuré, les messages se lisent dans la boîte d'envoi de démonstration.",
  }),
  definir({
    id: "J-REC-34", exemple: "Le nouvel arrivant n'a pas reçu son lien, que faire ?", droits: RH_SEUL, sources: ["RG-REC-110", "RG-REC-111"], sensible: true, chemin: "onboarding",
    lien: lienMenu("/recrutement/onboarding", "Ouvrir « Onboarding »", "/recrutement/onboarding"),
    plus: ["renvoyer le lien d'activation", "lien d'activation expiré", "le nouveau ne peut pas activer son compte", "mon futur collaborateur ne reçoit pas le mail"],
    texte: "Ouvre la fiche d'onboarding de la personne : le bloc du dossier d'arrivée indique où en est l'activation et permet de renvoyer le lien. Le lien ne sert qu'une fois et expire ; en démonstration, vérifie aussi la boîte d'envoi lisible par le service RH. Vérifie que l'adresse personnelle saisie est la bonne.",
  }),
  definir({
    id: "J-REC-36", exemple: "Que dois-je faire après avoir envoyé l'offre à un candidat ?", droits: MANAGER_SEUL, sources: ["RG-REC-12", "RG-REC-28", "RG-REC-30"], sensible: true, chemin: "recrutement", lien: LIEN_REC,
    plus: ["le candidat a accepté mon offre et après", "qui fait passer en intégré", "prochaine étape après offre envoyée", "après l'intégration d'un candidat que fait le manager"],
    texte: "Préviens le service RH hors de l'application : lui seul fait passer la carte en Intégré, avec la date d'arrivée. Il prépare ensuite l'arrivée, crée le collaborateur et son compte, et suit la checklist d'accueil ; tu n'as rien d'autre à faire dans l'application. Tu retrouveras la personne dans ton équipe une fois son compte créé.",
  }),
];

/** Formulations supplémentaires des fiches D-091 qui couvrent J-REC-01, 03 et 12. */
export const PLUS_ANCIENNES_REC: Record<string, string[]> = {
  FICHE_01: ["publier une annonce", "ajouter un recrutement", "nouvelle annonce d'emploi", "ouvrir une nouvelle offre", "comment lancer un recrutement"],
  FICHE_13: ["faire progresser une candidature", "kanban", "passer une candidature à l'étape suivante", "faire avancer une carte"],
  FICHE_21: ["checklist d'intégration", "préparer l'arrivée d'un nouveau", "fiche d'accueil d'un nouvel arrivant", "accueillir un nouveau collaborateur"],
};
