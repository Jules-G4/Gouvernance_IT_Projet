/**
 * Liste des onboardings : une ligne par candidat intégré, avancement de la checklist et statut. Mêmes droits que la fiche d'onboarding :
 * RH_ADMIN en vue RH seulement (D-248, relu par le serveur). Autres : page « refusée ».
 * RG-REC-121 (D-283) : tâches en retard et prochaine tâche (échéances calculées depuis l'arrivée).
 * RG-REC-127 (D-294) : personnes à surveiller pendant la période d'essai, avec la raison (aucun score).
 */
import type { Metadata } from "next";
import Link from "next/link";
import { classeBouton } from "@/components/ui/bouton-classes";
import AccesRefuse from "@/components/pages/AccesRefuse";
import s from "@/components/recrutement/recrutement.module.css";
import ListeATraiter from "@/components/ui/ListeATraiter";
import CycleVie from "@/components/recrutement/CycleVie";
import { Badge, Carte, EnTetePage, EtatVide, LienBouton, Tableau } from "@/components/ui/base";
import { familleDuPoste } from "@/lib/recrutement/parcours-onboarding-regles";
import CockpitOnboarding from "@/components/recrutement/CockpitOnboarding";
import { aTraiter, bandeauAlertes, chargeParResponsable, friseMultiPersonnes, indicateurs, LIBELLE_RISQUE, risqueArrivee, type ArriveeCockpit } from "@/lib/recrutement/onboarding-cockpit-regles";
import { listeDeparts } from "@/lib/recrutement/cycle";
import { alertesDpae } from "@/lib/recrutement/arrivee";
import { DOSSIER_RH } from "@/lib/libelles-arrivee";
import { listeOnboardings } from "@/lib/recrutement/onboarding";
import { dateFr } from "@/lib/recrutement/regles";
import { filtrerOnboardings, lireFiltreOnboarding } from "@/lib/recrutement/onboarding-liste";
import { ouvrirRec, pageErreurRec } from "@/app/(app)/recrutement/garde";

export const metadata: Metadata = { title: "Onboarding/Offboarding" };

