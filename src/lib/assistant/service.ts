/**
 * Service « Poser une question à Jules » (D-084), SANS IA. Ordre des contrôles (rgpd-securite, partie B) :
 *  1. texte valide ; 2. limite de débit (60 par minute et par personne) ; 3. sujets interdits (refus neutre) ;
 *  4. reconnaissance de l'intention (aucune lecture) ; 5. rôle + vue AVANT toute lecture ; 6. appel d'un service existant ;
 *  7. journal sans donnée personnelle (code, rôle, vue, résultat).
 * Le rôle, la vue et l'identité viennent du contexte serveur ; le texte tapé n'est ni transmis aux services ni journalisé.
 */
import { soldeTexte } from "@/lib/absences/messages";
import { INTENTIONS, contientSujetInterdit, estAutorisee, type CodeIntention, type Intention } from "./intentions";
import { choisir, exemplesAide, lienAutorise, suggestionsPour, type Fiche } from "./fiches";
import { LONGUEUR_MAX, designeUneAutrePersonne, estQuestionSurSoi, typeDeSolde } from "./normalisation";
import type { ContexteAssistant, LienReponse, LigneListe, ReponseAssistant } from "./types";

export const LIMITE_PAR_MINUTE = 60;
export const MAX_LIGNES = 10;
/** La liste d'aide ne contient que des questions types (aucune donnée personnelle) : elle peut dépasser les 10 lignes des listes de personnes. */
export const MAX_LIGNES_AIDE = 25;

export const MESSAGES = {
  neutre: "Je n'ai pas cette information pour toi.",
  limite: "Tu poses beaucoup de questions à la suite. Réessaie dans une minute.",
  inconnue: "Je n'ai pas compris ta question. Tu peux par exemple demander :",
  aide: "Voici les questions que je sais traiter :",
  pasEncore: "Cette information n'est pas encore disponible dans Jules.",
  aucun: "Rien à signaler pour le moment.",
};

const reponse = (statut: ReponseAssistant["statut"], texte: string, lignes: string[] = [], lien: LienReponse | null = null, max = MAX_LIGNES): ReponseAssistant =>
  ({ statut, texte, lignes: lignes.slice(0, max), lien });
// Question non comprise : UN seul exemple (le premier de la liste du rôle), pas toute la liste ; la liste complète reste pour « Que sais-tu faire ? ».
const reponseAide = (statut: "ok" | "inconnue", texte: string, c: ContexteAssistant) =>
  reponse(statut, texte, statut === "inconnue" ? suggestionsPour(c.moi.profil, c.vue).slice(0, 1) : exemplesAide(c.moi.profil, c.vue), null, MAX_LIGNES_AIDE);

/** Réponse d'une fiche : texte fixe, aucune lecture ; le lien est contrôlé contre le menu réel de la personne. */
function repondreFiche(c: ContexteAssistant, f: Fiche): ReponseAssistant {
  const x = f.contenu(c.moi.profil, c.vue);
  return reponse("ok", x.texte, x.lignes ?? [], lienAutorise(x.lien, c.moi.profil, c.vue));
}
const neutre = () => reponse("refuse", MESSAGES.neutre);

async function noter(c: ContexteAssistant, code: string, statut: ReponseAssistant["statut"]) {
  try {
    await c.journal.noter({ code, role: c.moi.profil, vue: c.vue, resultat: statut });
  } catch {
    /* le journal ne doit jamais bloquer ni révéler la réponse */
  }
}

function liste(libelle: string, lignes: string[], lien: LienReponse, vide = MESSAGES.aucun): ReponseAssistant {
  if (lignes.length === 0) return reponse("ok", vide, [], lien);
  const plus = lignes.length > MAX_LIGNES ? ` (${MAX_LIGNES} affichés)` : "";
  return reponse("ok", `${libelle} : ${lignes.length}${plus}.`, lignes, lien);
}

/** Écarte la personne elle-même des listes de la ligne hiérarchique (jamais de donnée de potentiel sur soi). */
const sansMoi = (c: ContexteAssistant, l: LigneListe[]) => l.filter((x) => x.personneId !== c.moi.id).map((x) => x.libelle);

