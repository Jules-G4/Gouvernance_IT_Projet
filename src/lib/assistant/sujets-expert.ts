/**
 * Sujets ajoutés par le chantier « Jules expert » (D-660, audit du 18/12/2026) : Recrutement, Onboarding et Offboarding.
 * Texte FIXE, aucune lecture. Chaque texte reprend une règle ou une décision écrite (docs/regles/module-b-recrutement.md, docs/decisions.md) : rien n'est inventé.
 * Sources : RG-REC-02, 12, 21, 34, 160 à 163 ; RG-OFF-01, 03, 04 ; D-175, D-176, D-181, D-328, D-630.
 * Les mots interdits de Jules (salaire, motif…) restent refusés : aucun sujet ne les contient.
 */
import { RH_MANAGER, RH_SEUL, definir, lienMenu, type Sujet } from "./sujets-outils";

const REC = lienMenu("/recrutement", "Ouvrir « Recrutement »", "/recrutement");
const ONB = lienMenu("/onboarding", "Ouvrir « Onboarding »", "/onboarding");
const DEPARTS = lienMenu("/onboarding/departs", "Ouvrir les départs", "/onboarding");

export const SUJETS_EXPERT: Sujet[] = [
  definir({
    id: "J-REC-80", exemple: "Comment diffuser une offre sur LinkedIn et les autres sites ?", droits: RH_SEUL, sources: ["RG-REC-160", "D-328"], sensible: true, chemin: "recrutement", lien: REC,
    plus: ["comment diffuser mon offre sur linkedin", "diffuser une offre sur LinkedIn", "choisir les canaux de diffusion", "publier sur LinkedIn", "diffuser mon annonce sur Indeed", "multidiffusion", "mettre l'offre sur Welcome to the Jungle", "poster mon offre sur les job boards", "canaux d'une offre"],
    texte: "Dans la dernière page du formulaire d'offre, la rubrique « Diffusion » te laisse choisir les canaux : site carrière (toujours inclus), LinkedIn, Indeed, Welcome to the Jungle, APEC, France Travail, JobTeaser, cooptation ou autre. À part le site carrière, ce sont des informations de suivi : l'application n'envoie rien vers un site externe. À la publication, un post LinkedIn est publié automatiquement sur le profil de Jules (ce n'est pas une offre « Jobs » LinkedIn). Les agrégateurs lisent aussi le flux public des offres publiées.",
  }),
  definir({
    id: "J-REC-81", exemple: "Comment trier rapidement les nouvelles candidatures ?", droits: RH_MANAGER, sources: ["D-181", "RG-REC-13"], sensible: true, chemin: "recrutement", lien: REC,
    plus: ["trier les nouveaux", "trier les candidats présélectionnés", "mode tri des candidatures", "présélectionner ou refuser vite", "swipe des candidats", "passer en revue les nouvelles candidatures", "traiter les candidatures reçues"],
    texte: "Ouvre l'offre et clique sur « Trier les nouveaux » dans la barre des vues. Pour chaque carte, tu choisis : glisser à droite ou flèche droite pour présélectionner, glisser à gauche ou flèche gauche pour refuser (la raison est toujours demandée), flèche bas pour passer. Les boutons restent disponibles et rien n'est décidé sans geste de ta part.",
  }),
  definir({
    id: "J-REC-84", exemple: "Comment dupliquer ou rouvrir une offre ?", droits: RH_SEUL, sources: ["D-176", "RG-REC-02"], sensible: true, chemin: "recrutement", lien: REC,
    plus: ["rouvrir une offre pourvue", "rouvrir une offre annulée", "copier une offre", "refaire une offre identique", "dupliquer l'offre", "remettre une offre en ligne"],
    texte: "Seul le service RH le fait, depuis la page de l'offre. « Dupliquer » crée un brouillon « … (copie) » sans date de clôture, quel que soit le statut de l'offre d'origine. « Rouvrir » remet une offre Pourvue ou Annulée en Publiée et efface la date de clôture, sans toucher aux candidatures déjà refusées ou intégrées.",
  }),
  definir({
    id: "J-REC-85", exemple: "Peut-on mettre une offre en pause ou la clôturer ?", droits: RH_SEUL, sources: ["RG-REC-02", "D-176"], sensible: true, chemin: "recrutement", lien: REC,
    plus: ["suspendre une offre", "mettre en pause une offre", "arrêter temporairement le recrutement", "clôturer une offre pourvue", "terminer le recrutement", "offre pourvue"],
    texte: "Il n'y a pas de statut « en pause » : une offre est Brouillon, Publiée, Pourvue ou Annulée. Elle devient Pourvue automatiquement quand le candidat est intégré, et tu peux l'annuler à tout moment (elle n'est jamais supprimée). Si tu changes d'avis, « Rouvrir » la remet en Publiée.",
  }),
  definir({
    id: "J-REC-86", exemple: "Comment définir les étapes d'entretien d'une offre ?", droits: RH_SEUL, sources: ["RG-REC-161", "RG-REC-162", "RG-REC-163", "D-630"], sensible: true, chemin: "recrutement", lien: REC,
    plus: ["parcours d'entretien d'une offre", "ajouter une étape au kanban", "renommer une colonne d'entretien", "plusieurs entretiens pour une offre", "parcours par type de contrat", "ajouter un test technique au parcours", "retirer une étape d'entretien", "personnaliser le kanban"],
    texte: "À la création ou en modifiant l'offre, la dernière page présente le parcours comme le Kanban de l'offre. Les colonnes de base et les états finaux sont fixes ; tu ajoutes, renommes, déplaces ou retires quelques étapes propres (entretien, test…). Tu peux mémoriser le parcours pour un type de contrat : les nouvelles offres de ce type le reprennent. Une candidature qui entre dans « Entretien planifié » repart au premier entretien, et tu la fais avancer d'un entretien depuis la carte.",
  }),
  definir({
    id: "J-REC-87", exemple: "À quoi sert un poste de référence et comment le supprimer ?", droits: RH_SEUL, sources: ["D-630"], sensible: true, chemin: "recrutement", lien: REC,
    plus: ["créer un poste de référence", "supprimer un poste de référence", "masquer un poste de la liste", "préremplir une offre depuis un poste", "poste type pour une offre", "retirer un poste de la liste"],
    texte: "Le poste de référence se choisit en tête du formulaire d'offre : il préremplit service, niveau, compétences, description et questions. « Supprimer un poste de référence » le masque de la liste, pour tous les postes, sans toucher aux offres ni aux collaborateurs qui l'utilisent.",
  }),
  definir({
    id: "J-REC-88", exemple: "Comment intégrer un candidat que j'ai recruté ?", droits: RH_SEUL, sources: ["RG-REC-12", "RG-REC-34", "D-175"], sensible: true, chemin: "recrutement", lien: REC,
    plus: ["j'ai recruté quelqu'un je veux l'intégrer", "j'ai recruté je veux l'intégrer", "je veux intégrer la personne que j'ai recrutée", "intégrer un candidat recruté", "embaucher un candidat", "faire entrer le candidat dans l'entreprise", "créer le profil collaborateur", "valider l'embauche", "candidat retenu que faire", "le candidat a accepté l'offre", "transformer un candidat en collaborateur", "passer un candidat en intégré"],
    texte: "Seul le service RH intègre. Quand le candidat est à l'étape « Offre envoyée » et qu'il a accepté, clique sur « Créer le profil collaborateur » sur sa carte et saisis la date d'arrivée : l'offre devient Pourvue, la fiche d'onboarding est créée et les autres candidats reçoivent le mail « poste pourvu ». Ensuite, dans la fiche d'onboarding, « Créer le collaborateur » crée la fiche et le compte, et la personne reçoit son lien d'activation.",
  }),
  definir({
    id: "J-REC-89", exemple: "Combien de temps garde-t-on les candidatures ?", droits: RH_MANAGER, sources: ["RG-REC-21"], sensible: true, chemin: "recrutement", lien: REC,
    plus: ["durée de conservation des candidatures", "rgpd candidats", "supprimer les données d'un candidat", "garder les cv", "combien de temps on conserve un cv", "conservation des candidats refusés"],
    texte: "Les candidatures refusées sont conservées deux ans pour la preuve. Pour garder une personne plus longtemps, en vue d'autres offres, il faut son accord : c'est le vivier, avec consentement.",
  }),
  // ---- Onboarding / Offboarding ----
  definir({
    id: "J-OFF-10", exemple: "Comment offboarder un collaborateur qui part ?", droits: RH_SEUL, sources: ["RG-OFF-01", "RG-OFF-03", "RG-OFF-04"], sensible: true, chemin: "onboarding", lien: DEPARTS,
    plus: ["je dois offboarder quelqu'un", "un collaborateur démissionne", "comment gérer la démission d'un salarié", "quelqu'un quitte l'entreprise", "fin de contrat d'un salarié", "départ à la retraite", "rupture conventionnelle", "licenciement d'un salarié", "sortie d'un collaborateur de l'entreprise"],
    texte: "Seul le service RH gestionnaire ouvre et suit un départ. Voici l'offboarding, étape par étape :",
    lignes: [
      "Ouvre Onboarding, puis les départs.",
      "Ouvre un dossier de départ : choisis le collaborateur, la date de départ et la raison dans la liste (un seul dossier ouvert par personne).",
      "Suis la checklist de départ, dont les échéances sont calculées sur la date de départ.",
      "Prépare le préavis et les documents de sortie : certificat de travail, récapitulatif France Travail, reçu pour solde de tout compte.",
      "Coche la fin des accès : rien n'est désactivé automatiquement.",
      "Clôture le dossier quand toutes les tâches obligatoires sont faites : la clôture est définitive.",
    ],
  }),
  definir({
    id: "J-OFF-11", exemple: "Comment organiser l'entretien de départ ou le premier jour d'une recrue ?", droits: RH_SEUL, sources: ["RG-OFF-03", "RG-ONB-SEM-01"], sensible: true, chemin: "onboarding", lien: ONB,
    plus: ["entretien de départ", "entretien de sortie", "organiser le premier jour", "pot d'accueil", "accueil le jour de l'arrivée", "journée d'accueil", "que prévoir le jour de l'arrivée"],
    texte: "L'entretien de départ n'est pas une étape de l'application : la checklist de départ est fixe, à toi de le tenir hors application. Pour le premier jour d'une recrue, les tâches « Premier jour » de la checklist d'onboarding et « Ma première semaine » (visible par la recrue dès la semaine précédente) donnent le programme, et le parrain présente l'équipe le premier jour.",
  }),
];

/** D-660 : les tournures libres de ces sujets sont des formulations de renfort (moteur seulement, testées dans tests/jules-expert-couverture.test.ts). */
export const PLUS_EXPERT: Record<string, string[]> = Object.fromEntries(SUJETS_EXPERT.map((f) => [f.code, f.questions.slice(4)]));
/** Quatre formulations restent dans la fiche (testées une à une, strictement) ; les autres vont au moteur seulement. */
for (const f of SUJETS_EXPERT) f.questions = f.questions.slice(0, 4);
