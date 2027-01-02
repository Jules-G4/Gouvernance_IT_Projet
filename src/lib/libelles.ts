/**
 * FICHIER UNIQUE DES LIBELLÉS ET MESSAGES DE L'INTERFACE.
 *
 * Sources :
 *  - messages validés de la maquette de l'import (docs/maquettes/import-csv.md, D-039),
 *    encore au vouvoiement : ils seront remplacés d'un coup par le lot au tutoiement
 *    (docs/maquettes/messages-tutoiement.md, QJ-01) une fois validé par l'équipe ;
 *  - textes propres à la charte « jules. » (plan de refonte validé, D-042) : bulle et
 *    titres de la connexion, page « Accès refusé » (QJ-02), états de Jules.
 *
 * Aucun mot de passe, aucune adresse e-mail de compte, aucun nom de personne ici (RJ-13).
 */

export const MARQUE = {
  nom: "jules",
  slogan: "Trouve-toi un Jules. L'assistant RH sur qui compter.",
};

export const CONNEXION = {
  titreOnglet: "Connexion",
  bulle: "Salut ! Moi c'est Jules. On se connecte ?",
  accroche: "Congés, entretiens, recrutement : Jules calcule, rappelle et prépare. Tu gardes le temps pour ce qui compte.",
  titre: "Content de te revoir",
  sousTitre: "Connecte-toi pour voir ce que Jules t'a préparé.",
  libelleEmail: "E-mail professionnel",
  exempleEmail: "prenom.nom@entreprise.fr",
  libelleMotDePasse: "Mot de passe",
  afficher: "Afficher",
  masquer: "Masquer",
  afficherAccessible: "Afficher le mot de passe",
  masquerAccessible: "Masquer le mot de passe",
  bouton: "Se connecter",
  boutonEnCours: "Connexion…",
  // Texte simple, SANS lien (D-026 QR-04, D-027 Q-UX-08)
  motDePasseOublie: "Mot de passe oublié ? Demande à ton service RH.",
  // Encart sans mot de passe ni adresse e-mail (RJ-13)
  encartDemo: "Environnement de démonstration (données fictives). Les identifiants de connexion sont fournis par l'équipe projet.",
  // Messages validés (§10.2 de import-csv.md)
  erreurTropDeTentatives: "Trop de tentatives de connexion. Patiente quelques minutes avant de réessayer.",
  erreurIdentifiants: "Identifiant ou mot de passe incorrect. Vérifie ton e-mail professionnel et ton mot de passe.",
  erreurInactif: "Ton compte est inactif. Contacte le service RH.",
  erreurEmailVide: "Saisis ton e-mail professionnel.",
  erreurMotDePasseVide: "Saisis ton mot de passe.",
  sessionInactif: "Ta session a été fermée car ton compte n'est plus actif. Contacte le service RH.",
  sessionExpiree: "Ta session a expiré après 30 minutes sans activité. Reconnecte-toi pour continuer.",
  erreurTechnique:
    "La connexion n'a pas pu aboutir (service indisponible). Réessaie dans quelques instants ; si le problème se reproduit, signale-le à l'équipe projet.",
};

export const ACCES_REFUSE = {
  titreOnglet: "Accès refusé",
  titre: "Oups, cette page n'est pas pour toi.",
  texte: "Tu n'as pas les droits pour l'afficher. Si tu penses que c'est une erreur, contacte le service RH.",
  bouton: "Retour à mon accueil",
  mention: "Accès refusé",
  alt: "Jules, la mascotte, l'air gêné",
};

export const INTROUVABLE = {
  titreOnglet: "Page introuvable",
  titre: "Oups, cette page n'existe pas.",
  texte: "L'adresse est peut-être incomplète. Reviens à ton accueil pour continuer.",
  bouton: "Retour à mon accueil",
};

export const ERREUR = {
  titre: "Oups, ça n'a pas marché.",
  texte: "La page n'a pas pu être chargée. Vérifie ta connexion, puis recharge la page. Aucune décision n'a été perdue.",
  bouton: "Réessayer",
};

/** Base de données en retard d'une migration (colonne, table ou fonction manquante) : message neutre, sans nom technique. */
export const BASE_PAS_A_JOUR = "La base n'est pas à jour : une migration manque. Préviens l'équipe.";

export const CHARGEMENT = {
  titre: "Je cherche…",
  texte: "Je rassemble les informations.",
  long: "C'est plus long que prévu. Ça continue, tu peux rester sur la page.",
};

export const ALT_JULES = {
  joie: "Jules, la mascotte, souriant",
  oups: "Jules, la mascotte, l'air gêné",
  coucou: "Jules, la mascotte, qui fait coucou",
  ordi: "Jules, la mascotte, qui travaille sur son ordinateur",
  ordiVide: "Jules, la mascotte, devant son ordinateur",
  reflechit: "Jules, la mascotte, qui réfléchit",
  bravo: "Jules, la mascotte, qui saute de joie",
  presente: "Jules, la mascotte, qui te montre quelque chose",
  officiel: "Jules, la mascotte, qui lève l'index pour donner une astuce",
};

export const NAVIGATION = {
  etiquette: "Navigation principale",
  etiquetteBas: "Navigation (téléphone)",
  groupes: { talents: "Talents", pilotage: "Pilotage", gestion: "Gestion RH" },
  autresRubriques: "Autres rubriques RH",
  espace: { RH_ADMIN: "Espace RH", MANAGER: "Espace manager", COLLABORATEUR: "Mon espace" } as Record<string, string>,
  accueil: "Accueil",
  imports: "Imports",
  import: "Import des collaborateurs",
  incoherences: "Incohérences à traiter",
  historiqueImports: "Historique des imports",
  historiqueRejets: "Historique des rejets",
  suivi: "Suivi des imports",
  moi: "Moi",
  collaborateurs: "Collaborateurs",
  equipe: "Équipe",
  absences: "Absences",
  tempsEtAbsences: "Temps et absences", // RG-GTA-221 : entrée unique du RH
  planning: "Planning", // RG-GTA-252 : planning de toutes les équipes, RH
  calendrier: "Calendrier",
  recrutement: "Recrutement",
  peopleAnalytics: "People analytics", // D-267 : entrée RH (effectifs, recrutement, People Insights)
  onboarding: "Onboarding/Offboarding", // D-250 : entrée de la barre latérale du RH (plus un onglet du recrutement)
  mesOffres: "Mes offres", // D-117 : entrée du manager (offres rattachées à lui, RG-REC-08)
  /** Vue Collaborateur : mêmes offres, nom plus parlant (Palier 1, Q2). */
  offresOuvertes: "Offres ouvertes",
  entretiens: "Entretiens et performance", // D-235 : distinct des entretiens de recrutement
  conges: "Congés",
  /** D-083 point 6 : portail collaborateur = « Mes absences » ; vues RH et Manager = « Absences » (à traiter, décisions, délégations). */
  absencesCollaborateur: "Mes absences",
  absencesCourt: "Absences",
  agenda: "Agenda",
  delegation: "Délégation (absences)",
  profilLien: (prenom: string, nom: string, role: string) => `Mon profil et déconnexion : ${prenom} ${nom}, ${role}`,
  seDeconnecter: "Se déconnecter",
  parametres: "Paramètres", // D-166
  ouvrirNavigation: "Ouvrir la navigation", fermerNavigation: "Fermer la navigation",
  retour: "Retour",
  allerAuContenu: "Aller au contenu", // D-363 : lien d'évitement
  compteurAccessible: (n: number) => `${n} ${n > 1 ? "incohérences" : "incohérence"} à traiter`,
};

/** Tableaux interactifs (D-052 point 8). */
export const TABLEAU = {
  colonnes: "Colonnes",
  plusDOutils: "Plus d'outils du tableau (colonnes, filtres, export)",
  filtres: "Filtres",
  retablir: "Rétablir l'affichage",
  titreColonnes: "Colonnes affichées",
  titreFiltres: "Filtrer par colonne",
  aideColonnes: "Coche les colonnes à afficher. Au moins une colonne reste affichée.",
  aideFiltres: "Tape le début d'un mot : « 10 » trouve 1002, pas 2010. Majuscules et accents sont ignorés.",
  filtrer: (colonne: string) => `Filtrer : ${colonne}`,
  redimensionner: (colonne: string) => `Largeur de la colonne ${colonne} : flèches gauche et droite pour réduire ou agrandir`,
  largeur: (colonne: string, px: number) => `Colonne ${colonne} : ${px} pixels`,
  nombre: (n: number, total: number) => (n === total ? `${total} ${total > 1 ? "lignes" : "ligne"}` : `${n} ${n > 1 ? "lignes" : "ligne"} sur ${total}`),
  aucun: "Aucune ligne ne correspond à ces filtres.",
  effacerFiltres: "Effacer les filtres",
  actions: "Actions",
  obligatoire: "obligatoire",
  pagination: (de: number, a: number, total: number) => `Lignes ${de} à ${a} sur ${total}`,
  page: (p: number, n: number) => `Page ${p} sur ${n}`,
  precedent: "Précédent",
  suivant: "Suivant",
  afficherPlus: (n: number) => `Afficher ${n} de plus`,
  tous: "Tous",
  trierPar: (colonne: string) => `Trier par ${colonne}`,
  trie: (colonne: string, sens: "asc" | "desc") => `Trié par ${colonne}, ordre ${sens === "asc" ? "croissant" : "décroissant"}`,
};

/** Page à onglets « Suivi des imports » (D-052 point 4). */
export const SUIVI = {
  titreOnglet: "Imports",
  titre: "Imports",
  ongletImporter: "Importer",
  ongletATraiter: (n: number) => `À faire (${n})`,
  ongletHistorique: "Historique",
  titreImports: "Historique des imports",
  titreRejets: "Historique des rejets",
  titreATraiter: "Incohérences à traiter",
};

export const ROLES: Record<string, string> = {
  RH_ADMIN: "RH_ADMIN",
  MANAGER: "MANAGER",
  COLLABORATEUR: "COLLABORATEUR",
};

