/**
 * Carte « À faire maintenant » de l'accueil (D-091) : composant SERVEUR. Il relit la session, le rôle, le statut actif et la vue active
 * (jamais un paramètre du navigateur) puis interroge uniquement les services déjà contrôlés qui nourrissaient les anciennes bannières.
 * Chaque source est protégée : une panne n'efface pas les autres (RG-GTA-137).
 * D-141 (retours du 01/12/2026) : seules les tâches du rôle (RG-GTA-151, 152) ; les tâches cochées « C'est fait » sont masquées
 * jusqu'à du nouveau (RG-GTA-150, table taches_masquees) ; l'ancienne carte « Entretiens de recrutement » devient une ligne.
 */
import { lignesFeuilles } from "@/lib/temps-travail/notifications-feuille";
import { mesFeuillesPourCloche } from "@/lib/temps-travail/adaptateurs";
import { arriveesMaterielEnRetard } from "@/lib/recrutement/cycle";
import { alertesPeopleAnalytics } from "@/lib/recrutement/alertes-pa-regles";
import { statistiques } from "@/lib/recrutement/statistiques";
import { nbCooptations } from "@/lib/recrutement/cooptation";
import { nbDemandesRhATraiter } from "@/lib/assistant/demandes-rh";
import { mesArriveesAPreparer } from "@/lib/recrutement/arrivees-manager";
import { texteArrivee } from "@/lib/recrutement/arrivees-manager-regles";
import { liensExpiresRh } from "@/lib/recrutement/liens-creneaux";
import { nbGrillesEnRetard } from "@/lib/recrutement/grilles-en-retard";
import { mesFilleuls } from "@/lib/recrutement/parrain";
import { tachesParrainAFaire } from "@/lib/recrutement/parrain-regles";
import { contexteRec } from "@/lib/recrutement/contexte";
import { nbFavorisRecents } from "@/lib/recrutement/favoris";
import { monQuestionnaire } from "@/lib/recrutement/suivi-integration";
import { alertesDpae } from "@/lib/recrutement/arrivee";
import { contexteAbsences } from "@/lib/absences/adaptateurs";
import { rappelsCollaborateur, resumeAccueil } from "@/lib/absences/services";
import { listeEntretiens } from "@/lib/entretiens/entretien";
import { misesAJourAValider } from "@/lib/entretiens/objectifs";
import { resumeAccueilEntretiens } from "@/lib/entretiens/tableaux";
import { entretiensADebloquer } from "@/lib/entretiens/piloter";
import { vuePilotage } from "@/lib/entretiens/pilotage-service";
import { lignesRappels } from "@/lib/entretiens/rappels";
import { lignesReunions } from "@/lib/agenda/rappels";
import { avisEnAttente } from "@/lib/entretiens/avis";
import { donneesBannieres } from "@/lib/donnees-import";
import { nbNouvellesCandidatures, offresAvecNouveaux } from "@/lib/recrutement/entretiens";
import { listeOnboardings } from "@/lib/recrutement/onboarding";
import { listeOffres } from "@/lib/recrutement/offres";
import { decisionsRecentesDemandes, nbDemandesEnAttente } from "@/lib/recrutement/demandes";
import { tachesRecrutement } from "@/lib/recrutement/a-faire";
import { phraseEtapeParcours } from "@/lib/accueil-phrases";
import { plateauEntretien } from "@/lib/entretiens/plateau";
import { tableauDeBord } from "@/lib/tableau-de-bord/services";
import { dateDuJourParis } from "@/lib/import/outils";
import { effacerMasques, lireMasques, type VueTaches } from "@/lib/accueil-taches-masquees";
import {
  aCloturer, appliquerMasques, composerCarte, ligneCandidatures, ligneEtapeEntretien, ligneDecisionDemande, ligneOnboardings, lignesArrivees, ligneAlertesPa, ligneMaterielEnRetard, ligneCooptations, ligneDemandesJules, ligneQuestionnaireIntegration, ligneParrainage, ligneLiensExpires, ligneGrillesEnRetard, ligneVigilance, ligneRappel,
  lignesEntretiensCollaborateur, lignesImport, lignesEntretiensGestion, lignesPilotageEntretiensRh, sourceDemandesManager, sourceDemandesRh, sourceOk, sourcePanne,
  type CarteFaire, type LigneFaire, type SourceFaire,
} from "@/lib/accueil-faire-maintenant";

