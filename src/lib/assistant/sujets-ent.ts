/**
 * Sujets « Entretiens et performance » de Jules (chantier D-099) : réponse en un fil, texte FIXE, aucune lecture, aucun nom, aucun chiffre.
 * Écarts du PROCESS appliqués (ils priment sur le COMMENT) : J-ENT-04 (le collaborateur ne « soumet » pas : c'est l'évaluateur), J-ENT-09 (aucune correction après
 * signature dans l'application), J-ENT-21 (la clôture ne bloque pas la saisie), J-ENT-22 (pas de moment de lecture annoncé), J-ENT-13 (qui peut mettre à jour :
 * la personne évaluée et son évaluateur ; le service RH lit seulement). J-ENT-17 et J-ENT-18 : un chemin SANS donnée, réservé au service RH en vue RH (avis RGPD, 5c).
 * Les sujets J-ENT-01 et J-ENT-05 sont portés par les fiches du lot D-091 (où retrouver un entretien, « Vu et pris connaissance ») : voir `PLUS_ANCIENNES_ENT`.
 * Toutes ces fiches sont sensibles [S] : affichées puis effacées, jamais dans les questions récentes (D-101).
 */
import { RH_MANAGER, RH_SEUL, T6, MANAGER_SEUL, definir, estC, apresVueC, lienMenu, type Sujet } from "./sujets-outils";
import type { Intention } from "./intentions";

const ENTRETIENS = lienMenu("/entretiens", "Ouvrir « Entretiens »", "/entretiens");
const EVALUE_OU_EVALUATEUR: Intention["droits"] = [
  { profil: "RH_ADMIN", vue: "rh" }, { profil: "RH_ADMIN", vue: "collaborateur" }, { profil: "MANAGER", vue: "manager" },
  { profil: "MANAGER", vue: "collaborateur" }, { profil: "COLLABORATEUR", vue: "collaborateur" },
];
const S = { sensible: true as const, chemin: "entretiens" as const };
const lienC = (p: string, v: string) => (estC(p, v) ? ENTRETIENS : null);

