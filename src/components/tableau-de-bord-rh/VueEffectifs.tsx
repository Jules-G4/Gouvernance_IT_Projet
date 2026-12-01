"use client";
/**
 * Tableau de bord « Où en est l'entreprise ? » de l'accueil RH, format compact (D-142, RG-TBRH-17 à 21). PRÉSENTATION SEULE :
 * les chiffres arrivent calculés par le serveur (seuil de 5 appliqué) ; rien n'est calculé ni filtré ici.
 * Mise en page inspirée du modèle d'Elsa PAYAN : bandeau de titre, chiffre clé, tuiles de graphiques, filtres en boutons à droite
 * (en dessous sous 1024 px). Un filtre = un lien (adresse avec des codes seulement) : le serveur recalcule.
 * D-144 : filtres en barre de menus déroulants au-dessus des tuiles (plus de colonne de boutons), pastilles des filtres actifs,
 * et filtrage d'un clic sur une barre ou une part de graphique.
 */
import Link from "next/link";
import BoutonExport from "@/components/ui/BoutonExport";
import { Anneau } from "./Anneau";
import { Barres } from "./Barres";
import FiltresEffectifs from "./FiltresEffectifs";
import {
  AGES, ANCIENNETES, basculerFiltre, CLES_FILTRE, CONTRATS, DIRECTIONS, STATUTS, TEMPS, versRechercheEffectifs,
  type CleFiltre, type TableauEffectifs,
} from "@/lib/tableau-de-bord-rh/effectifs";
import type { Decoupage } from "@/lib/tableau-de-bord-rh/calculs";
import st from "./effectifs.module.css";

const fr1 = (n: number) => n.toLocaleString("fr-FR", { maximumFractionDigits: 1 });

export interface IndicateurActivite { libelle: string; valeur: string; href: string }

const GROUPES: { cle: CleFiltre; titre: string; options: { code: string; libelle: string }[] }[] = [
  { cle: "directions", titre: "Direction", options: DIRECTIONS },
  { cle: "statuts", titre: "Statut", options: STATUTS.map((s) => ({ code: s, libelle: s })) },
  { cle: "contrats", titre: "Type de contrat", options: CONTRATS.map((c) => ({ code: c, libelle: c })) },
  { cle: "temps", titre: "Temps de travail", options: [...TEMPS] },
  { cle: "anciennetes", titre: "Ancienneté", options: [...ANCIENNETES] },
  { cle: "ages", titre: "Tranche d'âge", options: [...AGES] },
];

/** `lien` (D-144) : adresse qui filtre sur une valeur (clic sur une barre ou une part) ; null pour « Autres ». */
function Tuile({ titre, d, forme = "barres", lien }: { titre: string; d: Decoupage; forme?: "barres" | "anneau"; lien?: (libelle: string) => string | null }) {
  const href = (libelle: string, regroupe: boolean) => (regroupe || !lien ? undefined : lien(libelle) ?? undefined);
  return (
    <section className={st.tuile} aria-label={titre}>
      <h3 className={st.titreTuile}>{titre}</h3>
      {d.statut !== "ok" ? (
        <p className={st.vide}>{d.statut === "vide" ? "Personne ne correspond à ces filtres." : "Effectif trop réduit pour être affiché (moins de 5 personnes)."}</p>
      ) : forme === "anneau" ? (
        <Anneau resume={`${titre} : ${d.lignes.map((l) => `${l.libelle} ${l.nombre}`).join(", ")}.`} parts={d.lignes.map((l) => ({ libelle: l.libelle, nombre: l.nombre, valeur: `${l.nombre} (${fr1(l.pourcent)} %)`, hachure: l.regroupe, href: href(l.libelle, l.regroupe), titreLien: `Filtrer sur ${l.libelle}` }))} />
      ) : (
        <Barres resume={`${titre} : ${d.lignes.map((l) => `${l.libelle} ${l.nombre}`).join(", ")}.`} lignes={d.lignes.map((l) => ({ libelle: l.libelle, valeur: String(l.nombre), part: l.pourcent, hachure: l.regroupe, href: href(l.libelle, l.regroupe), titreLien: `Filtrer sur ${l.libelle}` }))} />
      )}
    </section>
  );
}

