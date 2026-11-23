/**
 * Questions d'identité de Jules (J-ID, chantier D-099) : « Qui est mon manager ? », « Qui valide mes congés ? »…
 * Seule exception au « jamais de nom propre » : ces réponses nomment une personne TOUJOURS liée à la personne connectée, lue côté serveur
 * (jamais un nom ni un identifiant tapé). Garde-fous de l'avis RGPD (docs/rgpd/jules-contenu-pourquoi.md, 5b) :
 *  - nom, poste et adresse PROFESSIONNELLE seulement (jamais de téléphone ni d'autre donnée) ; contacts RH : trois au plus ;
 *  - la lecture suit la vue active : en vue Collaborateur, un RH ou un manager reçoit ce que reçoit un collaborateur ;
 *  - une question qui nomme quelqu'un d'autre, ou un numéro, reçoit la réponse neutre commune (voir `moteur.ts`) ;
 *  - donnée absente ou personne inactive : réponse neutre, jamais un ancien nom ;
 *  - rien dans le journal (le code du sujet seulement) ni dans le navigateur (le code seul se garde, la réponse est recalculée) ;
 *  - J-ID-03 (« le manager de mon manager ») est retiré : réponse neutre.
 */
import { RH_MANAGER, T6, VUE_C } from "./sujets-outils";
import type { Intention } from "./intentions";
import type { CodeChemin, ContexteAssistant, ReponseAssistant } from "./types";

export interface PersonneIdentite { prenom: string; nom: string; poste?: string; email?: string }
export type Valideur = { personne: PersonneIdentite } | { serviceRh: true };

/** Lectures serveur de la personne connectée (et d'elle seule). `null` : donnée absente ou refus du service. */
export interface SourcesIdentite {
  manager(): Promise<PersonneIdentite | null>;
  contactsRh(): Promise<PersonneIdentite[] | null>;
  valideur(): Promise<Valideur | null>;
  evaluateur(): Promise<PersonneIdentite | null>;
  fiche(): Promise<{ poste: string; service: string } | null>;
  equipeDirecte(): Promise<number | null>;
}

export const MAX_CONTACTS_RH = 3;

export interface SujetIdentite {
  code: string;
  exemple: string;
  formulations: string[];
  droits: Intention["droits"];
  /** Sensible [S] : jamais dans les questions récentes. */
  sensible?: boolean;
  /** « Y aller » proposé quand la réponse donne un lien. */
  chemin?: CodeChemin;
  /** Réponse lue côté serveur ; `null` = réponse neutre. */
  repondre(c: ContexteAssistant): Promise<Pick<ReponseAssistant, "texte" | "lien"> | null>;
}

const nomComplet = (p: PersonneIdentite) => `${p.prenom} ${p.nom}`.trim();
const LIBELLE_ROLE = { RH_ADMIN: "RH", MANAGER: "manager", COLLABORATEUR: "collaborateur" } as const;
const LIBELLE_VUE = { rh: "RH", manager: "Manager", collaborateur: "Collaborateur" } as const;
const sans = (x: string | undefined) => (x && x.trim() !== "" ? x : null);

