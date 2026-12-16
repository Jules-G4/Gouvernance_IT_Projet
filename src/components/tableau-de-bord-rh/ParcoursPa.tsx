/**
 * D-620 (RG-PA-PAR-01 à 10) : sous-onglets Onboarding et Offboarding de l'onglet Talent de People analytics. COMPOSANT SERVEUR, RH_ADMIN en vue RH seulement (relu par les services).
 * Présentation seule : tuiles de chiffres clés (chacune avec sa définition « i »), répartitions en barres, filtres Service et Période dans l'adresse (comme la Vue d'ensemble).
 * Seuil de 5 : un taux ou une moyenne sous 5 dossiers s'affiche « n.d. », un nombre de 1 à 4 « moins de 5 » ; les calculs sont dans parcours-regles.ts.
 */
import Link from "next/link";
import { Carte, EtatVide } from "@/components/ui/base";
import { classeBouton } from "@/components/ui/bouton-classes";
import Info from "@/components/ui/Info";
import { Barres } from "./Barres";
import { DIRECTIONS } from "@/lib/tableau-de-bord-rh/effectifs";
import { PERIODES } from "@/lib/tableau-de-bord-rh/synthese-pa";
import { arriveesPa, departsPa } from "@/lib/tableau-de-bord-rh/parcours";
import type { Compte } from "@/lib/tableau-de-bord-rh/parcours-regles";
import type { Rapport } from "@/lib/tableau-de-bord-rh/rapports-regles";
import type { CtxRec } from "@/lib/recrutement/contexte";
import { dateFr } from "@/lib/recrutement/regles";
import st from "./synthese.module.css";

const fr1 = (n: number) => n.toLocaleString("fr-FR", { maximumFractionDigits: 1 });
const nb = (c: Compte) => ("exact" in c ? String(c.exact) : "moins de 5");
const pct = (v: number | null) => (v === null ? <>n.d.</> : <>{fr1(v)} <small>%</small></>);
const unite = (v: number | null, u: string) => (v === null ? <>n.d.</> : <>{fr1(v)} <small>{u}</small></>);

function Tuile({ titre, definition, valeur, note }: { titre: string; definition: string; valeur: React.ReactNode; note?: string }) {
  return (
    <li className={st.tuile}>
      <h3 className={st.tuileTitre}>{titre}<Info nom={titre}>{definition}</Info></h3>
      <p className={st.tuileValeur}>{valeur}</p>
      {note && <p className={st.variation}>{note}</p>}
    </li>
  );
}

function repartition(r: Rapport, nom: string) {
  if (r.lignes.length === 0) return <p className={st.vide}>Moins de 5 personnes sur la période : pas de détail, pour ne pas identifier de personnes.</p>;
  const max = Math.max(1, ...r.lignes.map((l) => l.effectif));
  return <Barres resume={`${nom} : ${r.lignes.map((l) => `${l.libelle} ${l.effectif}`).join(", ")}.`} lignes={r.lignes.map((l) => ({ libelle: l.libelle, valeur: String(l.effectif), part: (l.effectif / max) * 100, hachure: l.libelle.startsWith("Autres") }))} />;
}