/** Lit une source ; toute erreur devient une panne de CETTE source seulement. */
async function proteger(f: () => Promise<SourceFaire>): Promise<SourceFaire> {
  try {
    return await f();
  } catch {
    return sourcePanne;
  }
}
async function ctxRec() {
  const c = await contexteRec();
  if (c.etat !== "actif") throw new Error("contexte");
  return c.ctx;
}

/** Collaborateur : ses entretiens et objectifs, et (D-141) l'étape de son entretien dans « En cours » (ex-« Où tu en es »). */
const sourceEntretiensCollaborateur = () => proteger(async () => {
  const ctx = await ctxRec();
  // L'étape de l'entretien est une information : si elle ne peut pas être lue, elle n'est simplement pas affichée (comme l'ancienne progression)
  const [e, mes] = await Promise.all([resumeAccueilEntretiens(ctx), listeEntretiens(ctx, "mes").catch(() => null)]);
  const l = mes?.statut === "ok" ? mes.lignes[0] : undefined; // non signés d'abord : l'entretien en cours
  return sourceOk([...lignesEntretiensCollaborateur(e), ligneEtapeEntretien(l ? phraseEtapeParcours(plateauEntretien({ role: "evalue", annuel: l.annuel === true, statut: l.statut as never, dateEntretien: l.dateEntretien ?? null, preparationFaite: l.preparationFaite === true, vu: l.vu === true, repris: l.signal === "reprise", autre: l.evaluateur, aujourdhui: ctx.dateRef }), l.statut) : null, l?.id), ...(mes?.statut === "ok" ? lignesRappels(mes.lignes, ctx.dateRef, false) : [])]);
});
/** Manager : les entretiens annuels qu'il conduit (D-141 : plus les siens). */
const sourceEntretiensGestion = (ordre: number) => proteger(async () => {
  const ctx = await ctxRec();
  // RG-ENT-74 : rappels J-7 à J (entretien planifié, clôture de campagne) ; s'ils ne peuvent pas être lus, les lignes habituelles s'affichent seules
  const [e, aConduire] = await Promise.all([resumeAccueilEntretiens(ctx), listeEntretiens(ctx, "a_realiser").catch(() => null)]);
  // RG-ENT-99 : avis demandés à cette personne (nom du demandeur seulement) ; illisibles, ils n'empêchent pas le reste de s'afficher
  const avis = await avisEnAttente(ctx).catch(() => []);
  const lignesAvis = avis.map((x) => ({ id: `avis-${x.id}`, ordre: 0.35, attention: true, nombre: 1, texte: `Avis demandé : ${x.demandeur} te demande ton avis sur un entretien.`, lien: { href: `/entretiens/avis/${x.id}`, libelle: "Donner mon avis" } }));
  // RG-ENT-104 : mises à jour d'objectifs à valider (une ligne par personne, sans contenu) ; illisibles, elles n'empêchent pas le reste
  const aValider = await misesAJourAValider(ctx).catch(() => []);
  const lignesObjectifs = aValider.map((x) => ({ id: `avance-objectifs-${x.personneId}`, ordre: 0.2, attention: true, nombre: x.nombre, texte: `${x.personne} a proposé ${x.nombre > 1 ? `${x.nombre} mises à jour` : "une mise à jour"} de ses objectifs : à valider.`, lien: { href: "/entretiens?onglet=equipe", libelle: "Valider ou refuser" } }));
  return sourceOk([...lignesEntretiensGestion(e, ordre), ...(aConduire?.statut === "ok" ? lignesRappels(aConduire.lignes, ctx.dateRef, true) : []), ...lignesObjectifs, ...lignesAvis]);
});
/** D-672 (RG-ENT-94) : RH seulement, vue RH ; les droits sont relus par les services (entretiensADebloquer, vuePilotage). */
const sourcePilotageEntretiensRh = (ordre: number) => proteger(async () => {
  const ctx = await ctxRec();
  const [debloquer, pil] = await Promise.all([entretiensADebloquer(ctx).catch(() => []), vuePilotage(ctx).catch(() => null)]);
  return sourceOk(lignesPilotageEntretiensRh({ aDebloquer: debloquer.length, evaluateursEnRetard: pil && pil.statut === "ok" ? pil.vue.kpi.managersEnRetard : 0 }, ordre));
});
/** Candidatures « Nouveau » : le service ne répond que pour le RH et le manager rattaché à l'offre. */
const sourceCandidatures = (ordre: number) => proteger(async () => {
  const ctx = await ctxRec();
  const n = await nbNouvellesCandidatures(ctx);
  let offres: string[] = [];
  try { if (n && n > 0) offres = await offresAvecNouveaux(ctx); } catch { /* sans la liste, le lien retombe sur la page des offres */ }
  return sourceOk([ligneCandidatures(n, ordre, offres)]);
});
/** D-246 : tâches de recrutement du RH (candidatures à trier, refus à préciser, clôtures, demandes de managers), déplacées de la page Recrutement vers l'accueil. Nombres seuls, jamais de nom. */
const sourceRecrutementRh = (ordre: number) => proteger(async () => {
  const ctx = await ctxRec();
  const r = await listeOffres(ctx);
  if (r.statut !== "ok") return sourceOk();
  const taches = tachesRecrutement(r.offres, ctx.dateRef, await nbDemandesEnAttente(ctx).catch(() => 0));
  const lignes = taches.filter((t) => !t.cle.startsWith("tri-")).map((t) => ({ id: `rec-${t.cle}`, ordre, texte: t.texte, lien: { href: t.href, libelle: "Ouvrir" } }));
  // D-265 (RG-REC-114) : la DPAE est une obligation légale : alerte tant qu'elle n'est pas enregistrée (nombres seuls)
  const dpae = await alertesDpae(ctx).catch(() => []);
  if (dpae.length) {
    const retard = dpae.filter((x) => x.niveau === "bloquant").length;
    lignes.push({ id: "rec-dpae", ordre, texte: `${dpae.length} DPAE à enregistrer${retard ? ` (dont ${retard} en retard : obligation légale)` : ""}`, lien: { href: "/onboarding", libelle: "Ouvrir" } });
  }
  return sourceOk(lignes);
});
/** RG-GTA-152 : onboardings à clôturer (mêmes droits que la liste des onboardings). */
const sourceOnboardings = (ordre: number) => proteger(async () => {
  const ctx = await ctxRec();
  const r = await listeOnboardings(ctx, true); // D-214 : mon périmètre
  if (r.statut !== "ok") return sourceOk();
  return sourceOk([ligneOnboardings(r.lignes.filter((o) => aCloturer(o, ctx.dateRef)).length, ordre), ligneVigilance(r.lignes.filter((o) => (o.vigilance?.length ?? 0) > 0).length)]); // D-309
});
/** D-315 : arrivées à préparer (manager de l'offre, vue manager) : prénom, nom, date et préparatifs restants seulement. */
const sourceArrivees = (ordre: number) => proteger(async () => {
  const c = await contexteRec();
  if (c.etat !== "actif") return sourcePanne;
  return sourceOk(lignesArrivees((await mesArriveesAPreparer(c.ctx)).map((a) => ({ offreId: a.offreId, texte: texteArrivee(a) })), ordre));
});
/** D-322 : recommandations à contacter (RH en vue RH). */
const sourceCooptations = (ordre: number) => proteger(async () => {
  const c = await contexteRec();
  if (c.etat !== "actif") return sourcePanne;
  return sourceOk([ligneCooptations(await nbCooptations(c.ctx).catch(() => 0), ordre)]);
});
/** D-341 : demandes envoyées à la RH depuis Jules (RH en vue RH ; nbDemandesRhATraiter renvoie 0 pour tout autre profil). */
const sourceDemandesJules = (ordre: number) => proteger(async () => {
  const c = await contexteRec();
  if (c.etat !== "actif") return sourcePanne;
  return sourceOk([ligneDemandesJules(await nbDemandesRhATraiter(c.ctx).catch(() => 0), ordre)]);
});
/** D-317 : alertes People analytics (RH en vue RH) ; la lecture est refusée pour tout autre profil par statistiques(). */
const sourceAlertesPa = () => proteger(async () => {
  const c = await contexteRec();
  if (c.etat !== "actif" || !c.ctx.estRh) return sourceOk();
  const r = await statistiques(c.ctx, {});
  return sourceOk(r.statut === "ok" ? [ligneAlertesPa(alertesPeopleAnalytics(r.stats).length, 6)] : []);
});
/** D-332 : matériel et accès IT en retard (RH en vue RH seulement). */
const sourceMateriel = () => proteger(async () => {
  const c = await contexteRec();
  if (c.etat !== "actif" || !c.ctx.estRh) return sourceOk();
  return sourceOk([ligneMaterielEnRetard(await arriveesMaterielEnRetard(c.ctx).catch(() => 0), 6)]);
});
/** RH : lignes d'import à corriger (« intégration d'un profil à corriger »). D-141 : plus de ligne de rejets. */
const sourceImport = (moiId: number) => proteger(async () => sourceOk(lignesImport(await donneesBannieres(moiId))));
/** D-249 : décisions du RH sur mes demandes de recrutement (manager seulement, 7 jours). */
const sourceDecisionsDemandes = () => proteger(async () => sourceOk((await decisionsRecentesDemandes(await ctxRec())).map(ligneDecisionDemande)));
const sourceRappels = () => proteger(async () => {
  const c = await contexteAbsences();
  if (c.etat !== "actif") return sourcePanne;
  const r = await rappelsCollaborateur(c.ctx);
  return r.statut === "ok" ? sourceOk(r.rappels.map(ligneRappel)) : sourcePanne;
});

