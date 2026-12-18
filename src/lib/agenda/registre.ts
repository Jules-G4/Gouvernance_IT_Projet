/**
 * Registre des fournisseurs de l'agenda commun (lot 1, option D, D-492). Chaque module publie SES événements, déjà filtrés par SES règles de droits ;
 * l'agenda ne relit jamais les données d'un autre module et n'écrit rien. Une panne d'un fournisseur n'empêche pas les autres (module signalé « indisponible »).
 */
import { JOURS_FERIES } from "@/lib/absences/calendrier";
import { agenda as agendaAbsences, type ContexteAbs } from "@/lib/absences/services";
import { contexteRec, vueDeGestion } from "@/lib/entretiens/contexte";
import { listeEntretiens, type LigneListe } from "@/lib/entretiens/entretien";
import { ajouterJours } from "@/lib/absences/calendrier";
import { contexteRec as contexteRecrutement } from "@/lib/recrutement/contexte";
import { entretiensPourAgendaCommun } from "@/lib/recrutement/entretiens";
import { lundiDe, type EvenementAgenda, type ModuleAgenda } from "./regles";

type Fournisseur = (abs: ContexteAbs, du: string, au: string, equipe: boolean) => Promise<EvenementAgenda[]>;

/** GTA : adaptateur en LECTURE SEULE sur le service de l'agenda des absences (mêmes droits : soi, sa ligne, l'entreprise ; « Absent(e) » sans motif). */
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
        titre: c.idCollaborateur === abs.moi.id ? `Moi : ${c.libelle}` : `${c.prenom} ${c.nom} : ${c.libelle}`,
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

/** Recrutement (D-495, RG-CAL-05) : MES entretiens de candidats (je suis interlocuteur), poste et heure seulement, sans nom de candidat ; rien en vue collaborateur. */
const recrutement: Fournisseur = async (_abs, du, au) => {
  const c = await contexteRecrutement();
  if (c.etat !== "actif") return [];
  const l = await entretiensPourAgendaCommun(c.ctx, du, au);
  return l.map((x): EvenementAgenda => ({
    id: `rec-${x.id}`, module: "recrutement", titre: `${x.type} · ${x.poste || "Poste"}`, debut: x.date, fin: x.date, heure: x.heure,
    lien: x.lien ? { href: `/recrutement/calendrier?vue=jour&date=${x.date}`, libelle: "Voir dans le calendrier du recrutement" } : undefined,
  }));
};

export const FOURNISSEURS: Record<ModuleAgenda, Fournisseur> = { absences, entretiens, recrutement, feries };

export async function chargerAgenda(abs: ContexteAbs, modules: readonly ModuleAgenda[], du: string, au: string, equipe = false): Promise<{ evenements: EvenementAgenda[]; indisponibles: ModuleAgenda[] }> {
  const evenements: EvenementAgenda[] = [];
  const indisponibles: ModuleAgenda[] = [];
  await Promise.all(modules.map(async (m) => {
    try { evenements.push(...(await FOURNISSEURS[m](abs, du, au, equipe && abs.vue !== "collaborateur"))); } catch { indisponibles.push(m); }
  }));
  return { evenements, indisponibles };
}
