/**
 * Sujets « Gestion des temps et des absences » de Jules (chantier D-099). Une réponse = un fil naturel de deux à cinq phrases :
 * le chemin (comment), la règle en langage simple (process), puis la raison quand elle aide (pourquoi). Texte FIXE : aucune lecture, aucun nom, aucun chiffre.
 * Sources : docs/produit/jules-contenu-comment.md, docs/regles/jules-contenu-process.md (ses écarts priment), docs/rgpd/jules-contenu-pourquoi.md.
 * Les sujets déjà couverts par les fiches du lot D-091 (faire une demande d'absence, jours ouvrés, valider, importer, changer de vue, qui voit mes absences)
 * sont reliés à ces fiches par des formulations supplémentaires (voir `PLUS_ANCIENNES`).
 */
import { RH_MANAGER, RH_SEUL, T6, VUE_C, MANAGER_SEUL, definir, estC, apresVueC, lienMenu, type Sujet } from "./sujets-outils";

export const SUJETS_GTA: Sujet[] = [
  definir({
    id: "J-GTA-02", exemple: "Quels types d'absence existent ?", droits: T6, sources: ["RG-GTA-59", "RG-GTA-60", "RG-GTA-61"], chemin: "poser-conge",
    plus: ["quels types de congés", "quelles sortes d'absences", "différence entre CP et RTT", "quelle absence choisir", "types de congés disponibles"],
    lien: (p, v) => (estC(p, v) ? lienMenu("/absences/nouvelle", "Ouvrir « Faire une demande d'absence »", "/absences") : null),
    texte: (p, v) => apresVueC(p, v, "ouvre Faire une demande d'absence : le menu « Type » liste ce que ton contrat permet, par exemple congés payés, RTT, absence non rémunérée ou autre. Seuls les congés payés et les RTT font baisser ton solde, et seulement quand la demande est validée. Tous les types ne sont pas proposés à tout le monde, car cela dépend du contrat ; rien de ce qui relève de ta vie privée n'a à être saisi ici."),
  }),
  definir({
    id: "J-GTA-05", exemple: "Où est affiché mon solde ?", droits: T6, sources: ["RG-GTA-27", "RG-GTA-43", "RG-GTA-96"], chemin: "suivre-absences",
    plus: ["où voir mon solde", "afficher mes soldes", "où trouver mes RTT", "mon solde se trouve où"],
    lien: (p, v) => (estC(p, v) ? lienMenu("/absences", "Ouvrir « Mes absences »", "/absences") : null),
    texte: (p, v) => apresVueC(p, v, `ouvre Mes absences : ton solde est en haut de la page, en jours ouvrés. Il ne bouge qu'à la validation d'une demande ou à l'annulation d'une absence validée, et un statut sans compteur affiche « Non applicable ». Ton solde est à toi : ton manager décide de tes demandes sans avoir besoin de le voir. Si tu veux juste le chiffre, demande-moi « Combien de jours de congés me reste-t-il ? ».`),
  }),
  definir({
    id: "J-GTA-06", exemple: "Puis-je poser seulement le matin ?", droits: T6, sources: ["RG-GTA-54", "RG-GTA-55"], chemin: "poser-conge",
    plus: ["poser l'après-midi seulement", "matin seulement", "congé le matin", "poser un après-midi", "moitié de journée"],
    lien: (p, v) => (estC(p, v) ? lienMenu("/absences/nouvelle", "Ouvrir « Faire une demande d'absence »", "/absences") : null),
    texte: (p, v) => apresVueC(p, v, "ouvre Faire une demande d'absence : tu peux choisir le matin ou l'après-midi sur le premier et sur le dernier jour de la période, jamais au milieu. Pour un seul jour, tu choisis journée entière, matin ou après-midi. Une demi-journée compte un demi-jour, et si tu veux une demi-journée au milieu, fais deux demandes."),
  }),
  definir({
    id: "J-GTA-07", exemple: "Quels jours fériés sont retirés ?", droits: T6, sources: ["RG-GTA-51", "RG-GTA-52", "RG-GTA-53"],
    plus: ["le premier mai", "jour férié qui tombe un week-end", "liste des jours fériés", "Pâques Ascension Pentecôte", "lundi de Pentecôte", "pont entre deux jours fériés"],
    texte: () => "Les fêtes légales, dont Pâques, l'Ascension et la Pentecôte qui bougent chaque année, ne sont jamais décomptées de ta durée : la page Faire une demande d'absence les retire toute seule et te montre le résultat avant l'envoi. Un jour férié un week-end n'enlève rien, et un pont est bien décompté. Les fériés propres à l'Alsace-Moselle ne sont pas gérés, c'est une simplification assumée.",
  }),
  definir({
    id: "J-GTA-08", exemple: "Comment annuler une absence ?", droits: T6, sources: ["RG-GTA-77", "RG-GTA-78", "RG-GTA-79"], chemin: "suivre-absences",
    plus: ["annuler un congé", "supprimer ma demande", "j'ai changé d'avis pour mes congés", "retirer une absence", "annuler ma demande d'absence"],
    lien: (p, v) => (estC(p, v) ? lienMenu("/absences", "Ouvrir « Mes absences »", "/absences") : null),
    texte: (p, v) => apresVueC(p, v, "ouvre Mes absences, choisis ta demande puis clique sur Annuler. En attente, tu peux le faire à tout moment sans effet sur ton solde ; validée, tu peux jusqu'à la veille du début et ton solde est recrédité exactement. Une absence déjà commencée ne peut être annulée que par le service RH, et on n'annule pas à moitié : annule puis refais une demande."),
  }),
  definir({
    id: "J-GTA-09", exemple: "Où en est ma demande d'absence ?", droits: T6, sources: ["RG-GTA-65", "RG-GTA-71", "RG-GTA-76"], chemin: "suivre-absences",
    plus: ["mon congé est validé ?", "statut de ma demande", "ma demande est refusée pourquoi", "suivre ma demande", "ma demande est toujours en attente", "où vérifier si ma demande d'absence a été validée", "vérifier le statut de ma demande d'absence", "statut d'une demande d'absence déjà envoyée", "où voir le statut d'une demande d'absence", "où voir si mon congé est accepté"],
    lien: (p, v) => (estC(p, v) ? lienMenu("/absences", "Ouvrir « Mes absences »", "/absences") : null),
    texte: (p, v) => apresVueC(p, v, "ouvre Mes absences : la liste de tes demandes montre l'état de chacune, brouillon, en attente, validée, refusée ou annulée. En cas de refus, l'explication est affichée pour que tu comprennes, et elle n'est visible que de toi et de la personne qui décide. Si ton valideur change entre-temps, ta demande suit automatiquement le nouveau."),
  }),
  definir({
    id: "J-GTA-10", exemple: "Comment enregistrer une demande en brouillon ?", droits: T6, sources: ["RG-GTA-65", "RG-GTA-67", "RG-GTA-97"], chemin: "suivre-absences",
    plus: ["enregistrer sans envoyer", "brouillon de congé", "finir ma demande plus tard", "garder une demande de côté"],
    lien: (p, v) => (estC(p, v) ? lienMenu("/absences", "Ouvrir « Mes absences »", "/absences") : null),
    texte: (p, v) => apresVueC(p, v, "ouvre Faire une demande d'absence et choisis Enregistrer en brouillon : rien n'est envoyé et ton solde ne bouge pas. Tu le retrouves dans Mes absences pour le modifier, l'envoyer ou le supprimer quand tu veux. Un brouillon n'est vu que de toi, personne n'est prévenu tant que tu n'as pas envoyé."),
  }),
  definir({
    id: "J-GTA-11", exemple: "Où retrouver les demandes que j'ai traitées ?", droits: RH_MANAGER, sources: ["RG-GTA-77", "RG-GTA-80", "RG-GTA-83"], chemin: "historique-absences",
    plus: ["historique de mes validations", "ce que j'ai refusé", "mes décisions", "demandes déjà décidées", "retrouver une décision"],
    lien: lienMenu("/absences/historique", "Ouvrir « Historique »", "/absences"),
    texte: () => "Va dans Absences, puis l'onglet Historique : tu y retrouves ce que tu as validé ou refusé, y compris ce que tu as traité par délégation. Chaque décision est tracée dans un journal qui ne se modifie pas. Cette liste est la trace de tes propres décisions : elle sert à retrouver ce que tu as fait, pas à te surveiller.",
  }),
  definir({
    id: "J-GTA-12", exemple: "Comment déléguer mes validations ?", droits: RH_SEUL, sources: ["RG-GTA-80", "RG-GTA-98"], chemin: "delegation",
    plus: ["je pars en congé qui valide à ma place", "remplaçant pour valider", "délégation", "déléguer mes validations d'absence"],
    lien: lienMenu("/absences/delegation", "Ouvrir « Délégation »", "/absences"),
    texte: () => "Si tu es le RH désigné de ton service, va dans Absences, onglet Délégation, en vue RH : choisis la personne, le début et la fin. Une seule délégation à la fois, tu peux la retirer à tout moment, et elle ne couvre que les absences. La date de fin existe pour que la personne ne voie les demandes que le temps voulu. Les managers ne peuvent pas déléguer.",
  }),
  definir({
    id: "J-GTA-13", exemple: "Qui est absent cette semaine ?", droits: RH_MANAGER, sources: ["RG-GTA-85", "RG-GTA-120", "RG-GTA-136"], chemin: "accueil",
    plus: ["voir l'agenda de l'équipe", "qui est en congé", "voir les absents de la semaine", "agenda des absences", "absents de la semaine"],
    lien: lienMenu("/", "Ouvrir l'Accueil (agenda)", "/"),
    texte: () => "Ouvre l'Accueil : le bloc « Qui est absent cette semaine ? » réunit ta ligne hiérarchique si tu es manager, ou toute l'entreprise si tu es au service RH. Seules les absences validées y figurent, avec leur type et leurs dates : cela aide à s'organiser, et les documents justificatifs ne sont jamais montrés au manager. Tu peux changer de semaine, un an en arrière au plus.",
  }),
  definir({
    id: "J-GTA-14", exemple: "Comment déclarer une absence non rémunérée ?", droits: T6, sources: ["RG-GTA-59", "RG-GTA-63", "RG-GTA-64"], chemin: "poser-conge",
    plus: ["absence exceptionnelle", "autre absence", "congé spécial", "type autre dans la demande"],
    lien: (p, v) => (estC(p, v) ? lienMenu("/absences/nouvelle", "Ouvrir « Faire une demande d'absence »", "/absences") : null),
    texte: (p, v) => apresVueC(p, v, "ouvre Faire une demande d'absence et choisis « Absence non rémunérée » dans la liste déroulante sous les puces. La demande suit le circuit normal, ton valideur décide, mais ton solde n'est pas touché et aucune alerte de solde n'apparaît. Rien de ce qui relève de ta vie privée n'a à être saisi dans cette demande."),
  }),
  definir({
    id: "J-GTA-16", exemple: "Comment corriger les lignes en erreur après un import ?", droits: RH_SEUL, sources: ["RG-GTA-02", "RG-GTA-31", "RG-GTA-32", "RG-GTA-33"], chemin: "imports-a-traiter",
    plus: ["erreurs d'import", "lignes en erreur", "onglet à traiter", "pourquoi mon import a des erreurs", "lignes rejetées à l'import"],
    lien: lienMenu("/imports?onglet=a-traiter", "Ouvrir « À traiter »", "/collaborateurs"),
    texte: () => "Ouvre Collaborateurs, puis Importer et l'onglet À traiter. Une ligne rejetée, par exemple une date invalide ou un e-mail en double, se règle dans le fichier puis tu réimportes. Une ligne en incohérence, par exemple un manager inconnu, se corrige dans l'écran puis se valide, ou se rejette avec une explication, mais jamais sur ta propre ligne. Cet écran est réservé au service RH, car les lignes contiennent des données de fiche.",
  }),
  definir({
    id: "J-GTA-17", exemple: "Comment trouver un collaborateur ?", droits: RH_MANAGER, sources: ["RG-GTA-44", "RG-GTA-45", "RG-GTA-46"], chemin: "trouver-collaborateur",
    plus: ["chercher une fiche", "rechercher un collaborateur", "liste des salariés", "filtrer par service", "retrouver un collègue dans la liste"],
    lien: (p) => lienMenu("/collaborateurs", p === "RH_ADMIN" ? "Ouvrir « Collaborateurs »" : "Ouvrir « Équipe »", "/collaborateurs"),
    texte: (p) => `Ouvre ${p === "RH_ADMIN" ? "Collaborateurs" : "Équipe"} et tape le début d'un nom, d'un prénom, d'un poste ou d'un identifiant dans la recherche : deux lettres suffisent. Tu peux aussi filtrer par colonne. Tu ne trouves que les personnes de ton périmètre, ${p === "RH_ADMIN" ? "toute l'entreprise" : "ta ligne hiérarchique"} ; pour les autres, la recherche ne répond rien, comme si elles n'existaient pas.`,
  }),
  definir({
    id: "J-GTA-18", exemple: "Où voir ma fiche ?", droits: T6, sources: ["RG-GTA-47", "RG-GTA-49", "RG-GTA-98"],
    plus: ["mes informations personnelles", "mon contrat", "ma fiche personnelle", "ma fiche collaborateur"],
    lien: (p, v) => (estC(p, v) ? lienMenu("/moi", "Ouvrir « Ma fiche »", "/") : null),
    texte: (p, v) => apresVueC(p, v, "clique sur ton nom en haut de l'écran : c'est ta fiche. Elle est en lecture seule et n'est visible que de toi et du service RH ; ton manager n'y voit pas tout ce que toi tu vois, il n'en a pas besoin pour t'encadrer."),
  }),
  definir({
    id: "J-GTA-19", exemple: "Comment corriger une information de ma fiche ?", droits: T6, sources: ["RG-GTA-28", "RG-GTA-88", "RG-GTA-91"],
    plus: ["changer mon adresse", "une info est fausse sur ma fiche", "modifier une fiche", "corriger mon poste", "mes informations sont erronées"],
    texte: (p, v) => (p === "RH_ADMIN" && v === "rh"
      ? "La fiche vient du fichier RH et ne se modifie pas librement : corrige le fichier puis réimporte-le depuis Collaborateurs, bouton Importer. Seuls quelques avertissements d'import ouvrent une action Corriger, jamais sur ta propre fiche. Cela évite que des informations de contrat changent sans trace."
      : "Ta fiche est en lecture seule, parce qu'elle vient du fichier tenu par le service RH. Écris au service RH pour demander la correction : il garde la source officielle, donc rien ne change sans trace."),
  }),
  definir({
    id: "J-GTA-20", exemple: "Où voir mon équipe ?", droits: RH_MANAGER, sources: ["RG-GTA-46", "RG-GTA-96", "RG-GTA-115"], chemin: "trouver-collaborateur",
    plus: ["mes collaborateurs", "mes subordonnés", "voir mon équipe", "ma ligne hiérarchique", "liste de mon équipe"],
    lien: (p) => lienMenu("/collaborateurs", p === "RH_ADMIN" ? "Ouvrir « Collaborateurs »" : "Ouvrir « Équipe »", "/collaborateurs"),
    texte: (p) => p === "RH_ADMIN"
      ? "Ouvre Collaborateurs : tu y vois toute l'entreprise, avec une case pour inclure les inactifs. Un manager, lui, ne voit que sa ligne hiérarchique."
      : "Ouvre Équipe : tu y vois toute ta ligne hiérarchique, tes collaborateurs directs et indirects, plus ta propre fiche, et jamais les inactifs. Tu ne vois pas les collègues des autres lignes, car tu ne portes la responsabilité que de la tienne.",
  }),
  definir({
    id: "J-GTA-21", exemple: "À quoi sert mon tableau de bord ?", droits: MANAGER_SEUL, sources: ["RG-GTA-114", "RG-GTA-118", "RG-GTA-120"], chemin: "accueil",
    plus: ["tableau de bord manager", "ma page d'accueil", "vue d'ensemble de l'équipe", "dashboard", "que montre l'accueil"],
    lien: lienMenu("/", "Ouvrir l'Accueil", "/"),
    texte: () => "Ton tableau de bord est la page Accueil : les alertes, les demandes à valider (jamais les tiennes), qui est absent cette semaine, les jours d'absence du mois par personne et le solde moyen de l'équipe. Tout est calculé par le serveur et se met à jour après chaque décision. Il ne montre ni commentaire, ni document justificatif, ni suivi d'activité sur toi ou sur tes collègues : seulement ce qui sert à décider.",
  }),
  definir({
    id: "J-GTA-22", exemple: "Comment exporter une liste ?", droits: RH_MANAGER, sources: ["RG-GTA-104", "RG-GTA-105", "RG-GTA-106"],
    plus: ["exporter en excel", "télécharger la liste", "export pdf", "imprimer une liste", "exporter les collaborateurs"],
    texte: () => "Cherche le bouton Exporter en haut de la liste concernée : collaborateurs, absents de la semaine, demandes d'absence ou suivi d'une campagne, selon ton rôle. L'export contient ce que tu as déjà le droit de voir à l'écran, avec ta vue, sans commentaire ni document justificatif. Un fichier téléchargé sort de l'application : garde-le pour toi et supprime-le dès que tu n'en as plus besoin. Les documents PDF n'existent que pour les fiches d'accueil des nouveaux arrivants et pour les évaluations signées.",
  }),
  definir({
    id: "J-GTA-24", exemple: "Pourquoi un chiffre à côté d'Absences ?", droits: RH_MANAGER, sources: ["RG-GTA-118", "RG-GTA-119"], chemin: "valider",
    plus: ["la pastille à côté d'absences", "notification de demandes", "que veut dire le compteur", "compteur à valider"],
    lien: lienMenu("/absences/a-valider", "Ouvrir « Demandes à valider »", "/absences"),
    texte: () => "Le chiffre à côté d'Absences compte exactement les demandes qui attendent ta décision, en tant que valideur ou délégataire. Il ne compte jamais tes propres demandes, et il baisse d'un cran dès que tu valides ou refuses. Clique dessus pour les ouvrir.",
  }),
];

/** Formulations supplémentaires des fiches du lot D-091 qui couvrent déjà un sujet de ce chantier (même code, même texte, aucun test modifié). */
export const PLUS_ANCIENNES: Record<string, string[]> = {
  FICHE_09: ["je veux prendre des vacances", "poser des CP", "demander un jour de repos", "poser un conger", "poser des vacances", "comment prendre une semaine de repos"],
  FICHE_11: ["les week-ends comptent ?", "jours ouvrés", "combien de jours pour du vingt et un au quatre", "samedi dimanche congé", "comment on compte les jours"],
  FICHE_04: ["accepter une absence", "demandes en attente de validation", "refuser un congé", "où valider les congés de mon équipe", "valider une demande"],
  FICHE_06: ["charger les collaborateurs", "ajouter le fichier des collaborateurs", "import des salariés", "mettre à jour les collaborateurs", "importer le csv"],
  FICHE_17: ["où est le sélecteur de vue", "repasser en vue manager", "passer en vue collaborateur", "pourquoi changer de vue", "changer de vue"],
  FICHE_19: ["qui voit mes congés", "mon manager voit quoi", "mes absences sont visibles", "qui peut voir mes absences"],
};
