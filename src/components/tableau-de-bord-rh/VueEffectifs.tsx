"use client";
/**
 * Tableau de bord « Où en est l'entreprise ? » de l'accueil RH, format compact (D-142, RG-TBRH-17 à 21). PRÉSENTATION SEULE :
 * les chiffres arrivent calculés par le serveur (seuil de 5 appliqué) ; rien n'est calculé ni filtré ici.
 * Mise en page inspirée du modèle d'Elsa PAYAN : bandeau de titre, chiffre clé, tuiles de graphiques, filtres en boutons à droite
 * (en dessous sous 1024 px). Un filtre = un lien (adresse avec des codes seulement) : le serveur recalcule.
 * D-144 : filtres en barre de menus déroulants au-dessus des tuiles (plus de colonne de boutons), pastilles des filtres actifs,
 * et filtrage d'un clic sur une barre ou une part de graphique.
 * D-155 : filtrage sans recharger la page (action serveur qui ne recalcule que ce tableau ; l'adresse est mise à jour sans navigation) ;
 * les tuiles qui n'apprennent plus rien avec les filtres choisis sont masquées (tuileUtile) ; fenêtre d'export lisible.
 */
import { useState, useTransition } from "react";
import Link from "next/link";
import { actionTableauEffectifs } from "@/app/(app)/accueil/actions-effectifs";
import BoutonExport from "@/components/ui/BoutonExport";
import { Anneau } from "./Anneau";
import { Barres } from "./Barres";
import FiltresEffectifs from "./FiltresEffectifs";
import {
  AGES, ANCIENNETES, basculerFiltre, CLES_FILTRE, CONTRATS, DIRECTIONS, lignesExportEffectifs, lireFiltreEffectifs, resumeTuile, STATUTS, TEMPS, tuileUtile, versRechercheEffectifs,
  type CleFiltre, type FiltreEffectifs, type TableauEffectifs,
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

/** `titre` (D-273) : dans People analytics, le bloc prend le nom de son onglet (« Effectifs »). */
export default function VueEffectifs({ t: initial, activite, titre = "Où en est l'entreprise ?" }: { t: TableauEffectifs; activite: IndicateurActivite[]; titre?: string }) {
  const [t, setT] = useState(initial);
  const [filtreAffiche, setFiltreAffiche] = useState(initial.filtre);
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();
  /** D-155 : un clic = une action serveur pour ce seul tableau ; la case change tout de suite, les chiffres suivent. */
  const appliquer = (f: FiltreEffectifs) => {
    setFiltreAffiche(f);
    setErreur(null);
    const q = versRechercheEffectifs(f);
    try { window.history.replaceState(window.history.state, "", `${window.location.pathname}${q ? `?${q}` : ""}#tdb-rh`); } catch { /* adresse non mise à jour : sans effet sur les chiffres */ }
    demarrer(async () => {
      const r = await actionTableauEffectifs(Object.fromEntries(CLES_FILTRE.map((k) => [k, f[k].join(",")])));
      if (r.statut === "ok") setT(r.tableau);
      else setErreur(r.statut === "limite" ? "Trop de lectures en peu de temps : réessaie dans une minute." : "Le tableau n'a pas pu être mis à jour. Réessaie.");
    });
  };
  /** Clic sur une barre ou une part : le lien porte l'adresse filtrée ; on l'applique sans recharger la page. */
  const intercepter = (e: React.MouseEvent) => {
    const a = (e.target as HTMLElement).closest("a");
    const href = a?.getAttribute("href");
    if (!href || !href.startsWith("/?") && !href.startsWith("/#tdb-rh")) return;
    e.preventDefault();
    const q = new URLSearchParams(href.split("#")[0].slice(2));
    appliquer(lireFiltreEffectifs(Object.fromEntries(q.entries())));
  };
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
  // D-155 : seules les tuiles qui apprennent quelque chose avec ces filtres
  const toutes = ([
    { cle: "directions", titre: "Effectifs par direction", d: t.directions },
    { cle: "statuts", titre: "Effectifs par statut", d: t.statuts, forme: "anneau" },
    { cle: "ages", titre: "Pyramide des âges", d: t.ages },
    { cle: "anciennetes", titre: "Pyramide des anciennetés", d: t.anciennetes },
    { cle: "contrats", titre: "Effectifs par type de contrat", d: t.contrats },
    { cle: "temps", titre: "Effectifs par temps de travail", d: t.temps, forme: "anneau" },
  ] as { cle: CleFiltre; titre: string; d: typeof t.directions; forme?: "barres" | "anneau" }[]);
  const tuiles = toutes.filter((x) => tuileUtile(x.d));
  // D-156 : les autres répartitions restent dites, en petit, sous les tuiles
  const resumes = toutes.flatMap((x) => { const r = resumeTuile(x.d); return r ? [{ cle: x.cle, titre: x.titre, r }] : []; });
  const filtresExport = Object.fromEntries(CLES_FILTRE.filter((k) => t.filtre[k].length).map((k) => [k, t.filtre[k].join(",")]));
  return (
    <section id="tdb-rh" className={st.tableau} aria-labelledby="tdb-rh-titre">
      <div className={st.bandeau}>
        <h2 id="tdb-rh-titre">{titre}</h2>
        <span className={st.bandeauActions}><BoutonExport
          e={{ tableau: "tdb-effectifs", titre: "Tableau de bord des effectifs", avertissements: ["Chiffres agrégés, filtres compris ; un groupe de moins de 5 personnes n'est jamais détaillé."], effectifs: filtresExport, phrase: "simple", messagePret: "nombre", libelleAccessible: "Exporter le tableau de bord des effectifs" }}
          colonnes={["tuile", "libelle", "valeur"]} filtres={{}} tri={null} nbLignes={t.effectif === null ? 0 : lignesExportEffectifs(t).length}
        /></span>
      </div>
      <p className={st.grandChiffre}>
        {t.effectif === null ? (t.tropReduit ? "Effectif trop réduit" : "Aucun collaborateur") : <>{t.effectif} <span>collaborateur{t.effectif > 1 ? "s" : ""} actif{t.effectif > 1 ? "s" : ""}{actifs ? " (filtrés)" : ""}</span></>}
      </p>

      <FiltresEffectifs filtre={filtreAffiche} groupes={GROUPES} onChange={appliquer} enCours={enCours} />
      {erreur && <p role="alert" className={st.note}>{erreur}</p>}

      <div className={st.corps}>
        <div className={st.principal}>
          <ul className={st.indicateurs} aria-label="Chiffres clés">
            <li><span className={st.valeur}>{t.entrees12Mois ?? "—"}</span><span className={st.libelle}>Entrées sur 12 mois</span></li>
            <li><span className={st.valeur}>{t.partCadres === null ? "—" : `${fr1(t.partCadres)} %`}</span><span className={st.libelle}>de cadres</span></li>
            {activite.map((a) => <li key={a.libelle}><Link href={a.href} className={st.lienIndicateur}><span className={st.valeur}>{a.valeur}</span><span className={st.libelle}>{a.libelle}</span></Link></li>)}
          </ul>
          {tuiles.length > 0 ? (
            <div className={st.tuiles} onClick={intercepter} aria-busy={enCours} data-maj={enCours ? "oui" : undefined}>
              {tuiles.map((x) => <Tuile key={x.cle} titre={x.titre} d={x.d} lien={parLibelle(x.cle)} forme={x.forme} />)}
            </div>
          ) : t.effectif === null ? (
            <p className={st.vide}>Effectif trop réduit pour détailler une répartition (moins de 5 personnes).</p>
          ) : null}
          {resumes.length > 0 && (
            <ul className={st.resumes} aria-label="Autres répartitions">
              {resumes.map((x) => <li key={x.cle}><span className={st.resumeTitre}>{x.titre}</span> : {x.r}</li>)}
            </ul>
          )}
        </div>

      </div>
    </section>
  );
}