export const ACCUEIL = {
  titreOnglet: "Accueil",
  salut: (prenom: string) => `Salut ${prenom} !`,
  texteHero: "Je te prépare ton espace : les congés, le tableau de bord et les rappels arrivent bientôt.",
  /** État positif de l'accueil RH (Palier 1, Q5) : rien n'attend la personne. */
  toutAJourTitre: "Tout est à jour",
  toutAJourTexte: "Aucun import à traiter, aucune demande à valider, aucun entretien ni candidature qui t'attend. Profites-en, je te préviens dès que quelque chose arrive !",
  aVenir: "Les autres blocs de l'accueil (absences, tableau de bord, rappels) arriveront avec leurs propres spécifications.",
};

export const MOI = {
  titreOnglet: "Moi",
  titre: "Moi",
  role: "Profil d'accès",
  identifiant: "Identifiant",
};

/* ---------------------------------------------------------------------------
 * Bannières de l'accueil RH_ADMIN (E-02, §9 de import-csv.md)
 * ------------------------------------------------------------------------- */
export const BANNIERES = {
  incoherences: (n: number) =>
    n > 1
      ? `${n} lignes d'import attendent une décision (incohérences).`
      : "1 ligne d'import attend une décision (incohérence).",
  incoherencesSuite:
    "Tant qu'elles ne sont pas traitées, ces personnes n'ont pas de compte et les fiches concernées ne sont pas mises à jour.",
  dontPropreFiche: (n: number) =>
    `Dont ${n} ${n > 1 ? "lignes qui concernent" : "ligne qui concerne"} ta propre fiche : une autre personne RH_ADMIN doit la traiter.`,
  toutesPropreFiche: (n: number) =>
    n > 1
      ? `${n} lignes d'import concernent ta propre fiche et attendent la décision d'une autre personne RH_ADMIN.`
      : "1 ligne d'import concerne ta propre fiche et attend la décision d'une autre personne RH_ADMIN.",
  traiter: "Traiter les incohérences",
  consulter: "Consulter",
  rejets: (date: string, n: number) =>
    `Dernier import (${date}) : ${n} ${n > 1 ? "lignes rejetées" : "ligne rejetée"}.`,
  rejetsSuite: "Corrige-les dans ton fichier, puis réimporte-le.",
  voirRapport: "Voir le rapport",
  fermer: "Fermer",
  fermerAccessible: "Fermer l'alerte sur le dernier import",
};

/* ---------------------------------------------------------------------------
 * Import (E-03 à E-06)
 * ------------------------------------------------------------------------- */
export const IMPORT = {
  titreOnglet: "Import des collaborateurs",
  filAriane: ["Administration", "Import des collaborateurs"],
  titre: "Import des collaborateurs",
  intro:
    "Importe le fichier CSV des collaborateurs. Les collaborateurs déjà présents sont mis à jour à partir de leur identifiant ; personne n'est supprimé. Chaque import est contrôlé : formats, doublons, managers inconnus.",
  zoneDepot: "Dépose ton fichier .csv ici",
  ou: "ou",
  choisir: "Choisir un fichier",
  contraintes: "Fichier .csv · 1 Mo maximum · 5 000 lignes maximum",
  fichierPret: (nom: string) => `Fichier prêt : ${nom}`,
  taille: (t: string) => `Taille : ${t}`,
  changer: "Changer de fichier",
  choisirAutre: "Choisir un autre fichier",
  annuler: "Annuler",
  lancer: "Lancer l'import",
  aideAucunFichier: "Choisis d'abord un fichier .csv.", // M-IMP-12
  // D-052 : le format attendu est présenté en tableau, sous une question repliable.
  formatQuestion: "Tu te demandes comment avoir des données fiables ?",
  formatIntro: "Voici les colonnes que Jules attend dans ton fichier, dans n'importe quel ordre. La première ligne du fichier porte les noms des colonnes.",
  formatTitresColonnes: ["Donnée", "Format attendu", "Exemple"],
  formatLegende: "Colonnes attendues dans le fichier des collaborateurs",
  formatColonnes: [
    ["id_collaborateur", "Obligatoire. Nombre entier, unique dans le fichier", "1001"],
    ["nom", "Obligatoire. Texte", "MEYER"],
    ["prenom", "Obligatoire. Texte", "Sophie"],
    ["email", "Obligatoire. Adresse e-mail, unique dans le fichier", "s.meyer@entreprise.fr"],
    ["date_naissance", "Obligatoire. AAAA-MM-JJ (JJ/MM/AAAA est accepté et converti)", "1981-11-24"],
    ["date_embauche", "Obligatoire. AAAA-MM-JJ (JJ/MM/AAAA est accepté et converti)", "2022-02-01"],
    ["type_contrat", "Obligatoire. CDI, CDD, Alternance, Stage ou Freelance", "CDI"],
    ["code_service", "Obligatoire. RH, IT, COMPTA, VENTES, LOG, MKT, JUR, DIR ou ACHAT", "RH"],
    ["intitule_poste", "Obligatoire. Texte", "Gestionnaire paie"],
    ["niveau_classification", "Obligatoire. Texte", "Employé N3"],
    ["salaire_brut_mensuel", "Obligatoire. Nombre, avec un point pour les décimales", "2151.01"],
    ["taux_temps_travail", "Obligatoire. Nombre entre 0 et 1 (0.8 = 80 %)", "0.8"],
    ["solde_cp", "Obligatoire. Nombre (repris uniquement à la création du collaborateur)", "8.4"],
    ["solde_rtt", "Obligatoire. Nombre (repris uniquement à la création du collaborateur)", "0.7"],
    ["id_manager", "Colonne obligatoire, valeur facultative. Identifiant d'un autre collaborateur ; vide si pas de manager", "1006"],
    ["profil_acces", "Obligatoire. RH_ADMIN, MANAGER ou COLLABORATEUR", "COLLABORATEUR"],
    ["niveau_formation", "Facultatif. Texte", "Bac+3"],
    ["competences_cles", "Facultatif. Texte, compétences séparées par |", "SIRH|Recrutement"],
    ["date_fin_contrat", "Facultatif. AAAA-MM-JJ ; attendue pour un CDD ou un stage (sinon avertissement)", "2027-06-30"],
    // Règles générales du fichier (anciennes puces sous le tableau, RG-GTA-05, 06, 14, 36, 37)
    ["Séparateur", "la virgule est recommandée. Le point-virgule d'Excel est accepté et converti automatiquement (le rapport le signale).", ","],
    ["Encodage", "UTF-8 de préférence. Un fichier Excel Windows (accents en Windows-1252) est accepté et converti automatiquement.", "Accents : é, è, ç"],
    ["Valeur inconnue (type de contrat, code service ou profil d'accès)", "l'import n'est pas bloqué ; la ligne est mise « en incohérence » et un RH_ADMIN la traite ensuite.", "Type de contrat « Consultant »"],
    ["Texte commençant par =, +, - ou @", "protection contre les formules de tableur : la ligne est rejetée.", "=1+1 (rejetée)"],
    ["Longueur maximale", "255 caractères par valeur ; au-delà, la ligne est rejetée.", "255 caractères au plus"],
  ] as string[][],
  // Confirmation (E-04, §3.3)
  confirmationTitre: "Confirmer l'import",
  apercuChargement: "Calcul de l'aperçu…",
  apercuTitre: "Ce que cet import va faire",
  apercuCreations: (n: number) => `${n} ${n > 1 ? "personnes créées" : "personne créée"}`,
  apercuMaj: (n: number, sans: number) => `${n} ${n > 1 ? "fiches mises à jour" : "fiche mise à jour"}, ${sans} sans changement`,
  apercuManagers: (n: number) => (n === 0 ? "Aucun changement de manager" : `${n} ${n > 1 ? "changements de manager" : "changement de manager"} :`),
  apercuAttention: (inc: number, rej: number) => `${inc} ${inc > 1 ? "lignes à décider" : "ligne à décider"} (incohérences), ${rej} ${rej > 1 ? "rejetées" : "rejetée"}`,
  apercuIndispo: "L'aperçu n'est pas disponible pour le moment ; tu peux quand même confirmer, le rapport dira tout.",
  confirmationIntro: (nom: string) => `Tu vas importer « ${nom} ».`,
  confirmationPoints: [
    "Les nouveaux identifiants seront créés, avec un compte de connexion.",
    "Les identifiants déjà présents seront mis à jour. Leurs soldes CP et RTT ne seront pas modifiés.",
    "Aucun collaborateur ne sera supprimé.",
    "Les lignes en erreur seront rejetées ; les lignes avec une valeur inconnue attendront ta décision (incohérences). Tout le reste sera importé. Le rapport te dira tout.",
  ],
  confirmer: "Confirmer l'import",
  // En cours (E-05, §3.4)
  enCoursTitre: "Je m'en occupe…",
  enCours: (nom: string) => `Import en cours — ${nom}`,
  etapes: ["Lecture du fichier", "Contrôle des lignes", "Enregistrement"],
  enCoursAide: "Cela prend en général quelques secondes. Ne relance pas l'import.",
  boutonEnCours: "Import en cours…",
  etapeSur: (i: number, n: number) => `Étape ${i} sur ${n}`,
  // Refus du fichier (§13.1)
  m01: (nom: string) =>
    `Seuls les fichiers .csv sont acceptés. « ${nom} » n'est pas un fichier .csv. Dans Excel, choisis Fichier › Enregistrer sous › « CSV UTF-8 » ou « CSV (séparateur : point-virgule) », puis dépose le nouveau fichier.`,
  m02: (taille: string) =>
    `Fichier trop volumineux : ${taille} pour 1 Mo maximum. Vérifie qu'il s'agit bien du fichier des collaborateurs (environ 20 Ko pour 100 personnes) ; s'il contient des onglets ou des images, enregistre-le de nouveau au format CSV.`,
  m05Vide: "Le fichier est vide. Vérifie que tu as déposé le bon fichier.",
  m09: "Un import est déjà en cours. Réessaie dans quelques instants. Le résultat apparaîtra dans l'historique des imports.",
  m10:
    "L'import a été interrompu par une erreur technique, avant la fin de l'enregistrement : une partie des données a pu être enregistrée. Relance simplement l'import avec le même fichier : il remet tout d'aplomb, sans doublon. Si le problème se reproduit, signale-le à l'équipe projet.",
  // Repli si le serveur n'est pas configuré pour enregistrer (texte définitif)
  indisponibleTitre: "Enregistrement indisponible",
  indisponible:
    "Le fichier a été reçu et contrôlé (type et taille), mais le serveur n'est pas configuré pour enregistrer. Aucun collaborateur n'a été importé ni modifié. Signale-le à l'équipe projet.",
  importerCorrige: "Importer un fichier corrigé",
  voirHistorique: "Historique des imports",
};

