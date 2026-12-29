/**
 * Sujets « People analytics » de Jules (plan Jules expert, lot L2) : explication des écrans et des indicateurs, texte FIXE (aucune lecture, aucun chiffre ni nom).
 * Jules explique comment lire et construire ; il ne donne aucune valeur chiffrée (les chiffres restent à l'écran, avec leurs seuils d'anonymat).
 * Sources : RG-TBRH-02, 06, 12 ; RG-PIN-01, 02, 06 à 09, 11, 12 ; RG-REC-122, 125 ; RG-PA-RAP-01 à 07 ; RG-STA-01. Réservé au RH en vue RH (RG-PIN-02) ;
 * le manager reçoit une explication sans aucune donnée. Mots interdits de Jules évités (salaire, motif, santé, potentiel…).
 */
import { RH_MANAGER, RH_SEUL, definir, lienMenu, type Sujet } from "./sujets-outils";

const PA = lienMenu("/people-analytics", "Ouvrir « People analytics »", "/people-analytics");

export const SUJETS_PA: Sujet[] = [
  definir({
    id: "J-PA-01", exemple: "Que contient People analytics ?", droits: RH_SEUL, sources: ["RG-TBRH-02", "RG-PIN-01"], sensible: true, chemin: "people-analytics" as const, lien: PA,
    plus: ["à quoi sert la page people analytics", "les onglets de people analytics", "où voir les statistiques RH", "tableau de bord des indicateurs RH"],
    texte: "People analytics regroupe cinq onglets : Tableau de bord pour un chiffre par sujet, Effectifs pour savoir qui nous sommes, Recrutement pour les candidatures, les délais et la qualité, Rapports pour construire et exporter des tableaux sur mesure, et People Insights pour les points à lire avec prudence. Un seul filtre de service et de période est partagé entre les onglets. Tous les chiffres sont calculés par le serveur.",
  }),
  definir({
    id: "J-PA-02", exemple: "Quelles cartes montre le tableau de bord ?", droits: RH_SEUL, sources: ["RG-TBRH-02", "RG-TBRH-12"], sensible: true, chemin: "people-analytics" as const, lien: PA,
    plus: ["les cartes du tableau de bord RH", "indicateurs de l'accueil RH", "pourquoi une carte n'apparaît pas", "combien d'indicateurs sur le tableau de bord"],
    texte: "Le tableau de bord affiche au plus six cartes, dans cet ordre fixe : Effectifs, Répartition, Absences, Recrutement, Entretiens et Onboarding. Chacune montre un chiffre principal et deux lignes de détail au plus. Si un module n'est pas disponible, sa carte n'est pas affichée plutôt qu'un zéro trompeur.",
  }),
  definir({
    id: "J-PA-03", exemple: "Pourquoi je vois « Autres (effectifs réduits) » ?", droits: RH_SEUL, sources: ["RG-TBRH-06", "RG-PA-RAP-02"], sensible: true, chemin: "people-analytics" as const, lien: PA,
    plus: ["pourquoi un service réduit n'est pas affiché", "seuil d'anonymat", "groupe regroupé dans autres effectifs", "pourquoi je ne vois pas le détail d'un groupe réduit"],
    texte: "Un groupe de moins de cinq personnes n'est jamais affiché seul, car un chiffre sur si peu de monde désignerait quelqu'un. Il est regroupé avec les autres groupes réduits dans une ligne Autres, et si ce regroupement reste trop réduits il est réuni au groupe le plus réduit visible. Le regroupement est fait par le serveur : le détail des groupes réduits n'est même pas envoyé à l'écran.",
  }),
  definir({
    id: "J-PA-04", exemple: "Que veut dire le taux d'absence ?", droits: RH_SEUL, sources: ["RG-PIN-06"], sensible: true, chemin: "people-analytics" as const, lien: PA,
    plus: ["comment est calculé l'absentéisme", "mesure de l'absentéisme d'une équipe", "ce qui compte dans le taux d'absentéisme", "taux d'absence de l'équipe"],
    texte: "C'est le nombre de jours d'absence pour cent jours ouvrés : les jours d'absence de l'équipe divisés par ses jours ouvrés théoriques. Seules les absences validées comptent, et une absence validée puis annulée ne compte plus. Le temps partiel n'est pas proratisé, et le type d'absence n'apparaît jamais.",
  }),
  definir({
    id: "J-PA-05", exemple: "Qu'est-ce que People Insights ?", droits: RH_SEUL, sources: ["RG-PIN-01", "RG-PIN-02", "RG-PIN-11"], sensible: true, chemin: "people-analytics" as const, lien: PA,
    plus: ["à quoi sert l'onglet insights", "aide à la lecture", "les trois indicateurs de people insights", "ancienneté absentéisme rotation"],
    texte: "People Insights propose trois chiffres de groupe : l'ancienneté, l'absentéisme par équipe et la rotation sur douze mois. C'est une aide à la lecture, pas une décision : ces chiffres décrivent des groupes, jamais une personne, sans score ni alerte. Il est réservé au service RH en vue RH.",
  }),
  definir({
    id: "J-PA-06", exemple: "Comment est calculée la rotation ?", droits: RH_SEUL, sources: ["RG-PIN-08"], sensible: true, chemin: "people-analytics" as const, lien: PA,
    plus: ["taux de rotation sur douze mois", "turnover de l'entreprise", "formule du turnover", "entrées et sorties sur l'année"],
    texte: "La rotation compare les sorties des douze derniers mois à l'effectif moyen, qui est la moyenne de l'effectif au début et à la fin de la période. Toute fin de contrat compte, sans distinction de raison. Si l'effectif moyen est trop faible, le chiffre est Non applicable plutôt qu'un pourcentage peu fiable.",
  }),
  definir({
    id: "J-PA-07", exemple: "Pourquoi je vois « Moins de cinq sorties » au lieu d'un nombre ?", droits: RH_SEUL, sources: ["RG-PIN-09"], sensible: true, chemin: "people-analytics" as const, lien: PA,
    plus: ["pourquoi le nombre de sorties est masqué", "moins de cinq entrées", "chiffre masqué sur les départs", "pourquoi pas de nombre exact de sorties"],
    texte: "Quand il y a une à quatre entrées ou sorties, l'écran écrit Moins de cinq au lieu du nombre, car un nombre aussi faible pourrait désigner une personne précise. Zéro est affiché tel quel, et à partir de cinq le nombre exact apparaît. Le taux et l'effectif moyen suivent la même prudence.",
  }),
  definir({
    id: "J-PA-08", exemple: "Pourquoi l'absentéisme de mon équipe n'est-il pas détaillé ?", droits: RH_SEUL, sources: ["RG-PIN-07"], sensible: true, chemin: "people-analytics" as const, lien: PA,
    plus: ["équipe de moins de dix personnes", "seuil de dix pour l'absentéisme", "service trop restreint pour afficher l'absentéisme", "autres effectifs réduits absentéisme"],
    texte: "Pour l'absentéisme, le seuil est plus strict : une équipe de moins de dix personnes n'est pas affichée seule, car l'absence d'une personne y serait trop visible. Elle est regroupée dans Autres, parfois fusionnée avec l'équipe suffisante la plus réduite. S'il n'y a pas assez de monde, le chiffre est Non applicable.",
  }),
  definir({
    id: "J-PA-09", exemple: "Pourquoi le manager n'a pas accès à People analytics ?", droits: RH_MANAGER, sources: ["RG-PIN-02"], sensible: true,
    plus: ["pourquoi je n'ai pas accès aux statistiques RH", "qui voit les indicateurs de people analytics", "le manager voit-il people insights", "les statistiques de people analytics sont réservées à qui"],
    texte: "Non, People analytics est réservé au service RH en vue RH, même pour un manager sur son équipe. Ces indicateurs reposent sur des entrées, des sorties et des absences de personnes que le manager n'a pas à voir. Le manager garde son propre tableau de bord et le suivi de ses offres de recrutement.",
  }),
  definir({
    id: "J-PA-10", exemple: "Où est le goulot de mon recrutement ?", droits: RH_SEUL, sources: ["RG-REC-122"], sensible: true, chemin: "statistiques-recrutement" as const, lien: lienMenu("/people-analytics?onglet=recrutement", "Ouvrir « Recrutement »", "/people-analytics"),
    plus: ["à quelle étape les candidats attendent", "temps passé dans chaque étape du recrutement", "étape la plus lente du recrutement", "taux de passage entre les étapes"],
    texte: "Dans l'onglet Recrutement, chaque étape active montre le temps moyen passé, le nombre de sorties, le nombre de candidatures en cours et le taux de passage à l'étape suivante. Le goulot est l'étape où la durée moyenne est la plus longue, mais une étape avec une seule sortie n'est jamais désignée goulot. Les filtres de service et de période s'appliquent.",
  }),
  definir({
    id: "J-PA-11", exemple: "Qu'est-ce que la qualité du recrutement ?", droits: RH_SEUL, sources: ["RG-REC-125"], sensible: true, chemin: "statistiques-recrutement" as const, lien: lienMenu("/people-analytics?onglet=recrutement", "Ouvrir « Recrutement »", "/people-analytics"),
    plus: ["rétention à trois mois des recrues", "satisfaction d'intégration", "les recrues restent-elles", "qualité d'embauche par source"],
    texte: "Elle mesure deux choses pour les recrues qui ont une fiche d'onboarding : la part encore sous contrat trois mois après l'arrivée, et la satisfaction d'intégration issue du questionnaire du premier mois. La satisfaction ne s'affiche qu'à partir de cinq questionnaires, pour garder l'anonymat. Les résultats sont aussi donnés par source de recrutement.",
  }),
  definir({
    id: "J-PA-12", exemple: "Comment construire un rapport sur mesure ?", droits: RH_SEUL, sources: ["RG-PA-RAP-01", "RG-PA-RAP-02", "RG-PA-RAP-03", "RG-PA-RAP-06"], sensible: true, chemin: "rapport-pa" as const, lien: lienMenu("/people-analytics?onglet=rapports", "Ouvrir « Rapports »", "/people-analytics"),
    plus: ["créer un tableau personnalisé", "exporter un rapport en CSV", "choisir une dimension et une mesure", "rapport par tranche d'âge"],
    texte: "Dans l'onglet Rapports, tu choisis un jeu de données, effectifs ou recrutement, puis une dimension et une mesure dans des listes fermées : aucune requête libre et aucune colonne nominative. Les groupes de moins de cinq personnes sont regroupés, et un export CSV est possible sans formule de tableur injectée. La tranche d'âge est une dimension de groupe, jamais un âge individuel.",
  }),
  definir({
    id: "J-PA-13", exemple: "Comment comparer mes chiffres aux références du marché ?", droits: RH_SEUL, sources: ["RG-PA-RAP-04", "RG-PA-RAP-05"], sensible: true, chemin: "marche-pa" as const, lien: lienMenu("/people-analytics?onglet=marche", "Ouvrir « Marché »", "/people-analytics"),
    plus: ["références externes", "benchmark du marché", "ajouter une valeur de référence", "écart avec le marché"],
    texte: "Dans l'onglet Marché, une table de références est éditable : chaque ligne porte un indicateur, une valeur, une unité, une année et une source obligatoire, et rien n'est pré-rempli. L'écart avec la valeur de l'entreprise n'apparaît que si l'indicateur correspond et si la valeur de l'entreprise s'appuie sur au moins cinq personnes.",
  }),
  definir({
    id: "J-PA-14", exemple: "Comment est calculé le taux d'acceptation des offres ?", droits: RH_SEUL, sources: ["RG-PA-RAP-07"], sensible: true, chemin: "people-analytics" as const, lien: lienMenu("/people-analytics?onglet=recrutement", "Ouvrir « Recrutement »", "/people-analytics"),
    plus: ["offres acceptées et refusées", "taux d'acceptation du contrat", "combien de candidats acceptent l'offre", "réponse du candidat à l'offre"],
    texte: "Le taux d'acceptation est le nombre d'offres acceptées divisé par les offres acceptées plus les offres refusées, d'après la réponse que tu saisis dans le suivi de l'offre. Les candidatures sans réponse ne comptent pas. Sous cinq réponses connues dans un groupe, l'écran affiche n.d.",
  }),
  definir({
    id: "J-PA-15", exemple: "Que ne montre jamais People analytics ?", droits: RH_SEUL, sources: ["RG-PIN-12", "RG-PIN-11"], sensible: true, chemin: "people-analytics" as const, lien: PA,
    plus: ["pourquoi pas de score individuel", "y a-t-il une prédiction de départ", "peut-on lister les personnes", "est-ce qu'il y a un classement"],
    texte: "Jamais de prédiction de départ, d'absence ou de performance, ni de score individuel. Jamais de liste de personnes, de classement, de nom ou de matricule, jamais de type d'absence, ni de résultat d'entretien ou d'évaluation. C'est voulu : les indicateurs décrivent des groupes et aident à lire, ils ne décident de rien.",
  }),
  definir({
    id: "J-PA-16", exemple: "Comment filtrer People analytics par service et par période ?", droits: RH_SEUL, sources: ["RG-STA-01"], sensible: true, chemin: "people-analytics" as const, lien: PA,
    plus: ["changer la période des statistiques", "filtrer les indicateurs par service", "le filtre reste-t-il en changeant d'onglet", "choisir une période de recrutement"],
    texte: "Un seul filtre de service et de période est porté par l'adresse de la page et conservé quand tu changes d'onglet. Dans l'onglet Recrutement, un filtre plus fin par offre, statut et dates reste propre à cet onglet. Les seuils d'anonymat s'appliquent après le filtre : un filtre très étroit peut donc faire passer un groupe dans Autres.",
  }),
];

export const PLUS_ANCIENNES_PA: Record<string, string[]> = {};