export default function VueEffectifs({ t, activite }: { t: TableauEffectifs; activite: IndicateurActivite[] }) {
  const actifs = CLES_FILTRE.reduce((n, k) => n + t.filtre[k].length, 0);
  const lien = (k: CleFiltre, v: string) => {
    const q = versRechercheEffectifs(basculerFiltre(t.filtre, k, v));
    return q ? `/?${q}#tdb-rh` : "/#tdb-rh";
  };
  /** Clic sur une valeur d'un graphique : bascule le filtre correspondant (même effet que la case du menu). */
  const parLibelle = (k: CleFiltre) => (libelle: string) => {
    const o = GROUPES.find((g) => g.cle === k)?.options.find((x) => x.libelle === libelle);
    return o ? lien(k, o.code) : null;
  };
  const filtresExport = Object.fromEntries(CLES_FILTRE.filter((k) => t.filtre[k].length).map((k) => [k, t.filtre[k].join(",")]));
  return (
    <section id="tdb-rh" className={st.tableau} aria-labelledby="tdb-rh-titre">
      <div className={st.bandeau}>
        <h2 id="tdb-rh-titre">Où en est l&apos;entreprise ?</h2>
        <BoutonExport
          e={{ tableau: "tdb-effectifs", titre: "Tableau de bord des effectifs", avertissements: ["Chiffres agrégés, filtres compris ; un groupe de moins de 5 personnes n'est jamais détaillé."], effectifs: filtresExport, phrase: "simple", messagePret: "nombre", libelleAccessible: "Exporter le tableau de bord des effectifs" }}
          colonnes={["tuile", "libelle", "valeur"]} filtres={{}} tri={null} nbLignes={t.effectif === null ? 0 : 1}
        />
      </div>
      <p className={st.grandChiffre}>
        {t.effectif === null ? (t.tropReduit ? "Effectif trop réduit" : "Aucun collaborateur") : <>{t.effectif} <span>collaborateur{t.effectif > 1 ? "s" : ""} actif{t.effectif > 1 ? "s" : ""}{actifs ? " (filtrés)" : ""}</span></>}
      </p>

      <FiltresEffectifs filtre={t.filtre} groupes={GROUPES} />

      <div className={st.corps}>
        <div className={st.principal}>
          <ul className={st.indicateurs} aria-label="Chiffres clés">
            <li><span className={st.valeur}>{t.entrees12Mois ?? "—"}</span><span className={st.libelle}>Entrées sur 12 mois</span></li>
            <li><span className={st.valeur}>{t.partCadres === null ? "—" : `${fr1(t.partCadres)} %`}</span><span className={st.libelle}>de cadres</span></li>
            {activite.map((a) => <li key={a.libelle}><Link href={a.href} className={st.lienIndicateur}><span className={st.valeur}>{a.valeur}</span><span className={st.libelle}>{a.libelle}</span></Link></li>)}
          </ul>
          {activite.length > 0 && <p className={st.note}>Les chiffres d&apos;activité (absences, recrutement, entretiens, onboarding) portent sur toute l&apos;entreprise ; les filtres s&apos;appliquent aux effectifs.</p>}
          <div className={st.tuiles}>
            <Tuile titre="Effectifs par direction" d={t.directions} lien={parLibelle("directions")} />
            <Tuile titre="Effectifs par statut" d={t.statuts} lien={parLibelle("statuts")} forme="anneau" />
            <Tuile titre="Pyramide des âges" d={t.ages} lien={parLibelle("ages")} />
            <Tuile titre="Pyramide des anciennetés" d={t.anciennetes} lien={parLibelle("anciennetes")} />
            <Tuile titre="Effectifs par type de contrat" d={t.contrats} lien={parLibelle("contrats")} />
            <Tuile titre="Effectifs par temps de travail" d={t.temps} lien={parLibelle("temps")} forme="anneau" />
          </div>
        </div>

      </div>
    </section>
  );
}