async function repondre(c: ContexteAssistant, i: Intention, texte: string): Promise<ReponseAssistant> {
  const S = c.sources;
  switch (i.code) {
    case "AIDE":
      return reponseAide("ok", MESSAGES.aide, c);
    case "CONGES_SOLDE": {
      const s = await S.soldes();
      if (!s) return neutre();
      const t = typeDeSolde(texte);
      const parts: string[] = [];
      if (s.cp !== null && t !== "RTT") parts.push(`${soldeTexte(s.cp)} de congés payés`);
      if (s.rtt !== null && t !== "CP") parts.push(`${soldeTexte(s.rtt)} de RTT`);
      const lien = c.vue === "collaborateur" ? { href: "/absences", libelle: "Voir mes absences" } : null;
      return parts.length ? reponse("ok", `Il te reste ${parts.join(" et ")}.`, [], lien) : reponse("ok", "Ton contrat n'a pas de solde de congés à afficher.", [], lien);
    }
    case "RECRUTEMENTS_EN_COURS": {
      const o = await S.offresEnCours();
      if (!o) return neutre();
      return liste("Offres en cours", o.map((x) => (x.candidatures === null ? x.intitule : `${x.intitule} (${x.candidatures} candidature${x.candidatures > 1 ? "s" : ""})`)), { href: "/recrutement", libelle: "Ouvrir le recrutement" });
    }
    case "CANDIDATS_ATTENTE_ENTRETIEN": {
      const k = await S.candidatsEnAttenteEntretien();
      if (!k) return neutre();
      return liste("Candidats présélectionnés sans entretien planifié", k.map((x) => `${x.nom} — ${x.offre}`), { href: "/recrutement", libelle: "Ouvrir le recrutement" });
    }
    case "ENTRETIENS_A_REALISER":
    case "OBJECTIFS_EN_RETARD":
    case "TALENTS_FORT_POTENTIEL":
    case "CAMPAGNES_INCOMPLETES": {
      const m = S.moduleC;
      if (!m) return reponse("ok", MESSAGES.pasEncore);
      const soi = i.code === "OBJECTIFS_EN_RETARD" && c.vue === "collaborateur";
      // vue Collaborateur : uniquement SES objectifs ; une autre personne désignée (nom, équipe, numéro) : réponse neutre
      if (soi && designeUneAutrePersonne(texte)) return neutre();
      const appel = {
        ENTRETIENS_A_REALISER: () => m.entretiensARealiser(), OBJECTIFS_EN_RETARD: () => m.objectifsEnRetard(),
        TALENTS_FORT_POTENTIEL: () => m.talentsFortPotentiel(), CAMPAGNES_INCOMPLETES: () => m.campagnesIncompletes(),
      }[i.code];
      const l = await appel();
      if (!l) return neutre();
      const titres: Record<string, string> = {
        ENTRETIENS_A_REALISER: "Collaborateurs avec un entretien à réaliser", OBJECTIFS_EN_RETARD: soi ? "Tes objectifs en retard" : "Objectifs en retard",
        TALENTS_FORT_POTENTIEL: "Talents à fort potentiel", CAMPAGNES_INCOMPLETES: "Managers avec une campagne incomplète",
      };
      const ongletEquipe = c.vue === "manager" ? "equipe" : "campagnes";
      const liens: Record<string, LienReponse> = {
        ENTRETIENS_A_REALISER: { href: "/entretiens?onglet=a_realiser", libelle: "Ouvrir « À réaliser »" },
        OBJECTIFS_EN_RETARD: soi ? { href: "/entretiens", libelle: "Ouvrir « Mes entretiens »" } : { href: `/entretiens?onglet=${ongletEquipe}`, libelle: c.vue === "manager" ? "Ouvrir « Mon équipe »" : "Ouvrir « Campagnes »" },
        TALENTS_FORT_POTENTIEL: { href: "/entretiens?onglet=talents", libelle: "Ouvrir « Talents »" },
        CAMPAGNES_INCOMPLETES: { href: "/entretiens", libelle: "Ouvrir « Campagnes »" },
      };
      // la personne elle-même est retirée des listes de la ligne ; ses propres objectifs (vue Collaborateur) restent
      return liste(titres[i.code], soi ? l.map((x) => x.libelle) : sansMoi(c, l), liens[i.code]);
    }
  }
}

/** Point d'entrée. Ne lève jamais d'erreur vers l'appelant : une panne d'un service donne la réponse neutre. */
export async function poserQuestion(c: ContexteAssistant, texte: unknown): Promise<ReponseAssistant> {
  // 1. texte valide (le texte n'est lu que pour choisir une intention)
  if (typeof texte !== "string" || texte.trim() === "" || texte.length > LONGUEUR_MAX) {
    const r = reponseAide("inconnue", MESSAGES.inconnue, c);
    await noter(c, "TEXTE_INVALIDE", r.statut);
    return r;
  }
  // 2. limite de débit, avant toute lecture
  if (!(await c.limiteur.consommer(`assistant:${c.moi.id}`, LIMITE_PAR_MINUTE))) {
    const r = reponse("limite", MESSAGES.limite);
    await noter(c, "LIMITE", r.statut);
    return r;
  }
  // 3. sujets jamais traités (salaire, naissance, maladie, motif…) : refus neutre
  if (contientSujetInterdit(texte)) {
    const r = neutre();
    await noter(c, "SUJET_INTERDIT", r.statut);
    return r;
  }
  // 4. intention
  const choix = choisir(texte);
  if (!choix) {
    const r = reponseAide("inconnue", MESSAGES.inconnue, c);
    await noter(c, "INCONNUE", r.statut);
    return r;
  }
  // 5. rôle + vue AVANT toute réponse. Une fiche n'a aucune lecture : hors rôle ou hors vue, même réponse neutre que pour une donnée.
  if (choix.type === "fiche") {
    const f = choix.fiche;
    const r = estAutorisee(f, c.moi.profil, c.vue) ? repondreFiche(c, f) : neutre();
    await noter(c, f.code, r.statut);
    return r;
  }
  const i = choix.intention;
  // puis question « sur soi », AVANT toute lecture
  if (!estAutorisee(i, c.moi.profil, c.vue) || (i.surSoi && !estQuestionSurSoi(texte))) {
    const r = neutre();
    await noter(c, i.code, r.statut);
    return r;
  }
  // 6. un service existant calcule la réponse avec le périmètre de la personne
  let r: ReponseAssistant;
  try {
    r = await repondre(c, i, texte);
  } catch {
    r = neutre();
  }
  await noter(c, i.code, r.statut);
  return r;
}

export const CODES_INTENTIONS: CodeIntention[] = INTENTIONS.map((i) => i.code);