/** RG-GTA-260 : mes feuilles de temps validées ou à renvoyer (cloche et tâches, vue collaborateur). */
const sourceFeuilles = () => proteger(async () => {
  const c = await contexteAbsences();
  if (c.etat !== "actif") return sourcePanne;
  return sourceOk(lignesFeuilles(await mesFeuillesPourCloche(c.ctx.moi.id), c.ctx.dateRef));
});

/** D-693 (RG-CAL-13) : invitations et annulations de réunions de la personne connectée (toutes vues) ; lignesReunions ne lève jamais. */
const sourceReunions = (moiId: number) => proteger(async () => sourceOk(await lignesReunions(moiId)));

/** D-291 : questionnaire d'intégration de la personne connectée (vue collaborateur). */
const sourceQuestionnaire = () => proteger(async () => {
  const c = await contexteRec();
  if (c.etat !== "actif") return sourcePanne;
  const q = await monQuestionnaire(c.ctx);
  return sourceOk([ligneQuestionnaireIntegration(q.statut === "ouvert")]);
});

/** D-303 (RG-ONB-PAR-02) : tâches de parrain de la personne connectée (toutes vues : un parrain peut être collaborateur, manager ou RH). */
const sourceParrainage = () => proteger(async () => {
  const c = await contexteRec();
  if (c.etat !== "actif") return sourcePanne;
  const f = await mesFilleuls(c.ctx);
  return sourceOk([ligneParrainage(f.reduce((n, x) => n + tachesParrainAFaire(x.arrivee, x.taches.filter((t) => t.faite).map((t) => t.numero), c.ctx.dateRef), 0))]);
});