export default async function ParcoursPa({ ctx, vue, service, periode, du }: { ctx: CtxRec; vue: "onboarding" | "offboarding"; service: string | null; periode: number; du: string }) {
  if (!ctx.estRh) return null;
  const nomService = service ? DIRECTIONS.find((d) => d.code === service)?.libelle ?? service : "Toute l'entreprise";
  const reinit = `/people-analytics?onglet=talent&vue=${vue}`;
  const filtres = (
    <form method="get" className={st.filtres} role="search" aria-label={`Filtrer ${vue === "onboarding" ? "l'onboarding" : "l'offboarding"}`}>
      <input type="hidden" name="onglet" value="talent" />
      <input type="hidden" name="vue" value={vue} />
      <label>Service
        <select name="service" defaultValue={service ?? ""}>
          <option value="">Toute l&apos;entreprise</option>
          {[...DIRECTIONS].sort((a, b) => a.libelle.localeCompare(b.libelle, "fr")).map((d) => <option key={d.code} value={d.code}>{d.libelle}</option>)}
        </select>
      </label>
      <label>Période
        <select name="periode" defaultValue={String(periode)}>
          {PERIODES.map((p) => <option key={p} value={p}>{p === 12 ? "Année en cours" : `${p} derniers mois`}</option>)}
        </select>
      </label>
      <span className={st.filtresActions}>
        <button type="submit" className={classeBouton({ variante: "secondaire" })}>Appliquer</button>
        {(service || periode !== 12) && <Link href={reinit}>Réinitialiser</Link>}
      </span>
    </form>
  );
  const portee = <p className="legende">{nomService} · du {dateFr(du)} au {dateFr(ctx.dateRef)}. Chiffres agrégés : « n.d. » sous 5 dossiers, « moins de 5 » pour un petit nombre (protection des personnes).</p>;

  if (vue === "onboarding") {
    const r = await arriveesPa(ctx, { du, service });
    if (r.statut !== "ok") return <EtatVide titre="L'onboarding n'a pas pu être chargé.">Recharge la page dans un instant.</EtatVide>;
    const i = r.indicateurs;
    return (
      <div className={st.page}>
        {filtres}{portee}
        <ul className={st.tuiles} aria-label="Chiffres clés de l'onboarding">
          <Tuile titre="Nouveaux arrivants" definition="Personnes dont la date d'arrivée est dans la période et déjà passée (fiche d'onboarding créée à l'intégration). Moins de 5 : non détaillé." valeur={nb(i.nouveaux)} note={`${nb(i.aVenir)} arrivée(s) à venir`} />
          <Tuile titre="En cours d'intégration" definition="Personnes arrivées depuis moins de 90 jours : le parcours d'intégration (30-60-90 jours) n'est pas terminé." valeur={nb(i.enCours)} />
          <Tuile titre="Avancement des parcours" definition="Tâches d'onboarding cochées ÷ tâches applicables, sur les arrivées de la période (la tâche « fin de période d'essai » est sans objet hors CDI à essai daté). Non calculé sous 5 arrivées." valeur={pct(i.completionPct)} />
          <Tuile titre="Parcours complets" definition="Part des arrivées de la période dont toutes les tâches applicables sont cochées. Non calculé sous 5 arrivées." valeur={pct(i.parcoursCompletsPct)} />
          <Tuile titre="Durée d'intégration" definition="Jours entre la date d'arrivée et la dernière tâche cochée, pour les parcours complets de la période. Non calculé sous 5 parcours complets." valeur={unite(i.dureeIntegrationJours, "j")} />
          <Tuile titre="Questionnaire à 30 jours" definition="Part des personnes arrivées depuis au moins 30 jours qui ont répondu au questionnaire d'intégration. Non calculé sous 5 personnes." valeur={pct(i.questionnairePct)} />
          <Tuile titre="Point à 60 jours" definition="Part des personnes arrivées depuis au moins 60 jours dont le point de mi-parcours est marqué fait par le RH. Non calculé sous 5 personnes." valeur={pct(i.j60Pct)} />
          <Tuile titre="Bilan à 90 jours" definition="Part des personnes arrivées depuis au moins 90 jours dont le bilan est marqué fait par le RH. Non calculé sous 5 personnes." valeur={pct(i.j90Pct)} />
          <Tuile titre="Satisfaction d'intégration" definition="Moyenne des 5 réponses du questionnaire à 30 jours, sur une échelle de 1 à 4. Non calculée sous 5 réponses." valeur={unite(i.satisfaction, "/ 4")} />
        </ul>
        <div className={st.grille}>
          <Carte as="section" aria-labelledby="g-arr-service" className={st.carte}><h3 id="g-arr-service">Arrivées par service</h3>{repartition(i.parService, "Arrivées par service")}</Carte>
          <Carte as="section" aria-labelledby="g-arr-contrat" className={st.carte}><h3 id="g-arr-contrat">Arrivées par type de contrat</h3>{repartition(i.parContrat, "Arrivées par type de contrat")}</Carte>
        </div>
        <p className="legende">Suivi dossier par dossier : <Link href="/onboarding">Onboarding</Link>. Fichier Excel ou CSV : onglet <Link href="/people-analytics?onglet=rapports">Rapports</Link>.</p>
      </div>
    );
  }

  const r = await departsPa(ctx, { du, service });
  if (r.statut !== "ok") return <EtatVide titre="L'offboarding n'a pas pu être chargé.">Recharge la page dans un instant.</EtatVide>;
  const i = r.indicateurs;
  return (
    <div className={st.page}>
      {filtres}{portee}
      <ul className={st.tuiles} aria-label="Chiffres clés de l'offboarding">
        <Tuile titre="Départs" definition="Dossiers de départ dont la date de départ est dans la période et déjà passée, hors dossiers annulés. Moins de 5 : non détaillé." valeur={nb(i.departs)} note={`${nb(i.aVenir)} départ(s) à venir`} />
        <Tuile titre="Dossiers en cours" definition="Dossiers de départ ouverts et non terminés, quelle que soit la date de départ." valeur={nb(i.enCours)} />
        <Tuile titre="Ancienneté au départ" definition="Années entre la date d'embauche et la date de départ, en moyenne, pour les départs de la période. Non calculée sous 5 départs." valeur={unite(i.anciennetePartantsAns, "ans")} />
        <Tuile titre="Délai d'anticipation" definition="Jours entre l'ouverture du dossier de départ et la date de départ, en moyenne. Plus il est long, plus la passation est sereine. Non calculé sous 5 départs." valeur={unite(i.anticipationJours, "j")} />
        <Tuile titre="Dossiers complets" definition="Part des départs de la période dont toutes les tâches obligatoires du dossier sont faites (transmission, solde de congés, restitution, accès, certificat, attestation, solde de tout compte, fiche). Non calculée sous 5 départs." valeur={pct(i.dossiersCompletsPct)} />
        <Tuile titre="Documents de départ envoyés" definition="Part des départs de la période pour lesquels au moins un document de sortie (certificat de travail, attestation, solde de tout compte) a été envoyé depuis Jules. Non calculée sous 5 départs." valeur={pct(i.documentsEnvoyesPct)} />
      </ul>
      <div className={st.grille}>
        <Carte as="section" aria-labelledby="g-dep-motif" className={st.carte}><h3 id="g-dep-motif">Départs par motif</h3>{repartition(i.parMotif, "Départs par motif")}<p className="legende">Le motif est une donnée sensible : visible par la RH seulement.</p></Carte>
        <Carte as="section" aria-labelledby="g-dep-service" className={st.carte}><h3 id="g-dep-service">Départs par service</h3>{repartition(i.parService, "Départs par service")}</Carte>
      </div>
      <p className="legende">Turnover et évolution des effectifs : onglet <Link href="/people-analytics?onglet=gestion">Gestion</Link>. Suivi dossier par dossier : <Link href="/onboarding/departs">Offboarding</Link>.</p>
    </div>
  );
}
