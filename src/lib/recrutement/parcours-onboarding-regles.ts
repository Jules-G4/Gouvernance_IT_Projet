/**
 * D-683 (RG-ONB-PAR-10 à 13) : parcours par famille de métier, propositions de tâches « Jules » et vue manager. Règles PURES, SANS IA (bibliothèque de modèles) :
 * la famille se déduit de l'intitulé et du service, chaque proposition cite l'extrait de la fiche de poste (ou l'intitulé) qui la justifie, et RIEN n'est ajouté
 * sans le clic « Ajouter » du RH. Le LLM pourra plus tard générer le modèle ; la validation humaine reste obligatoire.
 */
import { ajouterJours } from "@/lib/absences/calendrier";

export type Famille = "finance" | "rh" | "commercial" | "numerique" | "general";
export interface ModeleTache { code: string; libelle: string; responsable: "Service RH" | "Manager"; decalage: number }
interface Modele { famille: Famille; libelle: string; mots: string[]; taches: ModeleTache[] }

const MODELES: Modele[] = [
  { famille: "finance", libelle: "Finance et gestion", mots: ["gestion", "comptab", "financ", "contrôl", "controle", "paie", "trésor", "audit"], taches: [
    { code: "fin-referent", libelle: "Rencontre avec un référent du métier (finance)", responsable: "Manager", decalage: 7 },
    { code: "fin-outils", libelle: "Accès aux outils financiers (ERP, reporting)", responsable: "Service RH", decalage: -1 },
    { code: "fin-cloture", libelle: "Objectif J+90 : première clôture mensuelle en autonomie", responsable: "Manager", decalage: 90 },
  ] },
  { famille: "rh", libelle: "Ressources humaines et formation", mots: ["rh", "ressources humaines", "recrut", "formation", "talent", "sirh", "paie"], taches: [
    { code: "rh-sirh", libelle: "Accès et prise en main du SIRH", responsable: "Service RH", decalage: -1 },
    { code: "rh-binome", libelle: "Binôme avec un collègue RH pendant la première semaine", responsable: "Manager", decalage: 3 },
    { code: "rh-dossier", libelle: "Premier dossier traité de bout en bout, avec relecture", responsable: "Manager", decalage: 60 },
  ] },
  { famille: "commercial", libelle: "Commercial et relation client", mots: ["commercial", "vente", "client", "business", "marketing"], taches: [
    { code: "com-crm", libelle: "Accès au CRM et au portefeuille de comptes", responsable: "Service RH", decalage: -1 },
    { code: "com-terrain", libelle: "Journée terrain avec un commercial confirmé", responsable: "Manager", decalage: 10 },
    { code: "com-objectif", libelle: "Objectif J+90 : portefeuille repris en autonomie", responsable: "Manager", decalage: 90 },
  ] },
  { famille: "numerique", libelle: "Numérique et données", mots: ["data", "donn", "développ", "informatique", "analyst", "digital", "système", "reseau", "réseau"], taches: [
    { code: "num-env", libelle: "Environnement de travail et droits d'accès configurés", responsable: "Service RH", decalage: -1 },
    { code: "num-revue", libelle: "Première revue de travail avec un pair", responsable: "Manager", decalage: 14 },
    { code: "num-livrable", libelle: "Objectif J+60 : premier livrable en production", responsable: "Manager", decalage: 60 },
  ] },
  { famille: "general", libelle: "Parcours général", mots: [], taches: [
    { code: "gen-equipe", libelle: "Point d'équipe d'accueil avec le manager", responsable: "Manager", decalage: 1 },
    { code: "gen-1-1", libelle: "Premier 1:1 de suivi avec le manager", responsable: "Manager", decalage: 7 },
    { code: "gen-bilan", libelle: "Point de mi-parcours avec le manager", responsable: "Manager", decalage: 30 },
  ] },
];

const sans = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** RG-ONB-PAR-10 : famille déduite de l'intitulé puis du service ; à défaut, parcours général. Les mots courts (« rh ») ne comptent que comme mot entier. */
export function familleDuPoste(intitule: string, service = ""): { famille: Famille; libelle: string; mot: string | null } {
  const texte = ` ${sans(`${intitule} ${service}`).replace(/[^a-z0-9]+/g, " ")} `;
  for (const m of MODELES) {
    const mot = m.mots.find((x) => { const y = sans(x); return y.length <= 3 ? texte.includes(` ${y} `) : texte.includes(y); });
    if (mot) return { famille: m.famille, libelle: m.libelle, mot };
  }
  const g = MODELES[MODELES.length - 1];
  return { famille: g.famille, libelle: g.libelle, mot: null };
}

export interface Proposition extends ModeleTache { echeance: string; extrait: string }
/** RG-ONB-PAR-11 : trois propositions au plus, hors tâches déjà ajoutées ; chaque proposition cite un extrait de la fiche de poste (phrase contenant le mot repéré) ou, à défaut, l'intitulé. */
export function propositionsDeTaches(o: { intitule: string; service: string; description: string | null; profil: string | null; arrivee: string; dejaAjoutees: string[] }): { famille: string; propositions: Proposition[] } {
  const f = familleDuPoste(o.intitule, o.service);
  const modele = MODELES.find((m) => m.famille === f.famille)!;
  const phrases = `${o.description ?? ""}. ${o.profil ?? ""}`.split(/(?<=[.!?])\s+|\n+/).map((p) => p.trim()).filter((p) => p.length > 10);
  const extrait = (indice: number) => {
    const cle = f.mot ? sans(f.mot) : null;
    const p = (cle && phrases.find((x) => sans(x).includes(cle))) || phrases[indice % Math.max(phrases.length, 1)];
    const t = p ?? `Poste « ${o.intitule} »`;
    return (t.length > 140 ? `${t.slice(0, 137)}…` : t).replace(/^"+|"+$/g, "");
  };
  const propositions = modele.taches.filter((t) => !o.dejaAjoutees.includes(t.code)).slice(0, 3)
    .map((t, i) => ({ ...t, echeance: ajouterJours(o.arrivee, t.decalage), extrait: extrait(i) }));
  return { famille: f.libelle, propositions };
}
export const modeleParCode = (code: string): ModeleTache | null => MODELES.flatMap((m) => m.taches).find((t) => t.code === code) ?? null;
export const nbTachesTypes = (famille: string): number => MODELES.find((m) => m.libelle === famille)?.taches.length ?? 0;

/** RG-ONB-MGR-10 : « Ta semaine 1 » du manager (suggestions fixes, jamais envoyées automatiquement). */
export const SEMAINE_MANAGER = ["Envoyer un mot de bienvenue avant l'arrivée", "Bloquer une heure dans l'agenda le jour de l'arrivée", "Préparer le premier livrable à confier", "Prévenir l'équipe de l'arrivée"] as const;
export const OBJECTIFS_90 = [{ jalon: "J+30", libelle: "comprendre", jours: 30 }, { jalon: "J+60", libelle: "contribuer", jours: 60 }, { jalon: "J+90", libelle: "autonome", jours: 90 }] as const;
