/**
 * Registre des fournisseurs de l'agenda commun (lot 1, option D, D-492). Chaque module publie SES événements, déjà filtrés par SES règles de droits ;
 * l'agenda ne relit jamais les données d'un autre module et n'écrit rien. Une panne d'un fournisseur n'empêche pas les autres (module signalé « indisponible »).
 */
import { JOURS_FERIES } from "@/lib/absences/calendrier";
import { agenda as agendaAbsences, type ContexteAbs } from "@/lib/absences/services";
import { contexteRec, vueDeGestion } from "@/lib/entretiens/contexte";
import { listeEntretiens, type LigneListe } from "@/lib/entretiens/entretien";
import { ajouterJours } from "@/lib/absences/calendrier";
import { admin, contexteRec as contexteRecrutement } from "@/lib/recrutement/contexte";
import { mesArriveesAPreparer } from "@/lib/recrutement/arrivees-manager";
import { listeOnboardings } from "@/lib/recrutement/onboarding";
import { evenementsEntre } from "@/lib/recrutement/evenements-calendrier";
import { creneauxDe } from "@/lib/entretiens/entretien";
import { mesReunions } from "./reunions";
import { etatReunion } from "./reunions-regles";
import { entretiensPourAgendaCommun } from "@/lib/recrutement/entretiens";
import { lundiDe, type EvenementAgenda, type ModuleAgenda, heurePlus } from "./regles";

type Fournisseur = (abs: ContexteAbs, du: string, au: string, equipe: boolean) => Promise<EvenementAgenda[]>;

/** GTA : adaptateur en LECTURE SEULE sur le service de l'agenda des absences (mêmes droits : soi, sa ligne, l'entreprise ; le type d'une absence d'autrui n'est JAMAIS repris ici : « Absent(e) », RG-CAL-03, D-703). */
const absences: Fournisseur = async (abs, du, au, equipe) => {
  const vus = new Map<string, EvenementAgenda>();
  for (let lundi = lundiDe(du); lundi <= au; lundi = ajouterJours(lundi, 7)) {
    const r = await agendaAbsences(abs, lundi);
    if (r.statut !== "ok") throw new Error("absences");
    for (const c of r.creneaux) {
      const id = `abs-${c.idCollaborateur}-${c.debut}-${c.fin}`;
      // D-493 : par défaut, seulement MES absences ; celles des autres (équipe) seulement sur demande « Mon équipe », jamais pour un collaborateur
      if (c.fin < du || c.debut > au || vus.has(id) || (c.idCollaborateur !== abs.moi.id && !equipe)) continue;
      vus.set(id, {
        id, module: "absences", debut: c.debut, fin: c.fin,
        titre: c.idCollaborateur === abs.moi.id ? `Moi : ${c.libelle}` : `${c.prenom} ${c.nom} : Absent(e)`,
        lien: c.idCollaborateur === abs.moi.id ? { href: "/absences", libelle: "Ouvrir mes absences" } : undefined,
      });
    }
  }
  return [...vus.values()];
};

const feries: Fournisseur = async (_abs, du, au) =>
  Object.entries(JOURS_FERIES).filter(([j]) => j >= du && j <= au).map(([j, nom]): EvenementAgenda => ({ id: `ferie-${j}`, module: "feries", titre: nom, debut: j, fin: j }));

const OUVERT = new Set(["brouillon", "en_cours", "soumis"]);
/** Module C : entretiens planifiés et clôtures de campagne de la personne connectée (évalué en vue collaborateur, évaluateur en vue de gestion : RG-ENT-28). */
const entretiens: Fournisseur = async (_abs, du, au) => {
  const c = await contexteRec();
  if (c.etat !== "actif") return [];
  const gestion = vueDeGestion(c.ctx);
  const l = await listeEntretiens(c.ctx, gestion ? "a_realiser" : "mes");
  if (l.statut !== "ok") throw new Error("entretiens");
  const onglet = gestion ? "a_realiser" : "mes";
  const sortie: EvenementAgenda[] = [];
  const clotures = new Map<string, { n: number; date: string }>();
  for (const x of l.lignes as LigneListe[]) {
    if (!OUVERT.has(x.statut)) continue;
    if (x.dateEntretien) {
      const [jour, heure] = x.dateEntretien.split(" ");
      if (jour >= du && jour <= au) {
        sortie.push({ id: `ent-${x.id}`, module: "entretiens", titre: gestion ? `Entretien avec ${x.evalue}` : `Ton entretien avec ${x.evaluateur}`, debut: jour, fin: jour, heure,
          lien: { href: `/entretiens?onglet=${onglet}&ouvrir=${encodeURIComponent(x.id)}`, libelle: "Ouvrir l'entretien" } });
      }
    }
    // RG-CAL-19 : créneaux proposés sans réponse (module C, RG-ENT-71), lus pour les seuls entretiens de MA liste
    if (!x.dateEntretien && (x.statut === "brouillon" || x.statut === "en_cours") && (x.planification === "propose" || x.planification === "reprogramme")) {
      for (const cr of ((await creneauxDe(x.id)) ?? []).filter((y) => y.statut === "propose" && y.jour >= du && y.jour <= au)) {
        sortie.push({
          id: `cre-${x.id}-${cr.jour}-${cr.heure}`, module: "entretiens", debut: cr.jour, fin: cr.jour, heure: cr.heure, heureFin: heurePlus(cr.heure, cr.dureeMin), attente: true,
          titre: gestion ? `Entretien avec ${x.evalue}` : `Ton entretien avec ${x.evaluateur}`, etat: gestion ? "En attente de réponse" : "À confirmer",
          ...(gestion ? { lien: { href: `/entretiens?onglet=${onglet}&ouvrir=${encodeURIComponent(x.id)}`, libelle: "Ouvrir l'entretien" } } : { invitation: `ent-${x.id}` }),
        });
      }
    }
    if (x.dateCloture && x.dateCloture >= du && x.dateCloture <= au && x.evaluateurEstMoi !== false) {
      const k = clotures.get(x.campagne) ?? { n: 0, date: x.dateCloture }; k.n++; clotures.set(x.campagne, k);
    }
  }
  for (const [campagne, k] of clotures) {
    sortie.push({ id: `clot-${campagne}`, module: "entretiens", titre: `Clôture de « ${campagne} » : ${k.n} entretien${k.n > 1 ? "s" : ""} à finaliser`, debut: k.date, fin: k.date, attention: true,
      lien: { href: `/entretiens?onglet=${onglet}`, libelle: "Voir les entretiens" } });
  }
  return sortie;
};