// D-382 : profils marqués favoris par un manager sur MES offres (7 jours) : cloche seulement
const sourceFavorisManager = () => proteger(async () => {
  const c = await contexteRec();
  if (c.etat !== "actif") return sourcePanne;
  const n = await nbFavorisRecents(c.ctx);
  return sourceOk([n > 0 ? { id: "favoris-manager", ordre: 4, information: true, notifSeulement: true, texte: n > 1 ? `${n} profils ont été marqués favoris par un manager sur tes offres.` : "1 profil a été marqué favori par un manager sur tes offres.", lien: { href: "/recrutement", libelle: "Voir mes offres" } } : null]);
});

/** D-303 (RG-REC-137) : liens de créneaux expirés que j'ai envoyés (vue RH). */
const sourceLiensExpires = () => proteger(async () => {
  const c = await contexteRec();
  if (c.etat !== "actif") return sourcePanne;
  return sourceOk([ligneLiensExpires(await liensExpiresRh(c.ctx))]);
});

/** D-308 (RG-REC-138) : mes grilles d'entretien en retard (manager ou RH interlocuteur). */
const sourceGrillesEnRetard = () => proteger(async () => {
  const c = await contexteRec();
  if (c.etat !== "actif") return sourcePanne;
  return sourceOk([ligneGrillesEnRetard(await nbGrillesEnRetard(c.ctx))]);
});

type Lecture = { etat: "carte"; sources: SourceFaire[]; moiId: number; vue: VueTaches } | { etat: "aucune" } | { etat: "panne" };

