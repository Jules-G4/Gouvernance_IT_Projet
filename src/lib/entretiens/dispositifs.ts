/**
 * Boîte à outils : dispositifs et pistes proposés selon les souhaits (E-03, RG-ENT-55 à 57, D-445). Calcul PUR par règles explicites,
 * sans IA générative (D-043) : chaque piste affiche « pourquoi » elle est proposée ; elle n'est jamais imposée (la personne et son manager choisissent).
 * Catalogue en dur, sans plan de formation ni budget : le module A reste hors périmètre (écart assumé S-ENT, D-001). Liens d'information officiels à revérifier avant le rendu.
 */
import { normaliser } from "@/lib/recherche";

export interface Dispositif { id: string; nom: string; phrase: string; lien: string | null }
export const DISPOSITIFS: readonly Dispositif[] = [
  { id: "cpf", nom: "Compte personnel de formation (CPF)", phrase: "Financer une formation certifiante avec les droits acquis, à ton initiative.", lien: "https://www.moncompteformation.gouv.fr" },
  { id: "vae", nom: "Validation des acquis de l'expérience (VAE)", phrase: "Faire reconnaître ton expérience par un diplôme ou un titre, sans repasser par une formation complète.", lien: "https://vae.gouv.fr" },
  { id: "bilan", nom: "Bilan de compétences", phrase: "Faire le point sur tes compétences et construire un projet, avec un organisme extérieur.", lien: "https://www.moncompteformation.gouv.fr" },
  { id: "cep", nom: "Conseil en évolution professionnelle (CEP)", phrase: "Un conseil gratuit et confidentiel pour préciser ton projet d'évolution ou de reconversion.", lien: "https://mon-cep.org" },
  { id: "pro_a", nom: "Reconversion ou promotion par l'alternance (Pro-A)", phrase: "Changer de métier ou monter en qualification en alternant formation et travail, avec l'accord de l'employeur.", lien: "https://travail-emploi.gouv.fr" },
  { id: "transition", nom: "Projet de transition professionnelle", phrase: "Financer une formation longue pour changer de métier, avec un congé dédié.", lien: "https://transitionspro.fr" },
  { id: "tutorat", nom: "Tutorat ou mentorat interne", phrase: "Être accompagné par une personne plus expérimentée de l'entreprise, ou transmettre ton savoir.", lien: null },
  { id: "formation_interne", nom: "Formation interne", phrase: "Suivre une formation proposée par l'entreprise sur ton sujet.", lien: null },
  { id: "mission", nom: "Mission transverse ou projet", phrase: "Acquérir une compétence en travaillant sur un projet hors de ton périmètre habituel.", lien: null },
  { id: "immersion", nom: "Immersion dans un autre métier", phrase: "Passer quelques jours dans l'équipe visée pour vérifier que le métier te convient.", lien: null },
  { id: "mobilite_interne", nom: "Mobilité interne : offres ouvertes", phrase: "Postuler à une offre ouverte de l'entreprise qui correspond à ton souhait.", lien: "/recrutement/offres" },
  { id: "mobilite_internationale", nom: "Mobilité à l'étranger", phrase: "Étudier avec la RH une expérience dans une autre entité ou un autre pays (conditions à définir avec la RH).", lien: null },
  { id: "langues", nom: "Formation en langues", phrase: "Progresser en langue étrangère, par le CPF ou une formation interne.", lien: "https://www.moncompteformation.gouv.fr" },
];
const PAR_ID = new Map(DISPOSITIFS.map((d) => [d.id, d]));
export const dispositifPar = (id: string): Dispositif | undefined => PAR_ID.get(id);
export const SUIVIS = { a_lancer: "À lancer", en_cours: "En cours", fait: "Fait" } as const;
export type SuiviPiste = keyof typeof SUIVIS;
export const MAX_PISTES = 4;

export interface SouhaitPourPistes { type: string | null; horizon: string | null; poste: string; competences: string; commentaire: string; /** Q-ENT-12 : compétences du poste visé que la personne n'a pas (calculées par le serveur) */ manquantes?: readonly string[] }
export interface Piste { dispositif: Dispositif; pourquoi: string }