/** Recrutement (D-694, RG-CAL-05) : MES entretiens de candidats (je suis interlocuteur), poste et heure seulement, sans nom de candidat ; rien en vue collaborateur. */
const recrutement: Fournisseur = async (_abs, du, au) => {
  const c = await contexteRecrutement();
  if (c.etat !== "actif") return [];
  const [l, perso] = await Promise.all([entretiensPourAgendaCommun(c.ctx, du, au), evenementsEntre(c.ctx, du, au)]);
  // RG-CAL-16 : mes événements personnels du calendrier de recrutement (D-203), en lecture, pour leur auteur seul (evenementsEntre filtre)
  const mesEvenements = perso.map((x): EvenementAgenda => ({ id: `evt-${x.id}`, module: "recrutement", titre: x.titre, debut: x.date, fin: x.date, heure: x.heure, heureFin: heurePlus(x.heure, x.dureeMinutes), lien: { href: `/recrutement/calendrier?vue=jour&date=${x.date}`, libelle: "Voir dans le calendrier du recrutement" } }));
  return [...mesEvenements, ...l.map((x): EvenementAgenda => ({
    id: `rec-${x.id}`, module: "recrutement", titre: `${x.type} · ${x.poste || "Poste"}`, debut: x.date, fin: x.date, heure: x.heure, heureFin: heurePlus(x.heure, x.dureeMinutes),
    lien: x.lien ? { href: `/recrutement/calendrier?vue=jour&date=${x.date}`, libelle: "Voir dans le calendrier du recrutement" } : undefined,
  }))];
};

/** RG-CAL-09 à 11 : mes réunions (organisateur ou invité), dans toutes les vues ; jamais ajoutées par « Mon équipe ». */
const reunions: Fournisseur = async (abs, du, au) => (await mesReunions(abs.moi.id, du, au)).map((r): EvenementAgenda => ({
  id: `reu-${r.id}`, module: "reunions", reunion: r.id, titre: `${r.titre}${r.lieu ? ` · ${r.lieu}` : ""}`, debut: r.jour, fin: r.jour, heure: r.debut, heureFin: r.fin, etat: etatReunion(r), annule: r.annulee,
  ...(!r.annulee && !r.commencee && !r.jeSuisOrganisateur && r.maReponse === "en_attente" ? { attente: true, invitation: `reu-${r.id}` } : {}),
}));

/** RG-CAL-15 : « Arrivée · Poste », sans nom, selon les droits du module Onboarding (RH : sa liste ; manager : les arrivées qu'il a à préparer). */
const arrivees: Fournisseur = async (_abs, du, au) => {
  const c = await contexteRecrutement();
  if (c.etat !== "actif") return [];
  const sortie = (id: string, date: string, poste: string, href: string): EvenementAgenda => ({ id: `arr-${id}`, module: "arrivees", titre: `Arrivée · ${poste}`, debut: date, fin: date, lien: { href, libelle: "Ouvrir" } });
  if (c.ctx.estRh) {
    const r = await listeOnboardings(c.ctx);
    if (r.statut !== "ok") return [];
    return r.lignes.filter((o) => o.arrivee >= du && o.arrivee <= au).map((o) => sortie(o.id, o.arrivee, o.poste, `/onboarding/${o.id}`));
  }
  const l = (await mesArriveesAPreparer(c.ctx)).filter((a) => a.arrivee >= du && a.arrivee <= au);
  if (l.length === 0) return [];
  const o = await admin().from("offres_emploi").select("id, intitule").in("id", [...new Set(l.map((a) => a.offreId))]);
  if (o.error) throw new Error("offres");
  const poste = new Map((o.data ?? []).map((x) => [x.id as string, x.intitule as string]));
  return l.map((a, i) => sortie(`${a.offreId}-${i}`, a.arrivee, poste.get(a.offreId) ?? "Poste", `/recrutement/offres/${a.offreId}`));
};

export const FOURNISSEURS: Record<ModuleAgenda, Fournisseur> = { absences, entretiens, recrutement, reunions, arrivees, feries };

export async function chargerAgenda(abs: ContexteAbs, modules: readonly ModuleAgenda[], du: string, au: string, equipe = false): Promise<{ evenements: EvenementAgenda[]; indisponibles: ModuleAgenda[] }> {
  const evenements: EvenementAgenda[] = [];
  const indisponibles: ModuleAgenda[] = [];
  await Promise.all(modules.map(async (m) => {
    try { evenements.push(...(await FOURNISSEURS[m](abs, du, au, equipe && abs.vue !== "collaborateur"))); } catch { indisponibles.push(m); }
  }));
  return { evenements, indisponibles };
}