export const STATUTS_IMPORT: Record<string, string> = {
  termine: "Terminé",
  refuse: "Refusé",
  interrompu: "Interrompu",
  en_cours: "Import en cours",
};

export const NIVEAUX: Record<string, { libelle: string; majuscules: string; pluriel: string }> = {
  rejet: { libelle: "Rejet", majuscules: "REJET", pluriel: "Rejets" },
  incoherence: { libelle: "Incohérence", majuscules: "INCOHÉRENCE", pluriel: "Incohérences" },
  avertissement: { libelle: "Avertissement", majuscules: "AVERTISSEMENT", pluriel: "Avertissements" },
  conversion: { libelle: "Conversion", majuscules: "CONVERSION", pluriel: "Conversions" },
  information: { libelle: "Information", majuscules: "INFORMATION", pluriel: "Informations" },
};

/** Libellés courts des raisons, pour le filtre « Raison » (D-027 Q-UX-05), par code du catalogue. */
export const RAISONS_COURTES: Record<string, string> = {
  "M-IMP-20": "Valeur obligatoire manquante",
  "M-IMP-21": "Ligne malformée",
  "M-IMP-22": "Date invalide",
  "M-IMP-23": "Date non reconnue",
  "M-IMP-24": "Identifiant invalide",
  "M-IMP-25": "Identifiant en double",
  "M-IMP-26": "Adresse e-mail invalide",
  "M-IMP-27": "Adresse e-mail déjà utilisée",
  "M-IMP-28": "Adresse déjà utilisée dans l'application",
  "M-IMP-29": "Type de contrat non autorisé",
  "M-IMP-30": "Profil d'accès non autorisé",
  "M-IMP-31": "Code service non autorisé",
  "M-IMP-32": "Nombre attendu",
  "M-IMP-33": "Taux de temps de travail hors limites",
  "M-IMP-34": "Salaire nul ou négatif",
  "M-IMP-35": "Fin de contrat avant l'embauche",
  "M-IMP-36": "Valeur trop longue",
  "M-IMP-37": "Valeur interdite (formule)",
  "M-IMP-40": "Contrat échu, importé comme inactif",
  "M-IMP-41": "Embauche à venir",
  "M-IMP-42": "Manager inactif",
  "M-IMP-43": "Aucun manager renseigné",
  "M-IMP-44": "Manager introuvable",
  "M-IMP-45": "Propre manager",
  "M-IMP-46": "Boucle hiérarchique",
  "M-IMP-47": "Manager sans le profil MANAGER",
  "M-IMP-48": "Freelance : soldes du fichier ignorés",
  "M-IMP-49": "Contrat sans date de fin",
  "M-IMP-50": "Date de fin à vérifier",
  "M-IMP-51": "Âge à l'embauche inférieur à 16 ans",
  "M-IMP-52": "Solde négatif",
  "M-IMP-53": "Solde du fichier différent",
  "M-IMP-54": "Profil d'accès modifié",
  "M-IMP-55": "Salaire modifié",
  "M-IMP-56": "Import qui modifie ta propre fiche",
  "M-IMP-57": "Colonne facultative absente",
  "M-IMP-58": "Colonne non reconnue",
  "M-IMP-59": "Collaborateurs absents du fichier",
  "M-IMP-66": "Stagiaire : soldes du fichier ignorés",
  "M-IMP-67": "Classification non reconnue",
  "M-IMP-70": "Adresse e-mail créée automatiquement",
  "M-IMP-68": "Manager en attente de décision RH",
};

export const RAPPORT = {
  titreOnglet: "Rapport d'import",
  filAriane: ["Administration", "Import des collaborateurs", "Rapport d'import"],
  titre: "Rapport d'import",
  entete: (fichier: string, date: string, auteur: string) => `${fichier} · ${date} · par ${auteur}`,
  statut: "Statut",
  depuisHistorique:
    "Rapport consulté depuis l'historique. Les salaires et dates de naissance fautifs sont masqués : consulte ton fichier source si besoin.",
  // Écart assumé : les valeurs fautives sensibles sont enregistrées masquées, donc masquées dès la fin de l'import.
  masquesFin: "Les salaires et dates de naissance fautifs sont masqués : consulte ton fichier source si besoin.",
  bilanImportes: (imp: number, lues: number, actifs: number, inactifs: number) =>
    `${imp} ${imp > 1 ? "collaborateurs" : "collaborateur"} sur ${lues} ${imp > 1 ? "ont été importés" : "a été importé"} (${actifs} ${actifs > 1 ? "actifs" : "actif"}, ${inactifs} ${inactifs > 1 ? "inactifs" : "inactif"}).`,
  bilanRejets: (n: number) =>
    n > 1
      ? `${n} lignes ont été rejetées : corrige-les dans ton fichier, puis réimporte-le. Les collaborateurs déjà importés ne seront pas dupliqués.`
      : "1 ligne a été rejetée : corrige-la dans ton fichier, puis réimporte-le. Les collaborateurs déjà importés ne seront pas dupliqués.",
  bilanAucunRejet: "Aucune ligne rejetée.",
  bilanIncoherences: (n: number) =>
    n > 1
      ? `${n} lignes sont en incohérence : elles attendent la décision d'un RH_ADMIN. Tant qu'elles ne sont pas traitées, ces personnes n'ont pas de compte et les fiches concernées ne sont pas modifiées.`
      : "1 ligne est en incohérence : elle attend la décision d'un RH_ADMIN. Tant qu'elle n'est pas traitée, cette personne n'a pas de compte et la fiche concernée n'est pas modifiée.",
  bilanAucuneIncoherence: "Aucune ligne en incohérence : aucune décision à prendre.",
  bilanAvertissements: (n: number, lignes: number) =>
    `${n} ${n > 1 ? "avertissements" : "avertissement"} sur ${lignes} ${lignes > 1 ? "lignes" : "ligne"} : ces collaborateurs sont importés ; vérifie-les.`,
  bilanAucunAvertissement: "Aucun avertissement.",
  conversionsTitre: "1. Conversions appliquées automatiquement",
  conversionsIntro: "Ton fichier n'était pas exactement au format attendu ; il a été converti sans perte.",
  m60: "Accents : fichier Excel Windows (Windows-1252) converti en UTF-8.",
  m61: "Séparateur : point-virgule converti en virgule.",
  m62: (n: number, a: number, b: number, c: number) =>
    `Dates : ${n} dates converties du format JJ/MM/AAAA au format AAAA-MM-JJ (${a} dates de naissance, ${b} dates d'embauche, ${c} dates de fin de contrat).`,
  m63: (n: number) => `Nombres : ${n} nombres à virgule décimale convertis (ex. 12,5 → 12.5).`,
  m64: (n: number) => `Intitulés de poste : ${n} intitulés corrigés (liste fermée de 14 correspondances).`,
  m64Exemple: "Ex. « Directeurtrice général » → « Directeur ou directrice général(e) ».",
  m65: "Aucune conversion : ton fichier était déjà au format attendu.",
  detailIntitules: (n: number) => `Voir le détail des ${n} corrections`,
  intitulesColonnes: ["Intitulé dans le fichier", "Intitulé enregistré", "Lignes"],
  intitulesNote: "Seuls ces 14 intitulés sont corrigés ; tout autre intitulé est importé tel quel.",
  chiffresTitre: "2. Chiffres clés",
  carteLues: "Lignes lues",
  carteLuesNote: "hors en-tête et lignes vides",
  carteImportees: "Importées",
  carteImporteesDetail: (actifs: number, inactifs: number) => `${actifs} actifs · ${inactifs} inactifs`,
  carteImporteesRepartition: (c: number, m: number, s: number) => `${c} créés · ${m} mis à jour · ${s} sans changement`,
  carteRejetees: "Rejetées",
  carteRejeteesNote: "non importées, aucun compte créé",
  carteIncoherences: "En incohérence",
  carteIncoherencesNote: (n: number) => (n > 0 ? "en attente de décision RH" : "Aucune ligne à traiter"),
  carteAvertissements: "Avertissements",
  carteAvertissementsNote: (lignes: number) => `sur ${lignes} ${lignes > 1 ? "lignes" : "ligne"} (importées)`,
  voirRejets: "Voir les rejets",
  voirIncoherences: "Incohérences à traiter",
  voirAvertissements: "Voir les avertissements",
  anomaliesTitre: "3. Détail des anomalies",
  afficher: "Afficher",
  tout: "Tout",
  raison: "Raison",
  toutesRaisons: "Toutes les raisons",
  rechercher: "Rechercher un identifiant",
  rechercherAide: "Le début de l'identifiant, par exemple 10 pour 1002 et 1094.",
  colonnes: ["Ligne du fichier", "Identifiant", "Champ concerné", "Valeur dans le fichier", "Raison", "Gravité", "Ce qui a été fait"],
  enTete: "1 (en-tête)",
  vide: "(vide)",
  illisible: "identifiant illisible",
  masqueSalaire: "valeur masquée (salaire)",
  masqueNaissance: "valeur masquée (date de naissance)",
  aucuneAnomalie: "Aucune anomalie : toutes les lignes ont été importées sans avertissement.",
  aucunResultat: "Aucune anomalie ne correspond à ce filtre.",
  afficherTout: "Afficher toutes les anomalies",
  traiter: "Traiter",
  pagination: (de: number, a: number, total: number) => `Affichage des anomalies ${de} à ${a} sur ${total}`,
  page: (p: number, n: number) => `Page ${p} sur ${n}`,
  afficherPlus: "Afficher 25 de plus",
  importerCorrige: "Importer un fichier corrigé",
  refuseAucun: "Aucun collaborateur n'a été importé ni modifié.",
  voirFormat: "Voir le format attendu",
  introuvable: "Ce rapport n'existe pas ou n'est plus disponible.",
  bravoTitre: (imp: number, lues: number) => `${imp} collaborateurs sur ${lues} importés.`,
};

/* ---------------------------------------------------------------------------
 * Historiques (E-10, E-11)
 * ------------------------------------------------------------------------- */