const TYPE_LIBELLE: Record<string, string> = {
  monter_competences: "rester et monter en compétences", evoluer_metier: "évoluer dans ton métier", changer_metier: "changer de métier",
  mobilite_geographique: "une mobilité géographique", responsabilites_manageriales: "prendre des responsabilités managériales", me_former: "te former sur un sujet",
};
const BASE: Record<string, readonly string[]> = {
  monter_competences: ["tutorat", "formation_interne", "cpf", "mission"],
  me_former: ["cpf", "formation_interne", "tutorat"],
  evoluer_metier: ["tutorat", "mission", "vae", "cpf"],
  changer_metier: ["cep", "immersion", "bilan", "mobilite_interne", "pro_a"],
  responsabilites_manageriales: ["tutorat", "mission", "formation_interne", "cpf"],
  mobilite_geographique: ["mobilite_interne", "mobilite_internationale"],
};
const mots = (t: string) => normaliser(t);
const contient = (texte: string, ...racines: string[]) => racines.some((r) => texte.includes(r));

/** Pistes (4 au plus) pour un souhait : base par type, complétée par l'horizon et par des mots du souhait ; chaque piste dit pourquoi. Aucune piste sans souhait choisi. */
export function pistesPourSouhait(s: SouhaitPourPistes): Piste[] {
  if (!s.type || !(s.type in BASE)) return [];
  const texte = mots(`${s.poste} ${s.competences} ${s.commentaire}`);
  const sujet = TYPE_LIBELLE[s.type];
  const choisies = new Map<string, string>();
  const ajoute = (id: string, pourquoi: string) => { if (!choisies.has(id) && PAR_ID.has(id)) choisies.set(id, pourquoi); };
  // 0. écart de compétences avec le poste visé (Q-ENT-12, D-459) : on oriente d'abord vers ce qui transfère ces compétences
  const manque = (s.manquantes ?? []).slice(0, 3);
  if (manque.length > 0 && ["evoluer_metier", "changer_metier", "responsabilites_manageriales", "monter_competences"].includes(s.type)) {
    const liste = manque.join(", ");
    ajoute("tutorat", `Il te manque pour le poste visé : ${liste}. Un tutorat avec un titulaire du poste transmet ces compétences.`);
    ajoute("mission", `Il te manque pour le poste visé : ${liste}. Un projet hors de ton périmètre te permet de les pratiquer.`);
    ajoute("formation_interne", `Il te manque pour le poste visé : ${liste}. Une formation interne sur ces sujets est à définir avec la RH.`);
  }
  // 1. mots du souhait (les plus précis d'abord)
  if (contient(texte, "etranger", "international", "expatri", "abroad", "pays")) ajoute("mobilite_internationale", "Tu parles de l'étranger ou de l'international dans ton souhait.");
  if (contient(texte, "anglais", "langue", "allemand", "espagnol", "etranger", "international")) ajoute("langues", "Ton souhait évoque une langue ou l'international.");
  if (contient(texte, "diplome", "certif", "titre", "master", "licence")) ajoute("vae", "Tu évoques un diplôme ou une certification : ton expérience peut déjà compter.");
  if (contient(texte, "reconver", "nouveau metier")) ajoute("cep", "Tu évoques une reconversion : un conseil gratuit aide à préciser le projet.");
  // 2. horizon
  if (s.horizon === "moins_1_an" && ["monter_competences", "me_former", "evoluer_metier"].includes(s.type)) ajoute("cpf", `Tu veux avancer en moins d'1 an (${sujet}) : une formation financée par le CPF est rapide à mobiliser.`);
  if (s.horizon === "3_ans_et_plus" && s.type === "changer_metier") ajoute("transition", "Tu as du temps devant toi (3 ans et plus) : un projet de transition prépare un vrai changement de métier.");
  if (s.horizon === "1_2_ans" && s.type === "changer_metier") ajoute("bilan", "Tu veux changer de métier d'ici 1 à 2 ans : un bilan de compétences pose les bases du projet.");
  // 3. base du type de souhait
  for (const id of BASE[s.type]) ajoute(id, `Tu as indiqué vouloir ${sujet}.`);
  return [...choisies].slice(0, MAX_PISTES).map(([id, pourquoi]) => ({ dispositif: PAR_ID.get(id)!, pourquoi }));
}
