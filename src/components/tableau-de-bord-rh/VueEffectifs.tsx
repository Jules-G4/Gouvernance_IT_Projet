"use client";
/**
 * Tableau de bord « Où en est l'entreprise ? » de l'accueil RH, format compact (D-142, RG-TBRH-17 à 21). PRÉSENTATION SEULE :
 * les chiffres arrivent calculés par le serveur (seuil de 5 appliqué) ; rien n'est calculé ni filtré ici.
 * Mise en page inspirée du modèle d'Elsa PAYAN : bandeau de titre, chiffre clé, tuiles de graphiques, filtres en boutons à droite
 * (en dessous sous 1024 px). Un filtre = un lien (adresse avec des codes seulement) : le serveur recalcule.
 */
import Link from "next/link";
import BoutonExport from "@/components/ui/BoutonExport";
import { Anneau } from "./Anneau";
import { Barres } from "./Barres";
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

function Tuile({ titre, d, forme = "barres" }: { titre: string; d: Decoupage; forme?: "barres" | "anneau" }) {
  return (
    <section className={st.tuile} aria-label={titre}>
      <h3 className={st.titreTuile}>{titre}</h3>
      {d.statut !== "ok" ? (
        <p className={st.vide}>{d.statut === "vide" ? "Personne ne correspond à ces filtres." : "Effectif trop réduit pour être affiché (moins de 5 personnes)."}</p>
      ) : forme === "anneau" ? (
        <Anneau resume={`${titre} : ${d.lignes.map((l) => `${l.libelle} ${l.nombre}`).join(", ")}.`} parts={d.lignes.map((l) => ({ libelle: l.libelle, nombre: l.nombre, valeur: `${l.nombre} (${fr1(l.pourcent)} %)`, hachure: l.regroupe }))} />
      ) : (
        <Barres resume={`${titre} : ${d.lignes.map((l) => `${l.libelle} ${l.nombre}`).join(", ")}.`} lignes={d.lignes.map((l) => ({ libelle: l.libelle, valeur: String(l.nombre), part: l.pourcent, hachure: l.regroupe }))} />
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

      <div className={st.corps}>
        <div className={st.principal}>
          <ul className={st.indicateurs} aria-label="Chiffres clés">
            <li><span className={st.valeur}>{t.entrees12Mois ?? "—"}</span><span className={st.libelle}>Entrées sur 12 mois</span></li>
            <li><span className={st.valeur}>{t.partCadres === null ? "—" : `${fr1(t.partCadres)} %`}</span><span className={st.libelle}>de cadres</span></li>
            {activite.map((a) => <li key={a.libelle}><Link href={a.href} className={st.lienIndicateur}><span className={st.valeur}>{a.valeur}</span><span className={st.libelle}>{a.libelle}</span></Link></li>)}
          </ul>
          {activite.length > 0 && <p className={st.note}>Les chiffres d&apos;activité (absences, recrutement, entretiens, onboarding) portent sur toute l&apos;entreprise ; les filtres s&apos;appliquent aux effectifs.</p>}
          <div className={st.tuiles}>
            <Tuile titre="Effectifs par direction" d={t.directions} />
            <Tuile titre="Effectifs par statut" d={t.statuts} forme="anneau" />
            <Tuile titre="Pyramide des âges" d={t.ages} />
            <Tuile titre="Pyramide des anciennetés" d={t.anciennetes} />
            <Tuile titre="Effectifs par type de contrat" d={t.contrats} />
            <Tuile titre="Effectifs par temps de travail" d={t.temps} forme="anneau" />
          </div>
        </div>

        <aside className={st.filtres} aria-label="Filtres du tableau de bord">
          <div className={st.enteteFiltres}>
            <h3>Filtres</h3>
            {actifs > 0 && <Link href="/#tdb-rh" className={st.effacer}>Tout effacer ({actifs})</Link>}
          </div>
          {GROUPES.map((g) => (
            <fieldset key={g.cle} className={st.groupe}>
              <legend>{g.titre}</legend>
              <ul className={st.puces}>
                {g.options.map((o) => {
                  const choisi = t.filtre[g.cle].includes(o.code);
                  return (
                    <li key={o.code}>
                      <Link href={lien(g.cle, o.code)} scroll={false} className={st.puce} data-choisi={choisi ? "oui" : undefined} aria-current={choisi ? "true" : undefined}>
                        {o.libelle}{choisi && <span className="sr-only"> (filtre actif, cliquer pour le retirer)</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </fieldset>
          ))}
        </aside>
      </div>
    </section>
  );
}