export const HISTORIQUE_IMPORTS = {
  titreOnglet: "Historique des imports",
  filAriane: ["Administration", "Historique des imports"],
  titre: "Historique des imports",
  intro:
    "Tous les imports, y compris le chargement initial. Le fichier déposé n'est pas conservé ; seuls son nom, sa taille et une empreinte le sont. Cet historique ne peut être ni modifié ni supprimé.",
  statut: "Statut",
  tous: "Tous",
  colonnes: ["Date", "Auteur", "Fichier", "Statut", "Lignes lues", "Lignes importées (créées / mises à jour / inchangées)", "Lignes rejetées", "Lignes en incohérence", "Avertissements", ""],
  voirRapport: "Voir le rapport",
  voirMotif: "Voir le motif",
  interrompu: "Interrompu — relancer l'import",
  nombre: (n: number) => `${n} ${n > 1 ? "imports" : "import"}`,
  videTitre: "Aucun import pour le moment.",
  videTexte: "Le premier import (ou le pré-chargement) apparaîtra ici.",
  sidebarTitre: "Rien ne s'efface",
  sidebarTexte: "Cet historique ne peut être ni modifié ni supprimé.",
};

export const HISTORIQUE_REJETS = {
  titreOnglet: "Historique des rejets",
  filAriane: ["Administration", "Historique des rejets"],
  titre: "Historique des rejets",
  intro:
    "Toutes les lignes rejetées automatiquement ou par un RH_ADMIN, et les décisions prises sur les incohérences. Cet historique ne peut être ni modifié ni supprimé. Les noms ne sont pas affichés ; les salaires et dates de naissance sont masqués.",
  type: "Type",
  tous: "Tous",
  types: {
    rejet_automatique: "Rejet automatique",
    rejet_manuel: "Rejet manuel (après incohérence)",
    validee_apres_correction: "Validée après correction",
    remplacee: "Remplacée par un réimport",
    avertissement_corrige: "Avertissement corrigé",
    avertissement_verifie: "Avertissement vérifié",
  } as Record<string, string>,
  rechercher: "Rechercher un identifiant",
  rechercherAide: "Le début de l'identifiant, par exemple 10 pour 1002 et 1094.",
  colonnes: ["Décision le", "Import", "Ligne du fichier", "Identifiant", "Champ concerné", "Valeur en cause", "Raison", "Type de décision", "Auteur et motif"],
  importPar: (auteur: string) => `Import par ${auteur}`,
  motif: (m: string) => `Motif : ${m}`,
  commentaire: (c: string | null) => `Commentaire : ${c && c.trim() ? c : "—"}`,
  videTitre: "Aucun rejet pour le moment.",
  videTexte: "Les lignes rejetées et les décisions sur les incohérences apparaîtront ici.",
};

/* ---------------------------------------------------------------------------
 * Incohérences à traiter (E-07, E-08)
 * ------------------------------------------------------------------------- */
export const INCOHERENCES = {
  titreOnglet: "Incohérences à traiter",
  filAriane: ["Administration", "Incohérences à traiter"],
  titre: "Incohérences à traiter",
  intro:
    "Ces lignes d'import contiennent une valeur inconnue ou impossible. Elles ne sont ni importées ni rejetées : un RH_ADMIN doit corriger puis valider, ou rejeter. Tant qu'elles attendent, la personne n'a pas de compte (nouvelle personne) ou sa fiche reste inchangée.",
  ongletATraiter: (n: number) => `À faire (${n})`,
  ongletHistorique: "Historique des rejets",
  resume: (n: number, propres: number) =>
    `${n} ${n > 1 ? "lignes en attente" : "ligne en attente"}` +
    (propres > 0 ? `, dont ${propres} qui ${propres > 1 ? "concernent" : "concerne"} ta propre fiche.` : "."),
  rechercher: "Rechercher une personne",
  rechercherAide: "Nom, prénom, poste, e-mail ou identifiant : tape le début d'un mot (« 10 » trouve 1002).",
  aucunResultat: "Aucune ligne ne correspond à cette recherche.",
  filtreColonne: "Champ concerné",
  filtreImport: "Import",
  toutes: "Toutes",
  tous: "Tous",
  colonnes: ["Import", "Ligne du fichier", "Identifiant", "Nom et prénom", "Champ concerné", "Raison", "Valeur du fichier", "Proposition", ""],
  enBase: "(en base)",
  nouvelle: "(nouvelle)",
  enBaseLong: "En base (mise à jour)",
  nouvelleLong: "Nouvelle personne",
  anomalies: (n: number) => `${n} anomalies`,
  proprefiche: "Concerne ta propre fiche",
  propreficheCarte: "Concerne ta propre fiche : une autre personne RH_ADMIN doit la traiter.",
  ouvrir: "Ouvrir",
  consulter: "Consulter",
  proposition: (de: string, vers: string) => `${de} → ${vers} ?`,
  videTitre: "Aucune incohérence à traiter.",
  videTexte: "Toutes les lignes des imports ont été importées ou rejetées.",
  voirHistorique: "Voir l'historique des rejets",
  // Détail (E-08)
  titreDetail: (ligne: number) => `Ligne ${ligne}`,
  enteteDetail: (ligne: number, id: number, nom: string) => `Ligne ${ligne} · Identifiant ${id} · ${nom}`,
  importDu: (date: string, fichier: string, auteur: string) => `Import du ${date} · ${fichier} · par ${auteur}`,
  statutEnAttente: "En attente",
  infoNouvelle:
    "Nouvelle personne : aucune fiche n'existe. Si tu valides, la fiche et le compte de connexion seront créés. Si tu rejettes, rien ne sera créé.",
  infoExistant:
    "Collaborateur déjà présent : sa fiche n'a pas été modifiée par cet import. Si tu valides, toutes les colonnes ci-dessous qui changent seront mises à jour en une fois. Ses soldes CP et RTT ne seront pas modifiés. Si tu rejettes, la fiche reste inchangée.",
  infoPropre:
    "Cette ligne concerne ta propre fiche : elle doit être traitée par une autre personne RH_ADMIN. Tu peux la consulter, mais pas la corriger, la valider ni la rejeter.",
  aCorriger: (n: number) => `À corriger — ${n} ${n > 1 ? "colonnes" : "colonne"}`,
  colonneEnCause: "Champ concerné — lecture seule",
  valeurFichier: "Valeur du fichier",
  valeurActuelle: "Valeur actuelle",
  raison: "Raison",
  propositionTaux: (de: string, vers: string) =>
    `Proposition : ${de} a sans doute été saisi en pourcentage. Convertir ${de} en ${vers} ?`,
  autresColonnes: "Autres colonnes du fichier — lecture seule",
  colonnesQuiChangent: "Autres colonnes qui changent — lecture seule, appliquées si tu valides",
  aucuneAutreDifference: "Aucune autre colonne ne change.",
  colonnesIdentiques: (n: number) => `Afficher les ${n} colonnes identiques à la fiche`,
  nonModifiable: "(non modifiable)",
  // La valeur d'origine n'est pas conservée avec la ligne en attente : seule la mention s'affiche.
  corrigeImport: "corrigé à l'import (liste fermée des intitulés)",
  avertissementsSiValide: "Avertissements qui s'appliqueront si tu valides",
  aucun: "Aucun.",
  afficher: "Afficher",
  masquer: "Masquer",
  valeurMasquee: "valeur masquée",
  retourListe: "Retour à la liste",
  introuvable: "Cette ligne n'existe pas ou a déjà été traitée.",
};

/* ---------------------------------------------------------------------------
 * Badges et mentions (E-13, §12)
 * ------------------------------------------------------------------------- */
export const BADGES = {
  inactif: "Inactif",
  inactifEchu: (date: string) => `Inactif — contrat échu le ${date}`,
  inactifAVenir: (date: string) => `Inactif — embauche à venir le ${date}`,
  naFreelance: "Non applicable (freelance)",
  naStagiaire: "Non applicable (stagiaire)",
  negatif: "(négatif)",
};


/* ---------------------------------------------------------------------------
 * Décisions sur les incohérences (E-09, §6.9 et §6.10 de import-csv.md)
 * ------------------------------------------------------------------------- */