export const SUJETS_IDENTITE: SujetIdentite[] = [
  {
    code: "J-ID-01", exemple: "Qui est mon manager ?", droits: T6,
    formulations: ["qui est mon manager", "qui est mon n+1", "mon responsable", "à qui je rends compte", "qui est mon supérieur direct", "qui est mon chef"],
    async repondre(c) {
      const m = await c.sources.identite?.manager();
      if (!m || !sans(m.prenom) || !sans(m.nom)) return null;
      const poste = sans(m.poste);
      const mail = sans(m.email);
      return { texte: `Ton manager est ${nomComplet(m)}${poste ? `, ${poste}` : ""}.${mail ? ` Tu peux lui écrire à ${mail}.` : ""}`, lien: null };
    },
  },
  {
    code: "J-ID-02", exemple: "Qui est mon contact RH ?", droits: T6,
    formulations: ["qui est mon rh", "mon contact rh", "qui contacter aux rh", "qui est ma rh", "à qui écrire au service rh", "qui est mon référent rh"],
    async repondre(c) {
      const l = (await c.sources.identite?.contactsRh())?.filter((p) => sans(p.prenom) && sans(p.nom) && sans(p.email)).slice(0, MAX_CONTACTS_RH);
      if (!l || l.length === 0) return null;
      return { texte: `Au service RH, tu peux écrire à ${l.map((p) => `${nomComplet(p)} (${p.email})`).join(", ")}.`, lien: null };
    },
  },
  {
    code: "J-ID-04", exemple: "Combien de personnes dans mon équipe directe ?", droits: RH_MANAGER, chemin: "trouver-collaborateur",
    formulations: ["combien de personnes dans mon équipe", "taille de mon équipe", "combien de collaborateurs directs", "combien de personnes sont dans mon équipe directe", "mes collègues directs combien"],
    async repondre(c) {
      const n = await c.sources.identite?.equipeDirecte();
      if (n === null || n === undefined) return null;
      const phrase = n === 0 ? "Tu n'as personne dans ton équipe directe." : n === 1 ? "Tu as une personne dans ton équipe directe." : `Tu as ${n} personnes dans ton équipe directe.`;
      return { texte: `${phrase} Tu les retrouves dans ${c.moi.profil === "RH_ADMIN" ? "Collaborateurs" : "Équipe"}.`, lien: { href: "/collaborateurs", libelle: c.moi.profil === "RH_ADMIN" ? "Ouvrir « Collaborateurs »" : "Ouvrir « Équipe »" } };
    },
  },
  {
    code: "J-ID-05", exemple: "Quel est mon rôle ?", droits: T6,
    formulations: ["quel est mon rôle", "quel est mon statut dans l'application", "je suis quoi sur l'appli", "en tant que qui je suis connecté", "quelle est ma vue actuelle"],
    async repondre(c) {
      return { texte: `Tu es connecté(e) en tant que ${LIBELLE_ROLE[c.moi.profil]}, en vue ${LIBELLE_VUE[c.vue]}.`, lien: null };
    },
  },
  {
    code: "J-ID-06", exemple: "Dans quel service je suis ?", droits: T6,
    formulations: ["dans quel service je suis", "mon service", "mon poste", "quel est mon poste", "quel est mon service", "mon intitulé de poste"],
    async repondre(c) {
      const f = await c.sources.identite?.fiche();
      if (!f || !sans(f.poste) || !sans(f.service)) return null;
      return { texte: `Tu es ${f.poste}, service ${f.service}.`, lien: null };
    },
  },
  {
    code: "J-ID-07", exemple: "Qui valide mes congés ?", droits: T6,
    formulations: ["qui valide mes congés", "qui reçoit ma demande", "qui décide de mes congés", "qui est mon valideur", "à qui va ma demande d'absence", "qui valide mes absences"],
    async repondre(c) {
      const v = await c.sources.identite?.valideur();
      if (!v) return null;
      if ("serviceRh" in v) return { texte: "Tes demandes sont traitées par le service RH.", lien: null };
      return { texte: `Tes demandes sont validées par ${nomComplet(v.personne)}.`, lien: null };
    },
  },
  {
    code: "J-ID-08", exemple: "Qui conduit mon entretien ?", droits: VUE_C, sensible: true,
    formulations: ["qui est mon évaluateur", "qui fait mon entretien", "qui conduit mon entretien", "qui m'évalue", "qui est mon évaluateur d'entretien"],
    async repondre(c) {
      const e = await c.sources.identite?.evaluateur();
      if (!e || !sans(e.prenom) || !sans(e.nom)) return null;
      return { texte: `${nomComplet(e)} conduit ton entretien.`, lien: null };
    },
  },
];
