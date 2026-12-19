/**
 * Sujets « Onboarding / Offboarding » de Jules (plan Jules expert, lot L1) : réponse en un fil, texte FIXE (aucune lecture, aucun nom, aucun chiffre).
 * Sources : RG-REC-109 à 115, 121, 124, 127 ; RG-ONB-SEM, PAR, MAT, DOC ; RG-OFF-01 à 08 (docs/regles/module-b-recrutement.md). Le manager n'a pas accès à l'onboarding (D-248) :
 * les sujets du dossier d'arrivée et du départ sont réservés au RH ; « Mon arrivée », le questionnaire et le parrainage se lisent en vue Collaborateur.
 * Les mots interdits de Jules (motif, salaire, santé…) sont évités : on parle de « raison ».
 */
import { RH_SEUL, VUE_C, definir, lienMenu, type Sujet } from "./sujets-outils";

const ONB = lienMenu("/onboarding", "Ouvrir « Onboarding »", "/onboarding");
const DEPARTS = lienMenu("/onboarding/departs", "Ouvrir les départs", "/onboarding");

export const SUJETS_ONB: Sujet[] = [
  definir({
    id: "J-ONB-01", exemple: "Quelles sont les phases de l'onboarding ?", droits: RH_SEUL, sources: ["RG-REC-121"], sensible: true, chemin: "onboarding", lien: ONB,
    plus: ["comment fonctionne l'onboarding", "présentation de l'onboarding", "les étapes de l'intégration d'un nouvel arrivant", "comment est organisée la checklist d'accueil", "avant l'arrivée, premier jour, premier mois", "quelles tâches pour un nouveau"],
    texte: "La checklist est rangée en quatre phases : Avant l'arrivée pour les accès informatiques, Premier jour pour l'accueil, la remise du matériel et la présentation de l'équipe, Premier mois pour la formation d'intégration, et Période d'essai pour sa fin. Chaque tâche a une échéance calculée par l'application. Ouvre une fiche d'onboarding pour les voir dans cet ordre.",
  }),
  definir({
    id: "J-ONB-02", exemple: "Comment sont calculées les échéances de l'onboarding ?", droits: RH_SEUL, sources: ["RG-REC-121"], sensible: true, chemin: "onboarding", lien: ONB,
    plus: ["pourquoi cette date d'échéance", "échéance accès informatiques", "les dates des tâches d'accueil se modifient", "date limite d'une tâche d'intégration"],
    texte: "Les échéances ne se saisissent pas : elles se calculent à partir de la date d'arrivée. Les accès informatiques sont attendus le dernier jour ouvré avant l'arrivée, sans week-end ni jour férié, les tâches du premier jour à la date d'arrivée, la formation un mois après. Si la date d'arrivée est corrigée, toutes les échéances suivent toutes seules.",
  }),
  definir({
    id: "J-ONB-03", exemple: "Que veut dire « En retard » sur une tâche d'onboarding ?", droits: RH_SEUL, sources: ["RG-REC-121"], sensible: true, chemin: "onboarding", lien: ONB,
    plus: ["pourquoi une tâche est en retard", "tâche d'accueil en retard", "comment sortir du retard", "l'échéance est dépassée sur la checklist"],
    texte: "Une tâche non cochée dont l'échéance est passée apparaît en retard. Il suffit de la cocher une fois faite : son statut est mis à jour tout de suite et l'action est tracée. Les tâches de la checklist ne déclenchent pas de relance : seules les pièces manquantes du dossier d'arrivée sont relancées automatiquement (voir la question sur les relances de pièces).",
  }),
  definir({
    id: "J-ONB-04", exemple: "Où voir le suivi des premiers mois d'une recrue ?", droits: RH_SEUL, sources: ["RG-REC-124"], sensible: true, chemin: "onboarding", lien: ONB,
    plus: ["suivi d'intégration de trois mois", "point à mi-parcours avec le manager", "bilan d'intégration", "plan de suivi du nouvel arrivant"],
    texte: "La fiche d'onboarding contient le suivi des trois premiers mois : un questionnaire d'intégration au bout d'un mois, un point à mi-parcours avec le manager au bout de deux mois, puis un bilan au bout de trois mois. Chaque étape est Faite, Aujourd'hui, En retard ou À venir. Les échéances se recalculent si la date d'arrivée change.",
  }),
  definir({
    id: "J-ONB-05", exemple: "Qui répond au questionnaire d'intégration ?", droits: RH_SEUL, sources: ["RG-REC-124"], sensible: true, chemin: "onboarding", lien: ONB,
    plus: ["à quoi sert le questionnaire d'intégration", "pourquoi je ne vois pas les réponses", "questionnaire du premier mois", "le manager voit-il le questionnaire d'intégration"],
    texte: "Seule la personne recrutée répond, depuis son accueil, à partir d'un mois après son arrivée. Le questionnaire pose cinq questions avec une échelle à quatre niveaux, sans position neutre, et un commentaire facultatif. Seul le service RH lit les réponses, le manager de l'offre n'y a pas accès.",
  }),
  definir({
    id: "J-ONB-06", exemple: "Où est mon questionnaire d'intégration ?", droits: VUE_C, sources: ["RG-REC-124"], sensible: true,
    plus: ["je n'ai pas reçu mon questionnaire d'intégration", "quand répondre au questionnaire du premier mois", "questionnaire pour les nouveaux arrivants", "donner mon avis sur mon intégration"],
    texte: "Un mois après ton arrivée, une ligne « Ton questionnaire d'intégration est prêt » apparaît sur ton accueil, dans ce qu'il y a à faire maintenant. Clique dessus pour répondre : cela prend quelques minutes. Avant ce moment, le questionnaire n'est pas ouvert, et une fois envoyé, la ligne disparaît.",
  }),
  definir({
    id: "J-ONB-07", exemple: "Qu'est-ce que la vigilance d'intégration ?", droits: RH_SEUL, sources: ["RG-REC-127"], sensible: true, chemin: "onboarding", lien: ONB,
    plus: ["pourquoi une recrue est à surveiller", "risque de départ en période d'essai", "alerte sur un nouvel arrivant", "à surveiller dans la liste d'onboarding"],
    texte: "Pendant les premiers mois, une recrue est signalée à surveiller dans quelques cas précis : réponses très défavorables au questionnaire, questionnaire resté sans réponse trop longtemps, ou point à mi-parcours non fait. Chaque signal s'affiche avec sa raison en clair, sans note ni score. Aucun autre critère n'entre en jeu, jamais l'âge, le sexe, l'origine ni la situation personnelle.",
  }),
  definir({
    id: "J-ONB-08", exemple: "Comment un futur collaborateur accède-t-il à son espace ?", droits: RH_SEUL, sources: ["RG-REC-109", "RG-REC-110"], sensible: true, chemin: "onboarding", lien: ONB,
    plus: ["comment la recrue se connecte avant son arrivée", "lien d'activation du nouvel arrivant", "futur collaborateur et accès", "qu'est-ce que la page Mon arrivée"],
    texte: "Une fois le collaborateur créé depuis l'onboarding, la personne reçoit à sa boîte mail personnelle un lien personnel à usage unique, puis un second courriel avec un code. Jusqu'à la veille de son arrivée, elle ne voit que sa page Mon arrivée, rien d'autre dans l'application, même en tapant une adresse. Le jour de l'arrivée, elle a ses accès normaux de collaborateur.",
  }),
  definir({
    id: "J-ONB-09", exemple: "Que fait la recrue dans Mon arrivée ?", droits: RH_SEUL, sources: ["RG-REC-111", "RG-REC-112", "RG-REC-113", "RG-ONB-SEM-01", "RG-ONB-SEM-02"], sensible: true, chemin: "onboarding", lien: ONB,
    plus: ["dossier d'arrivée de la recrue", "justificatifs à déposer par le nouvel arrivant", "transmettre mon dossier au service RH", "ma première semaine"],
    texte: "Elle vérifie ou corrige ses informations personnelles, dépose les pièces demandées (contrat signé, pièce d'identité, justificatif de sécurité sociale, RIB), puis clique sur Transmettre mon dossier au service RH : elle ne peut plus rien modifier ensuite. Une semaine avant l'arrivée apparaît aussi Ma première semaine, avec son manager et ses collègues, prénom, nom et poste seulement. Tu retrouves son dossier dans la fiche d'onboarding.",
  }),
  definir({
    id: "J-ONB-10", exemple: "Que fait « DPAE effectuée » dans le dossier d'arrivée ?", droits: RH_SEUL, sources: ["RG-REC-114"], sensible: true, chemin: "onboarding", lien: ONB,
    plus: ["pourquoi je ne peux pas cliquer sur DPAE effectuée", "quand les justificatifs sont supprimés", "déclaration préalable à l'embauche dans l'application", "dossier transmis et DPAE"],
    texte: "La déclaration se fait hors de l'application : tu consultes les pièces, tu fais la démarche, puis tu cliques sur DPAE effectuée. Le bouton n'est actif que si le dossier est transmis et si toutes les pièces sont validées par le service RH. Dans la même opération, tous les justificatifs sont supprimés, tout ou rien, et seule une trace sans contenu reste.",
  }),
  definir({
    id: "J-ONB-11", exemple: "Comment choisir le parrain d'une recrue ?", droits: RH_SEUL, sources: ["RG-ONB-PAR-01", "RG-ONB-PAR-03"], sensible: true, chemin: "onboarding", lien: ONB,
    plus: ["à quoi sert un parrain d'intégration", "qui peut être parrain", "désigner un parrain pour le nouvel arrivant", "buddy d'intégration"],
    texte: "Dans le dossier d'onboarding, le service RH choisit un parrain : un collaborateur en poste, du même service que l'offre, qui n'est ni le manager de l'offre ni la recrue. Le parrain voit seulement le nom, le poste, la date d'arrivée et ses trois tâches. Il apparaît aussi dans Ma première semaine de la recrue.",
  }),
  definir({
    id: "J-ONB-12", exemple: "Je suis parrain : que dois-je faire ?", droits: VUE_C, sources: ["RG-ONB-PAR-02", "RG-ONB-PAR-03"], sensible: true, lien: lienMenu("/parrainage", "Ouvrir « Mes parrainages »", "/parrainage"),
    plus: ["mes tâches de parrain", "où cocher mon parrainage", "présenter l'équipe à la recrue", "comment accompagner un nouvel arrivant"],
    texte: "Tu as trois tâches : présenter l'équipe le premier jour, déjeuner avec la recrue pendant la première semaine, et faire un point au bout d'un mois. Quand une tâche arrive à échéance dans la semaine, une ligne Parrainage apparaît dans tes tâches. Tu les coches dans Mes parrainages, le temps que dure le parrainage.",
  }),
  definir({
    id: "J-ONB-13", exemple: "Qui coche la checklist matériel d'une arrivée ?", droits: RH_SEUL, sources: ["RG-ONB-MAT-01", "RG-ONB-MAT-02", "RG-ONB-MAT-03"], sensible: true, chemin: "onboarding", lien: ONB,
    plus: ["checklist du poste de travail du nouvel arrivant", "préparer l'ordinateur et la messagerie", "matériel en retard avant une arrivée", "qui peut cocher une tâche matériel"],
    texte: "Seul le service RH gestionnaire coche ou décoche les tâches matériel : l'action est tracée avec la personne et l'instant. Les échéances se calculent avant la date d'arrivée, le poste de travail d'abord puis la messagerie. Si l'arrivée est dans moins de deux semaines et qu'une tâche obligatoire est en retard, elle apparaît dans tes tâches.",
  }),
  definir({
    id: "J-ONB-14", exemple: "Quels documents d'accueil puis-je générer ?", droits: RH_SEUL, sources: ["RG-ONB-DOC-01", "RG-REC-119"], sensible: true, chemin: "onboarding", lien: ONB,
    plus: ["lettre d'accueil de la recrue", "avenant de mobilité interne", "où est le contrat de travail du nouvel arrivant", "documents pour un nouveau collaborateur"],
    texte: "Depuis la fiche d'onboarding, le service RH génère la lettre d'accueil pour tous les dossiers, et l'avenant de mobilité interne seulement pour une candidature interne. Le contrat de travail reste l'offre de contrat au format PDF, déjà envoyée au candidat. Ces documents ne sont pas conservés par l'application.",
  }),
  // ---- Offboarding : départs ----
  definir({
    id: "J-ONB-15", exemple: "Où est-ce que je dépose mon RIB et ma pièce d'identité pour mon arrivée ?", droits: VUE_C, sources: ["RG-REC-112"], sensible: true,
    plus: ["où déposer mon contrat signé", "comment envoyer mes documents avant mon arrivée", "dépôt de mes pièces administratives", "ma pièce d'identité pour mon arrivée", "mon RIB pour la paie du nouvel arrivant", "il me reste des pièces à fournir"],
    texte: "Tu déposes tes pièces dans Mon arrivée, avec le lien personnel reçu par courriel à ton adresse personnelle : contrat de travail signé, pièce d'identité, justificatif de sécurité sociale et RIB, en PDF, JPG ou PNG. Chaque pièce porte son état : en attente de vérification, validée ou refusée avec la raison, et tu peux redéposer une pièce refusée. Les pièces sont attendues sept jours avant ton arrivée, avec un rappel par courriel s'il en manque. Je ne vois pas le contenu de tes pièces et je ne décide jamais de leur validité : c'est le service RH qui vérifie.",
  }),
  definir({
    id: "J-ONB-16", exemple: "Comment valider ou refuser une pièce déposée par une recrue ?", droits: RH_SEUL, sources: ["RG-ONB-PIE-02", "RG-ONB-PIE-03"], sensible: true, chemin: "onboarding", lien: ONB,
    plus: ["vérifier le contrat signé d'un nouvel arrivant", "refuser un RIB illisible", "pièce déposée par la recrue à contrôler", "que voit la recrue quand je refuse une pièce", "compteur de pièces du dossier d'arrivée"],
    texte: "Ouvre la fiche d'onboarding, onglet Dossier d'arrivée : chaque pièce déposée a les boutons Valider et Refuser. Le refus demande une raison courte, que la personne voit tout de suite pour redéposer ; si son dossier était transmis, il est rouvert. Une pièce validée ne se modifie plus. Le compteur indique les pièces déposées et validées sur le total demandé, et la DPAE ne s'enregistre que lorsque toutes les pièces sont validées. La décision reste la tienne : aucune pièce n'est analysée automatiquement.",
  }),
  definir({
    id: "J-ONB-17", exemple: "Quand les pièces manquantes sont-elles relancées ?", droits: RH_SEUL, sources: ["RG-ONB-REL-01"], sensible: true, chemin: "onboarding", lien: ONB,
    plus: ["relance automatique des pièces", "rappel au nouvel arrivant pour ses documents", "combien de relances de pièces", "la recrue n'a pas déposé ses pièces"],
    texte: "Une relance part par courriel à l'adresse personnelle de la personne une semaine, trois jours puis la veille avant son arrivée, une seule fois par échéance, tant que son dossier n'est pas transmis. Elle liste ce qui manque, y compris les pièces refusées. Ce sont des règles fixes : aucune intelligence artificielle n'intervient dans les relances.",
  }),
  definir({
    id: "J-OFF-01", exemple: "Comment ouvrir un dossier de départ ?", droits: RH_SEUL, sources: ["RG-OFF-01", "RG-OFF-02"], sensible: true, chemin: "onboarding", lien: DEPARTS,
    plus: ["comment ouvrir le départ d'un salarié", "départ d'un salarié", "enregistrer le départ d'un collaborateur", "démarrer un offboarding", "déclarer une sortie", "qui voit la raison du départ"],
    texte: "Seul le service RH gestionnaire ouvre un dossier de départ : tu choisis le collaborateur, la date de départ et la raison dans une liste fermée. Il ne peut y avoir qu'un dossier ouvert par collaborateur. La raison n'est visible que du service RH, ni du manager ni du collaborateur, et elle ne figure pas dans le journal.",
  }),
  definir({
    id: "J-OFF-02", exemple: "Que contient la checklist de départ et comment la clôturer ?", droits: RH_SEUL, sources: ["RG-OFF-03", "RG-OFF-04", "RG-OFF-05"], sensible: true, chemin: "onboarding", lien: DEPARTS,
    plus: ["clôturer un départ", "pourquoi je ne peux pas clôturer le dossier de départ", "tâches obligatoires de départ", "couper les accès d'un collaborateur qui part"],
    texte: "La checklist est fixe, avec les références légales de chaque tâche, et ses échéances se calculent à partir de la date de départ. La clôture n'est possible que lorsque toutes les tâches obligatoires sont faites, elle est tracée et ne se rouvre pas. Rien ne se supprime et aucun compte ne se désactive automatiquement : la fin des accès est une tâche que tu coches à la main.",
  }),
  definir({
    id: "J-OFF-03", exemple: "Pourquoi un dossier de départ s'est-il ouvert tout seul ?", droits: RH_SEUL, sources: ["RG-OFF-06"], sensible: true, chemin: "onboarding", lien: DEPARTS,
    plus: ["départ automatique d'un CDD", "badge automatique sur un départ", "fin d'alternance et dossier de départ", "bandeau dans la liste des départs"],
    texte: "Chaque jour, l'application repère les CDD et les alternances dont la fin tombe dans les trente jours et qui n'ont aucun dossier de départ. Elle ouvre alors un dossier en cours à la date de fin du contrat, avec le badge Automatique et un bandeau dans la liste. Tu peux le compléter comme n'importe quel autre dossier.",
  }),
  definir({
    id: "J-OFF-04", exemple: "Comment le préavis est-il calculé ?", droits: RH_SEUL, sources: ["RG-OFF-07"], sensible: true, chemin: "onboarding", lien: DEPARTS,
    plus: ["durée du préavis d'un départ", "préavis d'une démission", "préavis selon l'ancienneté", "pourquoi aucun préavis sur un CDD"],
    texte: "Il n'y a pas de préavis pour une fin de CDD, une fin d'alternance ou une rupture conventionnelle. Pour un licenciement ou un départ en retraite, la durée dépend de l'ancienneté. Pour une démission, la loi ne fixe pas de minimum : la durée proposée est à confirmer, car la convention collective et le contrat priment toujours.",
  }),
  definir({
    id: "J-OFF-05", exemple: "Quels documents de sortie puis-je générer ?", droits: RH_SEUL, sources: ["RG-OFF-08"], sensible: true, chemin: "onboarding", lien: DEPARTS,
    plus: ["certificat de travail", "reçu pour solde de tout compte", "attestation pour France Travail", "documents de fin de contrat"],
    texte: "Pour un CDI, un CDD ou une alternance, tu génères à la demande le certificat de travail, le récapitulatif pour France Travail et le reçu pour solde de tout compte. Les montants du reçu sont à compléter depuis la paie. Ces documents sont réservés au service RH, ne sont jamais conservés et leur téléchargement est tracé ; un stage ou une mission freelance n'en a pas.",
  }),
];

/** Formulations supplémentaires des fiches du lot D-091 sur ce thème : aucune pour l'instant (les fiches existantes gardent leur texte). */
export const PLUS_ANCIENNES_ONB: Record<string, string[]> = {};