/** Sources de la carte pour la personne connectée et sa vue active (relues ici). `demandes` : déjà calculée par la page, sinon relue. */
async function lireSources(demandes?: SourceFaire): Promise<Lecture> {
  let c;
  try {
    c = await contexteAbsences();
  } catch {
    return { etat: "panne" };
  }
  if (c.etat === "inactif" || c.etat === "anonyme") return { etat: "aucune" }; // statut actif relu : ni carte, ni chiffre
  if (c.etat !== "actif") return { etat: "panne" };
  const { vue } = c.ctx;
  const { profil, id: moiId } = c.ctx.moi;
  if (vue === "collaborateur") {
    return { etat: "carte", moiId, vue, sources: await Promise.all([sourceEntretiensCollaborateur(), sourceRappels(), sourceFeuilles(), sourceQuestionnaire(), sourceParrainage(), sourceReunions(moiId)]) };
  }
  if (vue === "manager" && profil !== "COLLABORATEUR") {
    const d = demandes ?? await proteger(async () => {
      const r = await tableauDeBord(c.ctx, {});
      return r.statut === "ok" ? sourceDemandesManager(r) : sourcePanne;
    });
    // Ordre : absences à valider (1), entretiens annuels à conduire (2), candidatures (3), entretiens de recrutement (4), onboardings (5)
    return { etat: "carte", moiId, vue, sources: await Promise.all([Promise.resolve(d), sourceEntretiensGestion(2), sourceArrivees(5), sourceDecisionsDemandes(), sourceParrainage(), sourceGrillesEnRetard(), sourceReunions(moiId)]) }; // D-248 : plus de ligne d'onboarding pour le manager
  }
  if (vue === "rh" && profil === "RH_ADMIN") {
    const d = demandes ?? await proteger(async () => {
      const r = await resumeAccueil(c.ctx);
      return sourceDemandesRh(r.statut === "ok" ? r : null);
    });
    // RG-GTA-151 : profil à corriger (1), absences à arbitrer (2), candidatures à traiter (3), entretiens de recrutement (4), onboardings à clôturer (5)
    return { etat: "carte", moiId, vue, sources: await Promise.all([sourceImport(moiId), Promise.resolve(d), sourcePilotageEntretiensRh(2), sourceCandidatures(3), sourceRecrutementRh(3), sourceOnboardings(5), sourceAlertesPa(), sourceMateriel(), sourceCooptations(5), sourceDemandesJules(2), sourceLiensExpires(), sourceGrillesEnRetard(), sourceFavorisManager(), sourceReunions(moiId)]) };
  }
  return { etat: "aucune" };
}

/** Toutes les lignes (masquées comprises) de la carte de la personne connectée : sert à vérifier une demande « C'est fait » (action serveur). */
export async function lignesDeLaCarte(): Promise<LigneFaire[] | null> {
  const l = await lireSources();
  return l.etat === "carte" ? l.sources.flatMap((s) => (s.statut === "ok" ? s.lignes : [])) : null;
}

/** D-340 (Jules J1) : lignes non masquées (« C'est fait » respecté) de la carte de la personne connectée, sans plafond ni écriture ; null hors carte ou en panne totale. */
export async function lignesVisiblesDeLaCarte(): Promise<LigneFaire[] | null> {
  const l = await lireSources();
  if (l.etat !== "carte") return null;
  const lignes = l.sources.flatMap((s) => (s.statut === "ok" ? s.lignes : []));
  if (lignes.length === 0 && l.sources.some((s) => s.statut === "panne")) return null;
  return appliquerMasques(lignes, await lireMasques(l.moiId, l.vue), dateDuJourParis()).visibles;
}

/**
 * Retourne la carte composée (tâches cochées masquées), ou null (statut inactif, vue sans carte).
 * L'accueil copilote (D-094) l'appelle UNE fois et en tire l'état du jour et la phrase de Jules : aucune lecture en double.
 */
export async function chargerCarte(demandes?: SourceFaire, tout = false, avecNotifs = false): Promise<CarteFaire | null> {
  const lu = await lireSources(demandes);
  // D-380 : les lignes « notification seulement » (ex. demande acceptée) restent hors de « Mes tâches »
  const l = lu.etat === "carte" && !avecNotifs ? { ...lu, sources: lu.sources.map((x) => (x.statut === "ok" ? { ...x, lignes: x.lignes.filter((y) => !y.notifSeulement) } : x)) } : lu;
  if (l.etat === "aucune") return null;
  if (l.etat === "panne") return { etat: "panne" };
  const masques = await lireMasques(l.moiId, l.vue);
  const aujourdhui = dateDuJourParis(); // D-311 : les reports « à demain » s'échoient au jour de Paris
  // Une tâche disparue oublie son masque : si elle réapparaît, elle est de nouveau montrée (« jusqu'à du nouveau »). Seulement si toutes les sources ont répondu.
  if (masques.length && l.sources.every((s) => s.statut === "ok")) {
    const { perimes } = appliquerMasques(l.sources.flatMap((s) => (s.statut === "ok" ? s.lignes : [])), masques, aujourdhui);
    if (perimes.length) await effacerMasques(l.moiId, l.vue, perimes).catch(() => false);
  }
  return composerCarte(l.sources, masques, aujourdhui, tout);
}