const FORMAT_DECISION = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
const dateDecision = (iso: string) => {
  const p = Object.fromEntries(FORMAT_DECISION.formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return `${p.day}/${p.month}/${p.year} à ${p.hour}:${p.minute}`;
};
const LIBELLES_COURTS: Record<string, string> = {
  type_contrat: "Type de contrat", profil_acces: "Profil d'accès", code_service: "Code service", id_manager: "Manager",
  taux_temps_travail: "Taux de temps de travail", salaire_brut_mensuel: "Salaire brut mensuel",
};

export const MESSAGES_INC = {
  libelle: (c: string) => LIBELLES_COURTS[c] ?? c,
  m01: (auteur: string, iso: string) => `Cette ligne a déjà été traitée par ${auteur} le ${dateDecision(iso)}. Ta décision n'a pas été enregistrée.`,
  m01Inconnu: "Cette ligne a déjà été traitée. Ta décision n'a pas été enregistrée.",
  m02: (choisi: string, ligne: string) => `Ce choix de manager crée une boucle hiérarchique : ${choisi} a déjà ${ligne} au-dessus de lui (directement ou non). Choisis un autre manager ou « Sans manager ».`,
  m03: (id: string) => `Ce manager n'existe pas : aucun collaborateur ne porte l'identifiant ${id}. Choisis un collaborateur dans la liste ou « Sans manager ».`,
  m04: "Profil d'accès inconnu : choisis RH_ADMIN, MANAGER ou COLLABORATEUR.",
  m05: "Validation refusée : plus aucun RH_ADMIN ne serait actif et l'application ne pourrait plus être administrée. Choisis un autre profil d'accès, ou rejette la ligne.",
  m06: "Cette ligne concerne ta propre fiche : elle doit être traitée par une autre personne RH_ADMIN.",
  m07: (libelle: string) => `Choisis une valeur pour ${libelle}.`,
  m08: "Le taux de temps de travail doit être supérieur à 0 et au plus égal à 1 (ex. 0.8 pour 80 %).",
  m09: "Le salaire doit être supérieur à 0. Saisis le salaire brut mensuel en euros (ex. 2150.00).",
  m10: "Nombre attendu : chiffres uniquement, avec un point décimal (ex. 2150.00), sans espace ni symbole € ou %.",
  m11: "Choisis un motif de rejet.",
  m12: (n: number) => `Commentaire trop long : ${n} caractères pour 255 au maximum.`,
  m13: "Valeur interdite : une valeur ne peut pas commencer par =, +, - ou @.",
  m14: (raison: string) => `La ligne n'a pas pu être validée et a été rejetée : ${raison} Elle figure dans l'historique des rejets. Pour l'importer, corrige ton fichier et réimporte-le.`,
  m15: "Ta décision n'a pas pu être enregistrée (connexion interrompue). La ligne est toujours en attente. Réessaie.",
  valideeCreee: (ligne: number, id: number, nom: string, compte: boolean) =>
    `Ligne ${ligne} (${id}) validée : la fiche de ${nom} a été créée${compte ? " et son compte ouvert" : ""}.`,
  valideeMaj: (ligne: number, id: number, nom: string) => `Ligne ${ligne} (${id}) validée : la fiche de ${nom} a été mise à jour.`,
  rejetee: (ligne: number, id: number) => `Ligne ${ligne} (${id}) rejetée. Elle figure dans l'historique des rejets.`,
  // Fenêtres (§6.9)
  validerTitre: (ligne: number, id: number) => `Valider la ligne ${ligne} (${id}) ?`,
  validerNouvelle: (id: number, nom: string) => `La fiche de ${id} (${nom}) sera créée avec les valeurs corrigées.`,
  validerCompte: (email: string) => `Un compte de connexion sera ouvert pour ${email} (si la personne est active).`,
  validerExistant: (id: number, nom: string) => `La fiche de ${id} (${nom}) sera mise à jour. Ses soldes CP et RTT ne seront pas modifiés.`,
  definitive: "Cette décision est définitive. Pour la modifier ensuite, il faudra réimporter une ligne corrigée.",
  rejeterTitre: (ligne: number, id: number) => `Rejeter la ligne ${ligne} (${id}) ?`,
  rejeterNouvelle: (id: number) => [
    "La ligne ne sera pas importée et son contenu sera effacé.",
    `Aucune fiche ni aucun compte ne sera créé pour ${id}.`,
  ],
  rejeterExistant: (id: number) => [`La fiche de ${id} reste inchangée : elle garde toutes ses valeurs actuelles. Les autres changements de cette ligne ne sont pas appliqués.`],
  /** RG-GTA-35 (critère 3), maquette §6.9 : encadré avant le rejet d'un manager ; identifiants seulement, singulier et pluriel soignés. */
  rejetSansManager: (ids: readonly number[]) =>
    ids.length === 1
      ? `Ce rejet laisse 1 collaborateur sans manager : ${ids[0]}. Il reste importé. Ses absences et entretiens seront traités par le RH_ADMIN désigné pour son service.`
      : `Ce rejet laisse ${ids.length} collaborateurs sans manager : ${ids.join(", ")}. Ils restent importés. Leurs absences et entretiens seront traités par le RH_ADMIN désigné pour leur service.`,
  traceSubordonnes: (n: number) => `Rejet laissant ${n} collaborateur${n > 1 ? "s" : ""} sans manager`,
  traceMinimale: "Seule une trace minimale (identifiant, colonne, raison, motif) sera conservée dans l'historique des rejets.",
  rejeterDefinitive: "Cette décision est définitive. Pour importer cette personne plus tard, corrige ton fichier et réimporte-le.",
  motif: "Motif du rejet",
  choisirMotif: "Choisis un motif",
  commentaire: "Commentaire (facultatif)",
  compteur: (n: number) => `${n} / 255`,
  rappelCommentaire: "N'indique aucune information personnelle (santé, situation familiale…).",
  validerLigne: "Valider la ligne",
  rejeterLigne: "Rejeter la ligne",
  corrigerValider: "Corriger et valider",
  nouvelleValeur: "Nouvelle valeur",
  choisirValeur: (libelle: string) => `Choisis : ${libelle}`,
  accepterConversion: "Accepter la conversion",
  refuserConversion: "Refuser la conversion",
  conversionAcceptee: (v: string) => `Conversion acceptée : ${v}`,
  changer: "Changer",
  changerAccessible: "Changer le choix de conversion du taux de temps de travail",
  conversionRefusee: "Conversion refusée. Saisis le taux :",
  resteAValider: "Il ne reste plus qu'à valider la ligne.",
  nouveauTaux: "Nouveau taux",
  aideTaux: "ex. 0.8 pour 80 %, 1.0 pour un temps plein",
  nouveauManager: "Nouveau manager",
  choisirCollaborateur: "Choisir un collaborateur (identifiant)",
  sansManager: "Sans manager",
  aideSansManager: "Ses absences et entretiens seront traités par le RH_ADMIN désigné pour son service.",
  nouveauSalaire: "Nouveau salaire brut mensuel (en euros)",
  aideSalaire: "ex. 2150.00",
  envoi: "Envoi…",
};

export const IA = {
  // Charte §7.1 : mention obligatoire et non désactivable sur tout contenu proposé par l'IA
  mention: "Proposé par Jules — à relire",
};

export const AGENDA = {
  titreEquipe: "Qui est absent cette semaine ?",
  titreMoi: "Mes absences de la semaine",
  videEquipe: "Personne n'est absent cette semaine.",
  videMoi: "Tu n'as aucune absence cette semaine.",
  aujourdhuiBadge: "Aujourd'hui",
  jourSansAbsence: "—",
  jourSansAbsenceLecteur: "Aucune absence ce jour",
  navigation: "Changer de semaine",
  personne: "Personne n'est absent.",
  aVenir: "À venir",
  rienAVenir: "Aucune absence à venir sur cette semaine.",
  du: (a: string, b: string) => `du ${a} au ${b}`,
  ajouter: "Ajouter à mon agenda",
};


export const COMMUN = {
  fermer: "Fermer",
  annuler: "Annuler",
  exemple: "exemple",
};


/* ---------------------------------------------------------------------------
 * Recherche, liste et fiche collaborateur (maquette R-11 à R-19, D-060 ; RG-GTA-44 à 49, 100 à 103)
 * ------------------------------------------------------------------------- */
export const RECHERCHE = {
  libelle: "Chercher un collaborateur",
  libelleGlobal: "Rechercher",
  aideGlobale: "Recherche une personne, une fonction…", // D-153 (retour d'Elsa PAYAN : plus intuitif)
  aidePages: "Une page : Absences, Offres…",
  page: "Page",
  aideRh: "Nom, prénom, poste, identifiant ou e-mail",
  aideManager: "Nom, prénom, poste ou identifiant",
  aideLecteur: "Tape le début d'un nom, d'un prénom, d'un poste ou d'un identifiant. Au moins 2 caractères. Raccourci : touche /, ou Ctrl+K (Cmd+K sur Mac).",
  raccourciInfobulle: "Raccourci : / ou Ctrl+K (Cmd+K sur Mac)",
  raccourciInfobullePages: "Raccourci : /",
  aideLecteurPages: "Tape le début du nom d'une page. Au moins 2 caractères.",
  tropCourt: "Tape au moins 2 caractères.",
  tropLong: "Recherche trop longue.",
  chargement: "Je cherche…",
  chargementLong: "Ça prend plus de temps que prévu…",
  aucun: "Aucun résultat.",
  aucunAide: "Tu peux chercher par le début d'un nom, d'un prénom ou d'un poste.",
  voirTous: "Voir tous les résultats",
  precise: "Précise ta recherche pour voir plus.",
  limite: "Trop de recherches. Réessaie dans un instant.",
  erreur: "La recherche n'a pas pu aboutir (connexion interrompue). Vérifie ta connexion, puis réessaie.",
  reessayer: "Réessayer",
  session: "Ta session a expiré. Reconnecte-toi pour continuer.",
  vueChangee: "Ta vue a changé. Recharge la page.",
  accesRefuse: "Oups, cette page n'est pas pour toi.",
  effacer: "Effacer",
  rechercher: "Rechercher",
  nombre: (n: number) => (n === 1 ? "1 résultat" : `${n} résultats`),
  toi: "Toi",
  inactif: "Inactif",
};

export const LISTE = {
  titreOnglet: "Collaborateurs",
  titreRh: "Collaborateurs",
  titreManager: "Équipe",
  versImports: "Importer",
  actifs: (n: number) => `${n} ${n > 1 ? "actifs" : "actif"}`,
  collaborateursActifs: (n: number) => `${n} ${n > 1 ? "collaborateurs actifs" : "collaborateur actif"}`,
  legende: "Liste des collaborateurs",
  equipeVide: "Aucun collaborateur dans ton équipe pour le moment.",
  rechercheAccueil: (n: number) => `Résultat de ta recherche : ${n} ${n > 1 ? "personnes" : "personne"}.`,
  retirerRecherche: "Retirer la recherche",
  filtreApplique: (texte: string) => `Filtre appliqué : ${texte}`,
  retirerFiltre: "Retirer le filtre",
  perimetreRh: (n: number) => `Mon périmètre : toute l'entreprise · ${n} ${n > 1 ? "personnes actives" : "personne active"}`,
  perimetreRhAide: "Tu vois toutes les personnes de l'entreprise. Clique sur un service pour filtrer la liste.",
  /** RG-GTA-251 : un seul chiffre par écran (celui du badge) ; le périmètre du manager n'en répète pas un second. */
  perimetreManager: (_n: number) => "Mon périmètre : ma ligne hiérarchique",
  perimetreManagerAide: "Tu vois ton équipe, directe et indirecte, et ta propre fiche.",
  perimetreInactifs: (n: number) => `${n} ${n > 1 ? "personnes inactives" : "personne inactive"} en plus (statut à choisir dans le tableau).`,
  erreur: "La liste n'a pas pu être chargée. Vérifie ta connexion, puis recharge la page.",
  colonnes: {
    id: "Identifiant", nom: "Nom", prenom: "Prénom", poste: "Poste", service: "Service", contrat: "Type de contrat",
    embauche: "Date d'embauche", manager: "Manager", cp: "Solde CP", rtt: "Solde RTT", statut: "Statut", email: "E-mail",
    categorie: "Catégorie", taux: "Taux de temps de travail", fin: "Date de fin de contrat", formation: "Niveau de formation",
    competences: "Compétences clés",
  },
  actif: "Actif",
  inactif: "Inactif",
};

export const FICHE = {
  titreOnglet: "Fiche collaborateur",
  retourListe: "Retour à la liste",
  retourAccueil: "Retour à mon accueil",
  chargement: "Je charge la fiche…",
  erreur: "La fiche n'a pas pu être chargée. Vérifie ta connexion, puis recharge la page.",
  blocs: { identite: "Identité", poste: "Poste et service", manager: "Manager", contrat: "Contrat", soldes: "Soldes", remuneration: "Rémunération", competences: "Formation et compétences" },
  id: "Identifiant", email: "E-mail", adresse: "Adresse", telephone: "Téléphone", naissance: "Date de naissance", age: "Âge", ageValeur: (n: number) => `${n} ans`,
  poste: "Poste", service: "Service", categorie: "Catégorie", profil: "Profil d'accès",
  type: "Type", embauche: "Embauché le", anciennete: "Ancienneté", fin: "Fin de contrat", taux: "Taux de temps de travail",
  ancienneteValeur: (ans: number, mois: number) => `${[ans > 0 ? `${ans} ${ans > 1 ? "ans" : "an"}` : "", mois > 0 || ans === 0 ? `${mois} mois` : ""].filter(Boolean).join(" et ")} (calculée)`,
  cp: "Congés payés (CP)", rtt: "RTT",
  salaire: "Salaire brut mensuel", formation: "Niveau de formation", competences: "Compétences clés",
  vide: "(vide)",
  masque: "••••",
  afficher: "Afficher", masquer: "Masquer",
  afficherChamp: (c: string) => `Afficher ${c}`,
  masquerChamp: (c: string) => `Masquer ${c}`,
  erreurRevelation: "La valeur n'a pas pu être affichée. Réessaie.",
  sansManager: (service: string) => `Aucun. Absences et entretiens traités par le RH_ADMIN désigné pour le service ${service}.`,
  managerInactif: "inactif",
  jours: (n: number) => `${String(n).replace(".", ",")} j`,
  negatif: (n: number) => `−${String(Math.abs(n).toFixed(1)).replace(".", ",")} j (négatif)`,
  nonApplicable: (type: string) => `Non applicable (${type === "Freelance" ? "freelance" : "stagiaire"})`,
  echu: (date: string) => `contrat échu le ${date}`,
};

export const VUE = {
  etiquette: "Vue active",
  noms: { rh: "Vue RH", manager: "Vue manager", collaborateur: "Vue collaborateur" } as Record<string, string>,
  /** M-VUE-12 : remplace « Ta vue change ce que tu vois, jamais tes droits. » (la vue plafonne désormais les droits). */
  /** M-VUE-13 : ce que l'on voit dans chaque vue. */
  explications: {
    rh: "Toute l'entreprise : import, absences à valider.",
    manager: "Ton équipe : demandes à valider, absences.",
    collaborateur: "Seulement tes propres informations.",
  } as Record<string, string>,
  changer: "Changer de vue",
  actuelle: "Vue actuelle", // D-166 : affichée en pastille
  ouvrirMenu: (nom: string) => `${nom}. Changer de vue`,
  /** M-VUE-06 */
  passe: (nom: string) => `Tu es passé(e) en ${nom}.`,
  /** M-VUE-01 */
  indisponible: "Cette vue n'est pas disponible pour toi.",
  /** M-VUE-02 */
  perimee: "Ta vue a changé. Recharge la page.",
  recharger: "Recharger",
  /** M-VUE-03 */
  droitsChanges: (nom: string) => `Tes droits ont changé. Tu es passé(e) en ${nom}.`,
  droitsChangesAide: "Si tu penses que c'est une erreur, contacte le service RH.",
  compris: "J'ai compris",
  /** M-VUE-11 */
  aideCollaborateur: "Tu es en Vue collaborateur : tu vois seulement ta fiche.",
  erreurChangement: "Le changement de vue n'a pas pu aboutir. Réessaie dans un instant.",
  /** M-VUE-07 */
  fenetreTitre: "Changer de vue sans enregistrer ?",
  fenetreTexte: (formulaires: string) => `Tu as des modifications non enregistrées dans « ${formulaires} ». Si tu changes de vue, elles seront perdues.`,
  fenetreRester: "Rester ici",
  fenetreChanger: "Changer de vue sans enregistrer",
  fermer: "Fermer",
};

/**
 * Correction d'un avertissement d'import (maquette `corrections-vues-export.md` §6.1, codes M-COR-xx).
 * Les textes venant d'une règle validée sont repris tels quels ; les phrases de guidage sont signalées « + » dans la maquette.
 */
export const COR = {
  etats: { a_corriger: "À corriger", corrige: "Corrigé", verifie: "Vérifié", information: "Information" } as Record<string, string>,
  rienACorriger: "Rien à corriger.", // M-COR-02
  corrigeLe: (date: string, auteur: string) => `Corrigé le ${date} par ${auteur}`, // M-COR-03
  verifieLe: (date: string, auteur: string) => `Vérifié le ${date} par ${auteur}`, // M-COR-03b
  issuCorrection: "Issu d'une correction", // M-COR-03c
  voirTrace: "Voir la trace",
  propreFiche: "Tu ne peux pas corriger ta propre fiche : demande à un autre RH_ADMIN.", // M-COR-04
  seulRh: "Aucun autre RH_ADMIN actif ne peut traiter cette fiche.", // M-COR-05
  seulRhSuite: "Corrige la valeur dans ton fichier source, puis réimporte-le.",
  perime: "Cet avertissement ne concerne plus la fiche actuelle.", // M-COR-06
  pasDeFiche: "Pas encore de fiche : traite d'abord la ligne.", // M-COR-07
  nonImportee: "Ligne non importée : corrige ton fichier, puis réimporte-le.", // M-COR-08
  tropAncien: "Ce rapport est trop ancien pour être corrigé ici. Corrige ton fichier source, puis réimporte-le.", // M-COR-09
  titreRefus: "La correction n'a pas été enregistrée.", // M-COR-10
  ficheInchangee: "La fiche n'a pas été modifiée.",
  motifManquant: "Choisis un motif de correction.", // M-COR-11
  aucuneModification: "Aucune modification : la valeur saisie est la même que la valeur actuelle. Change-la, ou utilise « Confirmer sans modifier » si tu as vérifié qu'elle est juste.", // M-COR-12
  dateInvalide: "Cette date n'existe pas ou n'est pas écrite au format JJ/MM/AAAA. Choisis-la dans le calendrier.", // M-COR-13
  finObligatoire: (type: string) => `Une date de fin est obligatoire pour ${type === "Stage" ? "un stage" : "un CDD"}. Saisis la date de fin prévue au contrat.`, // M-COR-14
  finAvantEmbauche: (fin: string, embauche: string) => `La date de fin de contrat (${fin}) est avant la date d'embauche (${embauche}). Choisis une date après le ${embauche}.`, // M-COR-15
  managerIndisponible: "Ce manager n'est plus disponible (inactif ou introuvable). Choisis un autre manager ou « Sans manager ».", // M-COR-16
  boucle: "Ce manager fait partie de l'équipe de cette personne : cela créerait une boucle. Choisis un autre manager ou « Sans manager ».", // M-COR-17
  ficheModifiee: "Cette fiche a été modifiée depuis que tu as ouvert cette page. Ta correction n'a pas été enregistrée. Actualise la page pour voir les valeurs à jour.", // M-COR-18
  dernierRh: "Cette correction rendrait inactif le dernier RH_ADMIN actif : il doit toujours en rester au moins un. Rien n'a été modifié.", // M-COR-19
  dejaTraite: (qui: string, quand: string) => `Cet avertissement a déjà été corrigé par ${qui} le ${quand}. Ta correction n'a pas été enregistrée.`, // M-COR-20
  champInterdit: "Champ non modifiable. Rien n'a été enregistré.", // M-COR-21
  confirmationIndisponible: "Confirmation non disponible pour cet avertissement.", // RG-GTA-110 point 2
  choixCdi: "Choisis « Supprimer la date de fin » ou saisis la nouvelle date.", // M-COR-22
  confirmerStatutTitre: (id: number) => `Cette correction change le statut de ${id}`,
  devientInactif: (id: number, date: string) => `Cette correction rendra ${id} inactif (contrat échu le ${date}) et désactivera son compte.`, // M-COR-23
  devientActif: (id: number) => `Cette correction rendra ${id} actif : son compte sera réactivé.`,
  confirmerCorrection: "Confirmer la correction",
  corrigeOk: (date: string, auteur: string) => `C'est corrigé. L'avertissement est marqué « Corrigé le ${date} par ${auteur} ».`, // M-COR-24
  subsiste: (raison: string) => `La nouvelle valeur est enregistrée, mais l'avertissement reste : ${raison}`, // M-COR-25
  nouvelAvertissement: (raison: string) => `La correction est enregistrée. Elle fait apparaître un nouvel avertissement : ${raison} Il est ajouté au rapport avec la mention « Issu d'une correction ».`, // M-COR-26
  verifieOk: (date: string, auteur: string) => `C'est noté. L'avertissement est marqué « Vérifié le ${date} par ${auteur} ». La fiche n'a pas été modifiée.`, // M-COR-27
  erreurTechnique: "La correction n'a pas pu être enregistrée (connexion interrompue). Rien n'a été modifié. Vérifie ta connexion, puis réessaie.", // M-COR-28
  rappelCommentaire: "N'indique aucune information personnelle (santé, situation familiale…).", // M-COR-29
  resume: (aCorriger: number, corriges: number, verifies: number, infos: number) =>
    `Aujourd'hui : ${aCorriger} à corriger · ${corriges} ${corriges > 1 ? "corrigés" : "corrigé"} · ${verifies} ${verifies > 1 ? "vérifiés" : "vérifié"} · ${infos} information${infos > 1 ? "s" : ""}`, // M-COR-30
  aucunFiltre: "Aucun avertissement ne correspond à ce filtre.", // M-COR-31
  droits: "Tu n'as pas les droits pour faire cette action. Si tu penses que c'est une erreur, contacte le service RH.", // M-ACC-05
  motifs: ["Erreur de saisie dans le fichier", "Régularisation demandée par la direction", "Autre"] as readonly string[],
  // Libellés de l'écran
  colonneSuite: "Suite à donner",
  corriger: "Corriger",
  confirmerSansModifier: "Confirmer sans modifier",
  titrePage: "Corriger un avertissement",
  retourRapport: "Retour au rapport",
  valeurActuelle: "Valeur actuelle",
  nouvelleValeur: "Nouvelle valeur",
  pourAider: "Pour t'aider (lecture seule)",
  commentaire: "Commentaire (facultatif)",
  motif: "Motif de la correction",
  motifFacultatif: "Motif de la correction (facultatif)",
  enregistrer: "Enregistrer la correction",
  afficher: "Afficher",
  masquer: "Masquer",
  supprimerFin: "Supprimer la date de fin",
  sansManager: "Sans manager",
  etat: "État",
  tousEtats: "Tous les états",
  traceTypes: { corrige: "Avertissement corrigé", verifie: "Avertissement vérifié" } as Record<string, string>,
  valeurMasquee: "valeur masquée",
  motifTrace: (m: string | null) => `Motif : ${m ?? "—"}`,
  aideManager1094: "C'est normal : presque toute l'entreprise dépend de cette personne.",
};

/** Export Excel (maquette C-42 à C-44, M-EXP-xx). */
export const EXPORT = {
  bouton: "Exporter",
  formatLibelle: "Format du fichier",
  excel: "Excel (.xlsx)",
  csv: "CSV (.csv, séparateur point-virgule)",
  mentionFichier: "Document confidentiel, données personnelles. Ne pas diffuser, ne pas conserver au-delà du besoin, supprimer le fichier après usage.", // avis RGPD N-01 : CSV et Excel
  mentionCandidats: "Ne pas conserver plus de 2 ans après le dernier contact.", // avis RGPD N-01 : candidats
  stats: "Document interne : chiffres agrégés, sans nom de candidat ni donnée personnelle. Ne le diffuse pas hors du service RH.", // D-140, RG-STA-06
  titreFenetre: (tableau: string) => `Exporter : ${tableau}`,
  exporter: "Exporter",
  annuler: "Annuler",
  fermer: "Fermer",
  preparation: "Je prépare ton fichier…", // M-EXP-08
  longue: "Ça prend plus de temps que prévu…", // M-EXP-09
  pret: "C'est prêt : le fichier est téléchargé.", // M-EXP-07
  vide: "Aucune ligne à exporter.", // M-EXP-02
  confidentiel: "Ce fichier contient des données personnelles. Ne le transmets pas par e-mail et supprime-le dès que tu n'en as plus besoin.", // M-EXP-10
  jamais: "Le salaire et la date de naissance ne sont jamais exportés.", // M-EXP-11
  absences: "L'export des absences contient leur type, jamais le commentaire ni la pièce jointe.", // M-EXP-12
  import: "Les salaires et les dates de naissance sont remplacés par « valeur masquée ». Le fichier ne contient ni nom ni prénom.", // M-EXP-13
  manager: "Ta liste ne contient que les colonnes courantes.", // M-EXP-14
  contenu: (lignes: number, colonnes: number) => `${lignes} ${lignes > 1 ? "lignes" : "ligne"} · ${colonnes} ${colonnes > 1 ? "colonnes" : "colonne"} · toutes pages comprises, avec tes filtres et tes colonnes affichées.`,
  // Trois listes de plus (docs/maquettes/export-tableaux.md, M-EXP-17 à 24)
  typeJamais: "Le type d'absence (congé, RTT, maladie…), les commentaires et les motifs de refus ne sont jamais exportés.", // M-EXP-17
  candidats: "Le fichier ne contient ni e-mail, ni téléphone, ni CV, ni notes, ni motif de refus : tu retrouves ces informations dans l'application.", // M-EXP-18
  entretiens: "Le fichier indique seulement où en est chaque entretien. Il ne contient jamais le contenu : ni notes, ni objectifs, ni potentiel, ni 9-box.", // M-EXP-19
  videCandidats: "Aucune candidature à exporter pour cette offre.", // M-EXP-20
  videEntretiens: "Aucun entretien à exporter pour cette campagne.", // M-EXP-20
  absencesValidees: "Tu n'y vois que les absences validées de ton équipe.", // M-EXP-21
  sansToi: "Ta propre ligne n'y figure pas.", // M-EXP-22
  pretAvecNombre: (n: number, nom: string) => `C'est prêt : ${n} ${n > 1 ? "lignes exportées" : "ligne exportée"} dans ${nom}.`, // M-EXP-23
  accessibleAbsences: "Exporter les demandes d'absence",
  accessibleCandidats: "Exporter les candidats de l'offre",
  accessibleEntretiens: "Exporter les entretiens de la campagne",
  // RG-ENT-95 (D-673) : rapport du suivi des objectifs
  objectifs: "Le fichier contient l'intitulé, le poids, l'échéance et l'avancement des objectifs. Il ne contient jamais de commentaire, d'évaluation, de potentiel ni de souhait.",
  videObjectifs: "Aucun objectif signé dans ton équipe pour l'instant.",
  videObjectifsRh: "Aucun objectif signé dans l'entreprise pour l'instant.",
  accessibleObjectifs: "Exporter le suivi des objectifs de ton équipe (Excel ou CSV)",
  accessibleObjectifsRh: "Exporter le suivi des objectifs de l'entreprise (Excel ou CSV)",
  compteur: "Ce compteur compte tous tes exports, pas seulement cette liste.", // M-EXP-24
  session: "Ta session a expiré. Reconnecte-toi pour continuer.", // M-CNX-07
  erreur: "L'export n'a pas pu aboutir (connexion interrompue). Rien n'a été téléchargé. Vérifie ta connexion, puis réessaie.", // M-EXP-06
};

/** Tableau de bord manager (docs/maquettes/tableau-de-bord-manager.md §15, M-TDB-01 à 40). Tutoiement. */
const pluriel = (n: number, un: string, plusieurs: string) => (n > 1 ? plusieurs : un);
export const TDB = {
  titreAlertes: "Alertes", // M-TDB-10 ; D-091 : « À faire maintenant » est le titre de la carte
  // 15.1 Bonjour, alertes
  heroDemandes: (n: number) => `J'ai préparé ta journée : ${n} ${pluriel(n, "demande d'absence", "demandes d'absence")} à valider.`, // M-TDB-06, 07
  heroRien: "Rien à valider aujourd'hui, profite !", // M-TDB-08
  // D-153 : plus de date d'envoi dans la phrase (retour d'Elsa PAYAN, 01/12/2026)
  alerteDemandes: (n: number) => (n > 1 ? `${n} demandes d'absence attendent ta décision.` : "1 demande d'absence attend ta décision."), // M-TDB-01, 02
  /** Relance automatique du manager (retour de recette GTA 01/12/2026) : une demande attend depuis 7 jours ou plus. */
  relanceDemandes: " Relance : une demande attend depuis plus d'une semaine.",
  alerteSoldeNegatif: (prenom: string, nom: string, type: string, solde: string) => `Solde négatif : ${prenom} ${nom}, ${type} ${solde}`, // M-TDB-04
  autresSoldesNegatifs: (n: number) => (n > 1 ? `Voir les ${n} autres soldes négatifs` : "Voir l'autre solde négatif"), // M-TDB-05
  voirLesDemandes: (n: number) => `Voir les demandes (${n})`,
  poserUnConge: "Faire une demande d'absence",
  // 15.2 Demandes à valider
  titreDemandes: (n: number) => `Demandes à valider (${n})`, // M-TDB-11
  aucuneDemande: "Aucune demande à valider pour le moment.", // M-TDB-12
  voirToutesLesDemandes: (n: number) => `Voir toutes les demandes (${n})`,
  // 15.3 Périmètre et effectif
  afficherLes: "Afficher les chiffres de :", // M-TDB-13
  mesEquipes: "Mes équipes",
  toutMaLigne: "Toute ma ligne hiérarchique",
  aidePerimetre: "Ce choix ne change pas « Demandes à valider » : tu y vois toujours les demandes que tu dois traiter toi-même.", // M-TDB-14
  annoncePerimetre: (ligne: boolean, n: number) => `Tu vois maintenant : ${ligne ? "toute ta ligne hiérarchique" : "tes équipes"} (${n} ${pluriel(n, "personne", "personnes")}).`, // M-TDB-15
  effectif: (ligne: boolean, personnes: number, salaries: number) =>
    `${ligne ? "Ta ligne hiérarchique" : "Ton équipe"} : ${personnes} ${pluriel(personnes, "personne", "personnes")} · dont ${salaries} ${pluriel(salaries, "salarié", "salariés")} pris en compte dans les soldes`, // M-TDB-16, 17
  // 15.4 Absents de la semaine
  titreAbsents: "Qui est absent cette semaine ?", // M-TDB-18
  absent: "Absent(e)",
  personneAbsenteCetteSemaine: "Personne n'est absent(e) cette semaine.", // M-TDB-20
  personneAbsenteDu: (intitule: string) => `Personne n'est absent(e) ${intitule.charAt(0).toLowerCase()}${intitule.slice(1)}.`, // M-TDB-21
  limitePassee: (date: string) => `Tu ne peux pas remonter avant le ${date}.`, // M-TDB-22
  limiteFuture: "Le calendrier s'arrête au 31/12/2027.", // M-TDB-23
  semaineCourante: "(cette semaine)", // M-TDB-24
  revenirCetteSemaine: "Revenir à cette semaine",
  semainePrecedente: "Semaine précédente",
  semaineSuivante: "Semaine suivante",
  annonceSemaine: (intitule: string) => `Semaine affichée : ${intitule}`,
  colCollaborateur: "Collaborateur",
  colAbsence: "Absence",
  colDates: "Dates",
  colJours: "Jours d'absence",
  // 15.5 Jours d'absence et solde moyen
  titreJoursCourt: "Jours d'absence", // D-144
  titreJours: (du: string, au: string) => `Jours d'absence du ${du} au ${au}`, // M-TDB-25 ; D-144 : période en dates JJ/MM/AAAA
  sousTitreJours: "Absences validées, jours à venir compris.", // M-TDB-26
  jours: (n: number) => `${String(n).replace(".", ",")} j`, // M-TDB-27
  joursLecteur: (prenom: string, nom: string, n: number, mois: string) =>
    `${prenom} ${nom}, ${n === 0 ? "0 jour" : `${String(n).replace(".", ",")} ${n > 1 ? "jours" : "jour"}`} d'absence sur la période ${mois}`,
  affichage: (affichees: number, total: number) => `Affichage de ${affichees} ${pluriel(affichees, "personne", "personnes")} sur ${total}`, // M-TDB-28
  afficherPlus: "Afficher 25 de plus",
  titreSolde: "Solde moyen de l'équipe", // M-TDB-29
  soldeMoyen: (cp: string, rtt: string) => `CP ${cp} · RTT ${rtt}`,
  soldeSalaries: (n: number) => `(${n} ${pluriel(n, "salarié", "salariés")} ; freelances et stagiaires non comptés)`,
  soldeNonApplicable: "Solde moyen : non applicable.", // M-TDB-30
  soldeNonApplicableTexte: "Aucun salarié titulaire de congés payés ou de RTT dans cette équipe.",
  equipeVideTitre: "Aucun collaborateur dans ton équipe pour le moment.", // M-TDB-31
  equipeVideTexte: "Dès qu'une personne rejoindra ton équipe, tu verras ici ses absences et les demandes qui t'attendent.",
  passerVueCollaborateur: "Passer en Vue collaborateur",
  // 15.6 Chargement, erreurs, export
  chargementBloc: "Je prépare tes chiffres…", // M-TDB-32
  erreurBloc: "Ce bloc n'a pas pu être chargé. Recharge la page. Aucune décision n'a été perdue.", // M-TDB-33
  chargementLong: "C'est plus long que prévu. Ça continue, tu peux rester sur la page.", // M-TDB-34
  erreurPerimetre: "Je n'ai pas pu mettre à jour les chiffres. Vérifie ta connexion, puis réessaie.", // M-TDB-35
  erreurPageTitre: "Oups, ça n'a pas marché.", // M-TDB-36
  erreurPageTexte: "Ton tableau de bord n'a pas pu être chargé. Vérifie ta connexion, puis réessaie. Rien n'a été modifié.",
  reessayer: "Réessayer",
  exportAbsentsTitre: "les absents de la semaine", // M-TDB-39
  exportJoursTitre: "les jours d'absence du mois",
  exportAbsentsPeriode: (du: string, au: string, ligne: boolean) => `Semaine du ${du} au ${au} · Périmètre : ${ligne ? "Toute ma ligne hiérarchique" : "Mes équipes"}`, // M-TDB-40
  exportJoursPeriode: (du: string, au: string, ligne: boolean) => `Période : du ${du} au ${au} · Périmètre : ${ligne ? "Toute ma ligne hiérarchique" : "Mes équipes"}`,
  exportAbsentsColonnes: "Colonnes : Nom, Prénom, Absence, Début, Fin, Matin ou après-midi.",
  exportJoursColonnes: "Colonnes : Nom, Prénom, Jours d'absence. Le fichier contient toutes les lignes, y compris les 0 j.",
};

/* ---------------------------------------------------------------------------
 * Carte « À faire maintenant » de l'accueil (D-091, docs/produit/a-faire-maintenant.md) : tutoiement, nombres seulement.
 * Les textes des demandes d'absence (RG-GTA-118, 133, 134) restent ceux de TDB et ECRAN : ils ne sont pas répétés ici.
 * ------------------------------------------------------------------------- */
export const FAIRE = {
  titre: "À faire",
  aJour: "Tout est à jour. Rien ne t'attend aujourd'hui.",
  aFaire: "À faire",
  enCours: "En cours",
  rienAFaire: "Rien à faire pour l'instant",
  rienEnCours: "Rien en cours",
  // D-141 : « Par urgence » devient « Par tâche », « Par thème » devient « Par onglet » (retour d'Elsa PAYAN du 01/12/2026)
  parUrgence: "Par tâche",
  parTheme: "Par onglet",
  enRetard: "En retard",
  vue: "Affichage des tâches",
  lireEntretien: "Ton entretien est prêt à lire.",
  lienLireEntretien: "Lire mon entretien",
  objectifsEnRetard: (n: number) => `Tu as ${n} ${pluriel(n, "objectif", "objectifs")} en retard.`,
  lienObjectifs: "Mettre à jour",
  entretiensATraiter: (n: number, enRetard: number) =>
    `Tu as ${n} ${pluriel(n, "entretien", "entretiens")} à traiter (annuels, mi-année et parcours de ton équipe)${enRetard > 0 ? `, dont ${enRetard} en retard` : ""}.`,
  relanceEntretiens: (n: number) => `Le service RH te relance : ${n} ${pluriel(n, "entretien", "entretiens")} en retard.`,
  lienEntretiens: "Voir les entretiens",
  /** D-672 (RG-ENT-94) : alertes de pilotage du RH dans l'accueil, sans nom ni contenu d'entretien. */
  entretiensADebloquer: (n: number) => `${n} ${pluriel(n, "entretien", "entretiens")} à débloquer : l'évaluateur n'est plus en poste.`,
  lienADebloquer: "Changer d'évaluateur",
  evaluateursEnRetard: (n: number) => `${n} ${pluriel(n, "évaluateur", "évaluateurs")} en retard sur une campagne dont la clôture est dépassée.`,
  lienRelancerEvaluateurs: "Relancer",
  arretsAVerifier: (n: number) => (n > 1 ? `${n} arrêts à vérifier : justificatif non reçu ou non vérifié après 48 h.` : "1 arrêt à vérifier : justificatif non reçu ou non vérifié après 48 h."), // RG-GTA-166
  arretsAnomalie: (n: number) => (n > 1 ? `${n} arrêts maladie dépassent 184 jours continus : anomalie à traiter.` : "1 arrêt maladie dépasse 184 jours continus : anomalie à traiter."), // D-153
  paternitesNonAccolees: (n: number) => (n > 1 ? `${n} congés de paternité ne sont pas accolés au congé de naissance : anomalie à traiter.` : "1 congé de paternité n'est pas accolé au congé de naissance : anomalie à traiter."), // RG-GTA-175
  demandesATraiter: (n: number) => (n > 1 ? `${n} demandes d'absence attendent ta décision.` : "1 demande d'absence attend ta décision."),
  demandesEnRetard: (n: number) => (n > 1 ? `${n} demandes d'absence attendent ta décision depuis plus d'une semaine.` : "1 demande d'absence attend ta décision depuis plus d'une semaine."),
  lienDemandes: "Voir les demandes",
  candidatures: (n: number) => (n > 1 ? `${n} candidatures attendent dans « Nouveau ».` : "1 candidature attend dans « Nouveau »."),
  lienTableau: "Voir le tableau",
  importAttente: (n: number) => (n > 1 ? `${n} lignes d'import attendent ta correction.` : "1 ligne d'import attend ta correction."),
  lienTraiterLignes: "Traiter les lignes",
  importPropres: (n: number) => (n > 1 ? `${n} lignes d'import concernent ta propre fiche.` : "1 ligne d'import concerne ta propre fiche."),
  lienConsulter: "Consulter",
  importRejets: (n: number) => `Le dernier import a rejeté ${n} ${pluriel(n, "ligne", "lignes")}.`,
  lienRapport: "Voir le rapport",
  // D-141 : tâches propres au RH et au manager, case « C'est fait » (RG-GTA-150 à 153)
  onboardings: (n: number) => (n > 1 ? `${n} onboardings sont à clôturer.` : "1 onboarding est à clôturer."),
  lienOnboarding: "Voir les onboardings",
  cocher: (texte: string) => `C'est fait : masquer « ${texte} »`,
  /** D-302 : ce que fait la case, dit une fois en tête de liste */
  aideCase: "Coche une tâche pour masquer ce rappel de ton accueil : le dossier concerné n'est pas modifié. Le rappel revient dès qu'il y a du nouveau.",
  masquees: (n: number) => `${n} ${pluriel(n, "tâche masquée", "tâches masquées")}. Elles reviennent dès qu'il y a du nouveau.`,
  reafficher: "Tout réafficher",
  // D-425 : nettoyer la cloche (masquer = « C'est fait », sans toucher au dossier)
  cloche: {
    masquer: (t: string) => `Masquer la notification : ${t}`,
    toutMasquer: "Tout effacer",
    historique: "Voir l'historique", // D-540 : remplace « Réafficher » ; effacer = vraiment retiré de la cloche
    erreur: "Oups, impossible de masquer pour l'instant. Réessaie dans un instant.",
    aide: "Effacer retire la notification de la cloche : le dossier reste à traiter et la notification reste dans l'historique.",
  },
  // D-540 : page « Historique des notifications »
  historique: {
    titreOnglet: "Historique des notifications",
    titre: "Historique des notifications",
    sousTitre: "Toutes les notifications reçues ces 90 derniers jours, y compris celles que tu as effacées de la cloche.",
    vide: "Aucune notification reçue pour l'instant.",
    videTexte: "Tes prochaines notifications apparaîtront ici dès qu'elles passent par la cloche.",
    erreur: "L'historique n'a pas pu être chargé. Recharge la page dans un instant.",
    retour: "Retour à l'accueil",
    enCours: "En cours",
    aFaire: "À faire",
    /** 7e passe : une notification « à faire » d'un jour passé n'est plus présentée comme à faire (l'historique ne sait pas si elle a été traitée). */
    passee: "Reçue",
    voir: "Ouvrir",
  },
  reporter: (texte: string) => `Reporter à demain : « ${texte} »`,
  erreurReporter: "Oups, la tâche n'a pas pu être reportée. Réessaie dans un instant.",
  erreurMasquer: "Oups, la tâche n'a pas pu être masquée. Réessaie dans un instant.",
  voirLeMotif: "Voir le motif",
  voirMaDemande: "Voir ma demande",
  autres: (n: number) => `et ${n} ${pluriel(n, "autre", "autres")}`,
  erreurPartielle: "Je n'arrive pas à tout lire pour l'instant. Réessaie dans un instant.", // M-ACC-17 : une source manque, les autres lignes restent
  erreurCarte: "Ce bloc n'a pas pu être chargé. Recharge la page.", // RG-GTA-137 point 2 (inchangé) ; jamais un faux « Tout est à jour »
};