export default async function PageListeOnboardings({ searchParams }: { searchParams: Promise<{ q?: string; statut?: string }> }) {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  const filtre = lireFiltreOnboarding(await searchParams);
  let r;
  try {
    r = await listeOnboardings(g.ctx);
  } catch {
    return pageErreurRec();
  }
  if (r.statut !== "ok") return <AccesRefuse />;
  const dpae = await alertesDpae(g.ctx).catch(() => []);
  const vigilance = r.lignes.filter((l) => l.vigilance.length > 0);
  const nbATraiter = dpae.length + vigilance.length;
  // D-681 : cockpit (calculs purs sur les données déjà relues par le serveur)
  const dep = await listeDeparts(g.ctx).catch(() => null);
  const departs = dep && dep.statut === "ok" ? dep.departs.map((d) => ({ id: d.id, nom: d.nom, dateDepart: d.dateDepart, statut: d.statut, faites: d.faites, total: d.total, transmissionFaite: d.transmissionFaite })) : [];
  const cockpitArrivees: ArriveeCockpit[] = r.lignes.map((l) => ({ id: l.id, prenom: l.prenom, nom: l.nom, poste: l.poste, arrivee: l.arrivee, taches: l.taches, pieces: l.pieces, collaborateurCree: l.collaborateurCree, avancementPourcent: l.pourcent }));
  const file = aTraiter(cockpitArrivees, departs, g.ctx.dateRef);
  const risques = new Map(cockpitArrivees.map((a) => [a.id, risqueArrivee(a, g.ctx.dateRef)]));
  const lignes = filtrerOnboardings(r.lignes, filtre);
  return (
    <div className={s.pile}>
      <EnTetePage titre="Onboarding/Offboarding" sousTitre="Les arrivées, de l'acceptation de l'offre à la fin de la période d'essai, et les départs, de l'ouverture du dossier aux documents de sortie." />
      <CycleVie actif="arrivees">
      <CockpitOnboarding indicateurs={indicateurs(cockpitArrivees, departs, g.ctx.dateRef)} lignes={file} charge={chargeParResponsable(cockpitArrivees, g.ctx.dateRef)} frise={friseMultiPersonnes(cockpitArrivees, departs, g.ctx.dateRef)} alertes={bandeauAlertes(file)} />
      {/* D-388 : bloc « À faire » commun à toute l'application (ListeATraiter) */}
      <ListeATraiter
        id="titre-a-traiter" repliable ouvert total={nbATraiter} statutTotal={dpae.some((x) => x.niveau === "bloquant") ? "erreur" : "attention"}
        lignes={[
          ...dpae.map((x) => ({ cle: `d-${x.onboardingId}`, etiquette: { libelle: "DPAE", statut: x.niveau === "bloquant" ? "erreur" as const : "attention" as const }, titre: `${x.prenom} ${x.nom}`, detail: DOSSIER_RH.alerteFiche(x.jours), href: `/onboarding/${x.onboardingId}`, action: "Ouvrir" })),
          ...vigilance.map((l) => ({ cle: `v-${l.id}`, etiquette: { libelle: "À surveiller", statut: "information" as const }, titre: `${l.prenom} ${l.nom}`, detail: `${l.vigilance[0]}${l.vigilance.length > 1 ? ` (et ${l.vigilance.length - 1} autre${l.vigilance.length > 2 ? "s" : ""})` : ""}`, href: `/onboarding/${l.id}`, action: "Ouvrir" })),
        ]}
        note={vigilance.length > 0 ? "Les signaux « à surveiller » viennent du seul suivi d'intégration, pour proposer un échange à temps ; ce n'est pas une évaluation." : undefined}
      />
      {r.lignes.length > 0 && (
        <form method="get" className={s.filtreListe} role="search" aria-label="Filtrer les onboardings">
          <label className={s.rechercheLibelle} htmlFor="onb-q">Rechercher un candidat intégré ou un poste</label>
          <input id="onb-q" name="q" type="search" defaultValue={filtre.q} placeholder="Nom ou poste" className={`${s.rechercheChamp} ${s.filtreListeChamp}`} />
          <label className={s.rechercheLibelle} htmlFor="onb-statut">Statut</label>
          <select id="onb-statut" name="statut" defaultValue={filtre.statut} className={s.rechercheChamp}>
            <option value="">Tous les statuts</option>
            <option value="arrivee_a_venir">Arrivée à venir</option>
            <option value="collaborateur_cree">Collaborateur créé</option>
            <option value="en_cours">En cours</option>
          </select>
          <button type="submit" className={classeBouton({ variante: "secondaire" })}>Filtrer</button>
          {(filtre.q || filtre.statut) && <Link href="/onboarding">Effacer le filtre</Link>}
        </form>
      )}
      {r.lignes.length === 0 ? (
        <EtatVide titre="Aucun candidat intégré pour l'instant.">Une personne apparaît ici dès que son offre est acceptée puis qu&apos;elle est intégrée depuis sa fiche candidat (étape « Offre accepté »).</EtatVide>
      ) : lignes.length === 0 ? (
        <EtatVide titre="Aucun résultat pour ce filtre.">Essayez un autre nom ou « Tous les statuts ».</EtatVide>
      ) : (
        <Tableau
          legende="Candidats intégrés et avancement de leur checklist"
          colonnes={[{ cle: "nom", titre: "Candidat intégré" }, { cle: "poste", titre: "Poste" }, { cle: "arrivee", titre: "Arrivée" }, { cle: "parcours", titre: "Parcours" }, { cle: "avancement", titre: "Checklist" }, { cle: "prochaine", titre: "Prochaine tâche" }, { cle: "risque", titre: "Risque" }, { cle: "statut", titre: "Statut" }]}
          lignes={lignes.map((l) => ({
            cle: l.id,
            cellules: {
              nom: <Link href={`/onboarding/${l.id}`}>{l.prenom} {l.nom}</Link>,
              poste: l.poste,
              arrivee: dateFr(l.arrivee),
              parcours: <Badge statut="neutre">{familleDuPoste(l.poste).libelle}</Badge>,
              avancement: <span style={{ whiteSpace: "nowrap" }}><progress value={l.faites} max={l.total} aria-label={`Checklist de ${l.prenom} ${l.nom}`} /> {l.faites}/{l.total} · {l.pourcent} %{l.enRetard > 0 && <> <Badge statut="erreur">{l.enRetard} en retard</Badge></>}</span>,
              prochaine: l.prochaine ? <span>{l.prochaine.libelle}<br /><span className={s.meta}>pour le {dateFr(l.prochaine.echeance)}</span></span> : <span className="vide">{l.faites === l.total ? "Checklist terminée" : "Aucune échéance"}</span>,
              risque: <Badge statut={risques.get(l.id) === "eleve" ? "erreur" : risques.get(l.id) === "moyen" ? "attention" : "succes"}>{LIBELLE_RISQUE[risques.get(l.id) ?? "maitrise"]}</Badge>,
              statut: <span><Badge statut={l.statut === "collaborateur_cree" ? "succes" : l.statut === "arrivee_a_venir" ? "neutre" : "attention"}>{l.statutLibelle}</Badge>{l.vigilance.length > 0 && <> <Badge statut="attention">À surveiller</Badge></>}</span>,
            },
          }))}
        />
      )}
      </CycleVie>
    </div>
  );
}