export const SUJETS_ENT: Sujet[] = [
  definir({
    id: "J-ENT-02", exemple: "Comment lancer une campagne d'entretiens ?", droits: RH_SEUL, sources: ["RG-ENT-01", "RG-ENT-02", "RG-ENT-03", "RG-ENT-20"], ...S, lien: ENTRETIENS,
    plus: ["lancer une campagne", "créer une campagne", "démarrer les entretiens annuels", "nouvelle campagne"],
    texte: "Va dans Entretiens, onglet Campagnes, puis Nouvelle campagne : nom unique, type annuel, parcours ou mi-année, date de début, clôture postérieure et population. Lancer crée un seul entretien par personne ciblée, en Brouillon, une seule fois. La population est figée au lancement : seul le service RH lance une campagne pour que tout le monde soit traité de la même façon.",
  }),
  definir({
    id: "J-ENT-03", exemple: "Comment suivre l'avancement d'une campagne ?", droits: RH_SEUL, sources: ["RG-ENT-12", "RG-ENT-14", "RG-ENT-24"], ...S, lien: ENTRETIENS,
    plus: ["avancement de la campagne", "qui n'a pas fini", "suivi des entretiens de la campagne", "relancer les évaluateurs en retard"],
    texte: "Ouvre Entretiens, onglet Campagnes, puis la campagne : tu vois le pourcentage de signés, la répartition par statut et les retardataires avec leur évaluateur. Tu peux relancer les évaluateurs en retard, une fois par jour au plus, uniquement dans l'application. Le suivi montre l'avancement et jamais le contenu : tu sais qui en est où sans lire ce qui a été écrit.",
  }),
  definir({
    id: "J-ENT-04", exemple: "Comment remplir mon entretien ?", droits: T6, sources: ["RG-ENT-05", "RG-ENT-06", "RG-ENT-09", "RG-ENT-14"], ...S, lien: lienC,
    plus: ["préparer mon entretien annuel", "mon bilan de l'année", "compléter mon formulaire d'entretien", "écrire mon bilan"],
    texte: (p, v) => apresVueC(p, v, "ouvre Entretiens, puis Mes entretiens : tu y écris ton bilan de l'année et tes souhaits d'évolution. Les notes, les objectifs et l'évaluation globale sont réservés à ton évaluateur, et tu les vois une fois l'entretien soumis par lui. Ensuite tu peux ajouter tes commentaires et faire Vu et pris connaissance. Ton bilan n'est lu que par toi et ton évaluateur : écris ce qui sert, sans détails de vie privée."),
  }),
  definir({
    id: "J-ENT-06", exemple: "Comment remplir le formulaire de l'évaluateur ?", droits: RH_MANAGER, sources: ["RG-ENT-05", "RG-ENT-06", "RG-ENT-07", "RG-ENT-08", "RG-ENT-13"], ...S, lien: ENTRETIENS,
    plus: ["évaluer mon collaborateur", "soumettre l'évaluation", "les sections du formulaire d'entretien côté manager", "côté évaluateur que dois-je remplir"],
    texte: "Va dans Entretiens, onglet Mon équipe (filtre À faire), ouvre l'entretien dont tu es l'évaluateur, remplis les sections puis clique sur Soumettre. Tu peux enregistrer à tout moment ; à la soumission, l'application vérifie les objectifs et leurs poids, toutes les compétences notées et l'évaluation globale, et le statut ne change pas si un contrôle échoue. Tu ne remplis que ta partie, et la personne évaluée ne peut pas modifier ton évaluation.",
  }),
  definir({
    id: "J-ENT-07", exemple: "Que veulent dire les statuts d'un entretien ?", droits: T6, sources: ["RG-ENT-05", "RG-ENT-14", "RG-ENT-22"], ...S, lien: lienC,
    plus: ["brouillon en cours soumis signé", "c'est quoi soumis", "statut de l'entretien", "que veut dire signé pour un entretien"],
    texte: "Le parcours est Brouillon, En cours, Soumis, puis Signé, sans retour arrière. Brouillon passe à En cours dès la première saisie, En cours à Soumis quand l'évaluateur soumet, et Soumis à Signé après la prise de connaissance puis la finalisation. Tant qu'un entretien n'est pas soumis, l'autre partie ne voit pas le brouillon ; à la signature, tout est figé.",
  }),
  definir({
    id: "J-ENT-08", exemple: "Comment finaliser un entretien ?", droits: RH_MANAGER, sources: ["RG-ENT-09", "RG-ENT-14"], ...S, lien: ENTRETIENS,
    plus: ["signer côté manager", "clôturer l'entretien", "signature de l'évaluateur", "finaliser l'évaluation"],
    texte: "Quand la personne évaluée a fait Vu et pris connaissance, ouvre l'entretien dans Mon équipe (filtre À faire) et clique sur Finaliser. Sans cette prise de connaissance, l'action est refusée, pour que la personne ait bien lu avant la clôture. L'entretien devient Signé, les deux dates sont enregistrées et plus personne ne le modifie.",
  }),
  definir({
    id: "J-ENT-09", exemple: "Peut-on modifier un entretien signé ?", droits: T6, sources: ["RG-ENT-10", "RG-ENT-15"], ...S, lien: lienC,
    plus: ["entretien verrouillé", "corriger après signature", "modifier après la signature", "un entretien signé est figé"],
    texte: "Non : un entretien signé est figé pour tout le monde, même pour le service RH, afin qu'on ne puisse pas réécrire le passé. Seuls le statut et le commentaire des objectifs continuent à vivre. Il reste lisible, exportable en PDF et dans l'historique, et il n'y a pas de correction dans l'application : une erreur découverte plus tard est consignée en dehors.",
  }),
  definir({
    id: "J-ENT-10", exemple: "Comment exporter un entretien en PDF ?", droits: T6, sources: ["RG-ENT-10", "RG-ENT-26"], ...S, lien: lienC,
    plus: ["exporter mon entretien", "pdf de l'entretien", "télécharger l'entretien signé", "imprimer mon entretien"],
    texte: (p, v) => apresVueC(p, v, "ouvre l'entretien signé et clique sur Exporter en PDF : le bouton n'existe que pour un entretien Signé. Le document contient les sections et les deux dates de signature, avec la mention « Document fictif ». Il contient des jugements personnels : ne l'envoie pas par messagerie et ne le laisse pas à l'impression."),
  }),
  definir({
    id: "J-ENT-11", exemple: "Où voir mes objectifs de l'année ?", droits: T6, sources: ["RG-ENT-15", "RG-ENT-16"], ...S, lien: lienC,
    plus: ["où sont mes objectifs", "objectifs de l'année", "où consulter mes objectifs"],
    texte: (p, v) => apresVueC(p, v, "ouvre Entretiens, puis Mes entretiens : tes objectifs sont ceux de ton dernier entretien annuel signé, avec leur statut et leur commentaire. Quand un nouvel entretien annuel est signé, les anciens objectifs sont clos ; sans entretien signé, tu lis « Aucun objectif fixé ». Ils ne sont visibles que de toi, de ton évaluateur et du service RH. Pour savoir lesquels sont en retard, demande-moi « Quels objectifs sont en retard ? »."),
  }),
  definir({
    id: "J-ENT-12", exemple: "Comment fixer les objectifs et leurs poids ?", droits: RH_MANAGER, sources: ["RG-ENT-06", "RG-ENT-08"], ...S, lien: ENTRETIENS,
    plus: ["poids des objectifs", "pourquoi cent pour cent", "ajouter un objectif à l'entretien", "la somme des poids"],
    texte: "Dans le formulaire d'entretien, section Objectifs : de trois à cinq objectifs, chacun avec un intitulé, un indicateur, une échéance et un poids entier, et la somme des poids doit faire exactement cent pour cent. Le total s'affiche pendant la saisie, mais le contrôle se fait à la soumission, pas à l'enregistrement. Cette règle rend chaque objectif clair et équitable, et protège la personne évaluée contre une évaluation floue.",
  }),
  definir({
    id: "J-ENT-13", exemple: "Comment mettre à jour l'avancement d'un objectif ?", droits: T6, sources: ["RG-ENT-10", "RG-ENT-15"], ...S, lien: lienC,
    plus: ["objectif atteint", "changer le statut d'un objectif", "avancement d'un objectif", "mettre à jour un objectif"],
    texte: "Une fois l'entretien signé, la personne évaluée et son évaluateur peuvent changer le statut d'un objectif (non démarré, en cours, atteint ou non atteint) et son commentaire. L'intitulé, l'indicateur, l'échéance et le poids ne bougent plus, et le service RH est en lecture seule. Chaque mise à jour garde la date, l'auteur et l'ancien statut.",
  }),
  definir({
    id: "J-ENT-14", exemple: "Où voir l'historique de mes entretiens passés ?", droits: T6, sources: ["RG-ENT-17"], ...S, lien: lienC,
    plus: ["mes anciens entretiens", "entretiens passés", "historique des entretiens", "mes derniers entretiens annuels"],
    texte: (p, v) => apresVueC(p, v, "ouvre Entretiens, puis Mes entretiens et descends jusqu'à l'historique : tu y retrouves tes derniers entretiens annuels signés, avec l'évaluation globale et une flèche d'évolution. Les entretiens de parcours, de mi-année ou non signés n'y figurent pas, et l'historique d'une autre personne ne t'est pas ouvert."),
  }),
  definir({
    id: "J-ENT-15", exemple: "Où voir la liste des entretiens que je conduis ?", droits: RH_MANAGER, sources: ["RG-ENT-04", "RG-ENT-12", "RG-ENT-14"], ...S, lien: ENTRETIENS,
    plus: ["entretiens en attente de réalisation", "ma liste d'entretiens en attente", "onglet à réaliser", "mes évaluations à réaliser"],
    texte: "Va dans Entretiens, onglet Mon équipe (filtre À faire) : c'est la liste de ceux dont tu es l'évaluateur et qui ne sont pas signés, avec un repère En retard après la clôture. Elle est recalculée si un collaborateur change de manager. Tu n'y vois pas les entretiens d'autres évaluateurs, car tu n'as pas à les voir. Pour savoir qui précisément, demande-moi « Quels collaborateurs ont un entretien à réaliser ? ».",
  }),
  definir({
    id: "J-ENT-16", exemple: "Où suivre l'avancement des entretiens de mon équipe ?", droits: MANAGER_SEUL, sources: ["RG-ENT-13", "RG-ENT-15"], ...S, lien: ENTRETIENS,
    plus: ["suivi de mon équipe", "où en sont mes équipes", "avancement de l'équipe", "onglet mon équipe"],
    texte: "Va dans Entretiens, onglet Mon équipe : tu y suis l'avancement de toute ta ligne hiérarchique, directs et indirects, en lecture seule quand tu n'es pas l'évaluateur. Le suivi montre où en est chacun, sans te donner le contenu du brouillon d'un collaborateur.",
  }),
  definir({
    id: "J-ENT-17", exemple: "Où est la grille des talents ?", droits: RH_SEUL, sources: ["RG-ENT-19", "RG-ENT-25", "RG-ENT-26"], sensible: true, chemin: "talents",
    lien: lienMenu("/entretiens?onglet=talents", "Ouvrir « Talents »", "/entretiens"),
    plus: ["où est la matrice des talents", "où trouver la 9-box dans l'application", "talent review", "page talents"],
    texte: "Ouvre Entretiens, onglet Talents. Cette grille est une vue de gestion réservée au service RH et aux managers, jamais visible d'un collaborateur, et elle contient des appréciations qui peuvent influencer une carrière, d'où ce cadre strict. Je ne donne aucune case ni aucun nom, seulement le chemin.",
  }),
  definir({
    id: "J-ENT-18", exemple: "Qui renseigne la seconde donnée de la grille des talents ?", droits: RH_SEUL, sources: ["RG-ENT-18", "RG-ENT-23", "RG-ENT-26"], sensible: true, chemin: "talents",
    lien: lienMenu("/entretiens?onglet=talents", "Ouvrir « Talents »", "/entretiens"),
    plus: ["qui saisit le potentiel", "où renseigner une case de la grille", "qui remplit la grille des talents", "saisir la seconde information de la grille"],
    texte: "Seul le service RH la saisit, depuis l'onglet Talents d'Entretiens, en vue RH, pour garder une méthode commune ; la saisie peut se faire par lot avec un récapitulatif et une confirmation. Un manager la consulte sans pouvoir la saisir, personne ne saisit la sienne, et le collaborateur concerné ne la voit jamais.",
  }),
  definir({
    id: "J-ENT-19", exemple: "Pourquoi un collaborateur n'est pas dans la campagne ?", droits: RH_MANAGER, sources: ["RG-ENT-02", "RG-ENT-20"], ...S, lien: ENTRETIENS,
    plus: ["collaborateur manquant dans la campagne", "pourquoi il n'est pas dans la campagne", "personne absente de la campagne"],
    texte: "La population d'une campagne est figée au lancement, parmi les personnes actives correspondant au filtre. Les freelances, les stagiaires et les personnes devenues inactives en sont exclus, et un arrivant après le lancement n'est pas ajouté. Je ne peux pas te dire laquelle de ces causes s'applique à une personne, car cela pourrait révéler son contrat ou son statut : demande au service RH, qui a le droit de vérifier.",
  }),
  definir({
    id: "J-ENT-20", exemple: "Quels sont les types d'entretien ?", droits: RH_MANAGER, sources: ["RG-ENT-01", "RG-ENT-11", "RG-ENT-16"], ...S, lien: ENTRETIENS,
    plus: ["entretien annuel ou professionnel", "différence entre annuel et mi-année", "entretien de parcours", "types d'entretien d'une campagne"],
    texte: "Il y en a trois, choisis au lancement de la campagne : l'annuel, avec notes et objectifs, qui alimente l'historique, les objectifs et la grille des talents ; la mi-année, qui a le même formulaire mais n'alimente rien ; et le parcours professionnel, un formulaire allégé sans notes ni objectifs. Le type s'affiche en haut de chaque entretien.",
  }),
  definir({
    id: "J-ENT-21", exemple: "Que se passe-t-il après la date de clôture d'une campagne ?", droits: RH_MANAGER, sources: ["RG-ENT-12", "RG-ENT-21", "RG-ENT-24"], ...S, lien: ENTRETIENS,
    plus: ["date limite de la campagne", "campagne clôturée", "retard après la clôture", "repousser la clôture"],
    texte: "Passé la clôture, les entretiens non signés deviennent des retardataires avec le repère En retard, mais la saisie n'est pas bloquée et un entretien commencé peut se terminer. Le service RH peut repousser la clôture, ce qui peut rouvrir la campagne, et relancer les évaluateurs en retard.",
  }),
  definir({
    id: "J-ENT-22", exemple: "Où parler de mon évolution professionnelle ?", droits: T6, sources: ["RG-ENT-06", "RG-ENT-11"], ...S, lien: lienC,
    plus: ["souhaits d'évolution", "souhaits de carrière", "demander une formation", "parler de mobilité"],
    texte: (p, v) => apresVueC(p, v, "ouvre Entretiens, puis Mes entretiens et remplis la section Souhaits d'évolution : mobilité, formation, évolution de poste. Elle est réservée à la personne évaluée, l'évaluateur ne la remplit pas, et tu es libre de la remplir : ne mets que ce que tu veux partager."),
  }),
  definir({
    id: "J-ENT-23", exemple: "Comment accéder à mon propre entretien de manager ?", droits: EVALUE_OU_EVALUATEUR, sources: ["RG-ENT-04", "RG-ENT-09", "RG-ENT-13"], ...S, lien: lienC,
    plus: ["ma propre évaluation de manager", "mon évaluation à moi", "je suis manager où est mon évaluation", "remplir mon propre bilan de manager"],
    texte: (p, v) => apresVueC(p, v, "ouvre Entretiens, puis Mes entretiens : c'est là que tu remplis et prends connaissance du tien. Ton évaluateur n'est jamais toi, et tu agis comme n'importe quel collaborateur, avec les droits d'un collaborateur : tu ne vois ainsi que ton entretien."),
  }),
  definir({
    id: "J-ENT-24", exemple: "Comment relancer un collaborateur qui n'a rien rempli ?", droits: RH_MANAGER, sources: ["RG-ENT-12", "RG-ENT-24"], ...S, lien: ENTRETIENS,
    plus: ["mon collaborateur n'a rien rempli", "relancer une personne", "bilan pas commencé", "relance d'un bilan"],
    texte: "Dans Mon équipe, filtre À faire, tu vois l'état de chacun, sans le contenu d'un brouillon. Il n'existe pas de relance automatique pour une personne qui n'a rien rempli, et Jules comme l'application n'envoient aucun message à ta place : relance la personne toi-même. Seul le service RH peut relancer les évaluateurs en retard après la clôture.",
  }),
];

/** Formulations supplémentaires des fiches D-091 qui couvrent J-ENT-01 et J-ENT-05. */
export const PLUS_ANCIENNES_ENT: Record<string, string[]> = {
  FICHE_02: ["retrouver l'entretien annuel", "où se trouve mon entretien annuel", "trouver mes entretiens"],
  FICHE_15: ["valider mon entretien", "ça veut dire quoi vu et pris connaissance", "faire vu et pris connaissance", "prendre connaissance de mon entretien"],
};
