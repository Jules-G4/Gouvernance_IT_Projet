/**
 * D-368 : onglet « Tableau de bord » de People analytics (retour d'Elsa : un vrai dashboard). COMPOSANT SERVEUR, RH_ADMIN en vue RH seulement (relu).
 * Présentation seule : tuiles de chiffres clés avec variation, courbes SVG, barres, entonnoir ; filtres Service et Période dans l'adresse.
 * Tous les calculs viennent des services existants (evolutionEffectifs, tableauEffectifs, statistiques) : seuil de 5 inchangé, aucune règle nouvelle.
 */
import Link from "next/link";
import { Carte, EtatVide, Tableau } from "@/components/ui/base";
import { classeBouton } from "@/components/ui/bouton-classes";
import Info from "@/components/ui/Info";
import { Barres } from "./Barres";
import { Entonnoir } from "@/components/recrutement/GraphiquesStatistiques";
import { BoutonCopier, BoutonExportRapport } from "./ActionsLecture";
import { lectureJules, pointsATraiter, texteCodir } from "@/lib/tableau-de-bord-rh/synthese-lecture";
import ObjectifIndicateur from "./ObjectifIndicateur";
import { lireObjectifs } from "@/lib/tableau-de-bord-rh/objectifs";
import { libelleObjectif, statutObjectif, type CodeObjectif } from "@/lib/tableau-de-bord-rh/objectifs-regles";
import { listeOnboardings } from "@/lib/recrutement/onboarding";
import { alertesPeopleAnalytics } from "@/lib/recrutement/alertes-pa-regles";
import { BarresEntreesSorties, CourbeEffectifs } from "./GraphiquesSynthese";
import { contexteEffectifs } from "@/lib/tableau-de-bord-rh/adaptateurs";
import { DIRECTIONS, tableauEffectifs } from "@/lib/tableau-de-bord-rh/effectifs";
import { evolutionEffectifs } from "@/lib/tableau-de-bord-rh/evolution-effectifs";
import { debutFenetre, lireFiltreSynthese, PERIODES, variationPct, toutMasque } from "@/lib/tableau-de-bord-rh/synthese-pa";
import { periodeParDefaut } from "@/lib/recrutement/statistiques-regles";
import { statistiques } from "@/lib/recrutement/statistiques";
import type { CtxRec } from "@/lib/recrutement/contexte";
import type { Decoupage } from "@/lib/tableau-de-bord-rh/calculs";
import st from "./synthese.module.css";

const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const libMois = (m: string) => `${MOIS[Number(m.slice(5)) - 1]} ${m.slice(2, 4)}`;
const fr1 = (n: number) => n.toLocaleString("fr-FR", { maximumFractionDigits: 1 });
const exact = (c: { exact: number } | { petit: true }) => ("exact" in c ? c.exact : 0);

function Variation({ v, suffixe }: { v: number | null; suffixe: string }) {
  if (v === null) return null; // D-408 : une comparaison n'est affichée que si elle existe
  const sens = v > 0 ? "en hausse" : v < 0 ? "en baisse" : "stable";
  return <p className={st.variation}><strong>{v > 0 ? "▲ +" : v < 0 ? "▼ " : "= "}{v === 0 ? "0" : fr1(v)} %</strong> <span className="sr-only">{sens}</span> {suffixe}</p>;
}

/** D-670 (maquette v2) : mini-histogramme de tendance dans une tuile ; décoratif, la valeur reste écrite au-dessus. */
function Tendance({ valeurs }: { valeurs: number[] }) {
  if (valeurs.length < 2) return null;
  const max = Math.max(1, ...valeurs);
  return <span className={st.spark} aria-hidden="true">{valeurs.map((v, i) => <span key={i} className={i === valeurs.length - 1 ? st.sparkDernier : undefined} style={{ height: `${Math.max(8, (v / max) * 100)}%` }} />)}</span>;
}

function barresDecoupage(d: Decoupage, nom: string) {
  if (d.statut !== "ok") return <p className={st.vide}>{d.statut === "vide" ? "Personne ne correspond à ce filtre." : "Effectif trop réduit pour être détaillé (moins de 5 personnes)."}</p>;
  return <Barres resume={`${nom} : ${d.lignes.map((l) => `${l.libelle} ${l.nombre}`).join(", ")}.`} lignes={d.lignes.map((l) => ({ libelle: l.libelle, valeur: `${l.nombre} (${fr1(l.pourcent)} %)`, part: l.pourcent, hachure: l.regroupe }))} />;
}

export default async function SyntheseDashboard({ ctx, q }: { ctx: CtxRec; q: Record<string, unknown> }) {
  if (!ctx.estRh) return null;
  const c = await contexteEffectifs();
  if (c.etat !== "actif" || c.ctx.moi.profil !== "RH_ADMIN" || c.ctx.vue !== "rh") return null;
  const f = lireFiltreSynthese(q);
  const jour = c.ctx.dateRef;
  const annee = periodeParDefaut(jour);
  const du = f.periode === 12 ? annee.du : debutFenetre(jour, f.periode); // D-373 : « 12 mois » = année civile, comme l'onglet Recrutement (mêmes chiffres)
  const au = f.periode === 12 ? annee.au : jour;
  // D-389 : la lecture des effectifs et les statistiques de recrutement partent ensemble (elles étaient enchaînées)
  const statsEnCours = statistiques(ctx, { services: f.service ?? undefined, du, au }).then((r) => (r.statut === "ok" ? r.stats : null), () => null);
  let toutes;
  try { toutes = await c.ctx.depot.personnesEffectif(); } catch { await statsEnCours; return <EtatVide titre="Le tableau de bord n'a pas pu être chargé.">Recharge la page dans un instant.</EtatVide>; }
  const perimetre = f.service ? toutes.filter((p) => p.codeService === f.service) : toutes;
  const evo = evolutionEffectifs(perimetre, jour);
  const tab = tableauEffectifs(perimetre, {}, jour);
  const tabToutes = tableauEffectifs(toutes, {}, jour);
  const stats = await statsEnCours;
  const nomService = f.service ? DIRECTIONS.find((d) => d.code === f.service)?.libelle ?? f.service : "Toute l'entreprise";
  const fenetre = evo.statut === "ok" ? evo.mois.slice(-f.periode) : [];
  const premier = fenetre[0];
  const dernier = fenetre[fenetre.length - 1];
  const cles = stats?.cles;
  const prec = stats?.precedent?.variations;
  const lienRec = (suite = "") => `/people-analytics?onglet=talent${suite}`;
  const suiteFiltre = (f.service ? `&service=${f.service}` : "") + (f.periode !== 12 ? `&periode=${f.periode}` : "");
  // D-671 : « À traiter cette semaine » et « Lecture de Jules » : mêmes statistiques que les onglets (une seule source de vérité)
  // point onboarding : arrivées des 7 jours avec tâches en retard (même fonction que la page Onboarding ; absent si la lecture échoue)
  const onb = await listeOnboardings(ctx).catch(() => null);
  const lim = new Date(Date.parse(`${jour}T00:00:00Z`) + 7 * 86400000).toISOString().slice(0, 10);
  const arrivees = onb && onb.statut === "ok" ? onb.lignes.filter((l) => l.statut !== "collaborateur_cree" && l.arrivee >= jour && l.arrivee <= lim && l.enRetard > 0) : [];
  const enRetardOnb = arrivees.length ? { nombre: arrivees.length, taches: arrivees.reduce((n, l) => n + l.enRetard, 0), nom: arrivees.length === 1 ? `${arrivees[0].prenom} ${arrivees[0].nom}` : null, id: arrivees.length === 1 ? arrivees[0].id : null } : null;
  // D-672 : objectifs saisis par la RH (aucun par défaut) ; le statut se recalcule à chaque chargement
  const objectifs = await lireObjectifs();
  const objectif = (code: CodeObjectif, mesure: number | null) => {
    const o = objectifs.find((x) => x.code === code);
    return <ObjectifIndicateur code={code} libelle={o ? libelleObjectif(o) : null} statut={o ? statutObjectif(o, mesure, f.periode === 12) : null} valeur={o ? String(o.valeur).replace(".", ",") : ""} />;
  };
  const aTraiter = stats ? pointsATraiter(stats, enRetardOnb) : [];
  const phrases = stats ? lectureJules(stats, evo.statut === "ok" && premier && dernier ? { debut: premier.effectif, fin: dernier.effectif, depuis: libMois(premier.mois) } : null) : [];
  const calculeLe = new Date().toLocaleString("fr-FR", { timeZone: "Europe/Paris", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).replace(",", " à");
  const contexte = `${nomService}, du ${du.slice(8)}/${du.slice(5, 7)}/${du.slice(0, 4)} au ${au.slice(8)}/${au.slice(5, 7)}/${au.slice(0, 4)}`;
  const lignesRapport: string[][] = [
    ["Rapport People analytics (Général)"], ["Périmètre", contexte], ["Comparaison", "période précédente de même durée"], ["Calculé le", calculeLe], [],
    ["Indicateur", "Valeur", "Variation vs période précédente", "Définition"],
    ["Effectif actif", evo.statut === "ok" && dernier ? String(dernier.effectif) : "—", "—", "Collaborateurs sous contrat en fin de mois, hors personnes parties. Non détaillé sous 5 personnes."],
    ["Turnover 12 mois", evo.statut === "ok" && evo.turnoverPct !== null ? `${fr1(evo.turnoverPct)} %` : "—", "—", "Départs des 12 derniers mois divisés par l'effectif moyen. Non calculé sous 5 départs."],
    ["Recrutements", cles ? String(cles.recrutements) : "—", prec?.recrutements != null ? `${fr1(prec.recrutements)} %` : "—", "Personnes passées en « Intégré » sur la période."],
    ["Candidatures reçues", cles ? String(cles.candidatures) : "—", prec?.candidatures != null ? `${fr1(prec.candidatures)} %` : "—", "Candidatures reçues sur la période, y compris refusées."],
    ["Délai de recrutement (jours)", cles?.delaiMoyen != null ? fr1(cles.delaiMoyen) : "—", prec?.delaiMoyen != null ? `${fr1(prec.delaiMoyen)} %` : "—", "Jours entre la publication de l'offre et le passage en « Intégré »."],
    ["Taux de conversion", cles?.tauxGlobal != null ? `${fr1(cles.tauxGlobal)} %` : "—", prec?.tauxGlobal != null ? `${fr1(prec.tauxGlobal)} %` : "—", "Part des candidatures reçues qui arrivent à « Intégré »."],
    [], ["Lecture de Jules (à vérifier)", ...phrases.map((x) => x.texte)],
  ];
  return (
    <div className={st.page}>
      <form method="get" className={st.filtres} role="search" aria-label="Filtrer le tableau de bord">
        <input type="hidden" name="onglet" value="general" />
        <label>Service
          <select name="service" defaultValue={f.service ?? ""}>
            <option value="">Toute l&apos;entreprise</option>
            {[...DIRECTIONS].sort((a, b) => a.libelle.localeCompare(b.libelle, "fr")).map((d) => <option key={d.code} value={d.code}>{d.libelle}</option>)}
          </select>
        </label>
        <label>Période
          <select name="periode" defaultValue={String(f.periode)}>
            {PERIODES.map((p) => <option key={p} value={p}>{p === 12 ? "Année en cours" : `${p} derniers mois`}</option>)}
          </select>
        </label>
        <span className={st.filtresActions}>
          <button type="submit" className={classeBouton({ variante: "secondaire" })}>Appliquer</button>
          {(f.service || f.periode !== 12) && <Link href="/people-analytics?onglet=general">Réinitialiser</Link>}
          <BoutonExportRapport lignes={lignesRapport} nomFichier={`rapport-people-analytics-${au}.csv`} />
        </span>
      </form>
      {stats?.precedent && <p className="legende"><span className={st.chipComparaison}>Comparé à la période précédente · du {stats.precedent.du.slice(8)}/{stats.precedent.du.slice(5, 7)}/{stats.precedent.du.slice(0, 4)} au {stats.precedent.au.slice(8)}/{stats.precedent.au.slice(5, 7)}/{stats.precedent.au.slice(0, 4)}</span> : écarts et tendances ci-dessous ; « — » quand l&apos;historique ne suffit pas.</p>}
      <p className="legende">{nomService} · du {du.slice(8)}/{du.slice(5, 7)}/{du.slice(0, 4)} au {au.slice(8)}/{au.slice(5, 7)}/{au.slice(0, 4)}. Chiffres agrégés : un groupe de moins de 5 personnes n&apos;est jamais détaillé.</p>

      {aTraiter.length > 0 && (
        <section className={st.aTraiter} aria-labelledby="g-traiter">
          <div className={st.aTraiterTete}><h3 id="g-traiter">À traiter cette semaine</h3><span className="legende">Calculé le {calculeLe} · {aTraiter.length} point{aTraiter.length > 1 ? "s" : ""}</span></div>
          <ul className={st.aTraiterListe}>
            {aTraiter.map((x) => (
              <li key={x.id}>
                <span className={st.pastilleChiffre}>{x.pastille}</span>
                <div><strong>{x.titre}</strong><p className="legende">{x.detail}</p></div>
                <Link className={classeBouton({ variante: x.lien === "file" ? "principal" : "secondaire", compact: true })} href={x.lien === "file" ? "/recrutement/pipeline" : x.lien === "onboarding" ? (enRetardOnb?.id ? `/onboarding/${enRetardOnb.id}` : "/onboarding") : `${lienRec(suiteFiltre)}#t-sources`}>{x.action}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <ul className={st.tuiles} aria-label="Chiffres clés">
        <li className={st.tuile}>
          <h3 className={st.tuileTitre}>Effectif actif<Info nom="Effectif actif">Collaborateurs sous contrat en fin de mois, hors personnes parties. Un effectif de moins de 5 personnes n&apos;est pas détaillé.</Info></h3>
          <p className={st.tuileValeur}>{evo.statut === "ok" && dernier ? dernier.effectif : "—"}</p>
          {evo.statut === "ok" && premier && dernier ? <Variation v={variationPct(dernier.effectif, premier.effectif)} suffixe={`depuis ${libMois(premier.mois)}`} /> : <p className={st.variation}>Effectif trop réduit (moins de 5)</p>}
          {evo.statut === "ok" && <Tendance valeurs={fenetre.map((m) => m.effectif)} />}
          <Link className={st.tuileLien} href={`/people-analytics?onglet=gestion${suiteFiltre}`}>Voir le détail</Link>
        </li>
        <li className={st.tuile}>
          <h3 className={st.tuileTitre}>Turnover sur 12 mois<Info nom="Turnover">Départs des 12 derniers mois divisés par l&apos;effectif moyen. Non calculé en dessous de 5 départs.</Info></h3>
          <p className={st.tuileValeur}>{evo.statut === "ok" && evo.turnoverPct !== null ? <>{fr1(evo.turnoverPct)} <small>%</small></> : "—"}</p>
          <p className={st.variation}>{evo.statut === "ok" && evo.turnoverPct === null ? "Moins de 5 départs : non calculé" : "Départs ÷ effectif moyen"}</p>
          <Link className={st.tuileLien} href={`/people-analytics?onglet=gestion${suiteFiltre}`}>Voir le détail</Link>
        </li>
        <li className={st.tuile}>
          <h3 className={st.tuileTitre}>Recrutements<Info nom="Recrutements">Personnes passées en « Intégré » sur la période, comptées à la date de la décision.</Info></h3>
          <p className={st.tuileValeur}>{cles ? cles.recrutements : "—"}</p>
          <Variation v={prec?.recrutements ?? null} suffixe="vs période précédente" />
          {stats && stats.mois.valeurs.length >= 2 && stats.mois.total >= 5 ? <Tendance valeurs={stats.mois.valeurs.map((m) => m.valeur)} /> : null}
          {objectif("recrutements", cles ? cles.recrutements : null)}
          <Link className={st.tuileLien} href={lienRec(suiteFiltre)}>Voir le détail</Link>
        </li>
        <li className={st.tuile}>
          <h3 className={st.tuileTitre}>Candidatures reçues<Info nom="Candidatures reçues">Candidatures reçues sur la période, y compris refusées. Le parcours étape par étape est dans l&apos;onglet Recrutement.</Info></h3>
          <p className={st.tuileValeur}>{cles ? cles.candidatures : "—"}</p>
          <Variation v={prec?.candidatures ?? null} suffixe="vs période précédente" />
          {objectif("candidatures", cles ? cles.candidatures : null)}
          <Link className={st.tuileLien} href={lienRec(suiteFiltre)}>Voir le détail</Link>
        </li>
        <li className={st.tuile}>
          <h3 className={st.tuileTitre}>Délai de recrutement<Info nom="Délai de recrutement">Jours entre la publication de l&apos;offre et le passage en « Intégré ». Offres pourvues seulement.</Info></h3>
          <p className={st.tuileValeur}>{cles?.delaiMoyen != null ? <>{fr1(cles.delaiMoyen)} <small>j</small></> : "—"}</p>
          <Variation v={prec?.delaiMoyen ?? null} suffixe="vs période précédente" />
          {objectif("delai", cles?.delaiMoyen ?? null)}
          <Link className={st.tuileLien} href={lienRec(suiteFiltre)}>Voir le détail</Link>
        </li>
        <li className={st.tuile}>
          <h3 className={st.tuileTitre}>Taux de conversion<Info nom="Taux de conversion">Part des candidatures reçues qui arrivent à « Intégré ».</Info></h3>
          <p className={st.tuileValeur}>{cles?.tauxGlobal != null ? <>{fr1(cles.tauxGlobal)} <small>%</small></> : "—"}</p>
          <Variation v={prec?.tauxGlobal ?? null} suffixe="vs période précédente" />
          {objectif("conversion", cles?.tauxGlobal ?? null)}
          <Link className={st.tuileLien} href={lienRec(suiteFiltre)}>Voir le détail</Link>
        </li>
      </ul>

      {stats && (
        <div className={st.grille}>
          <Carte as="section" aria-labelledby="g-entonnoir" className={st.carte}>
            <h3 id="g-entonnoir">Entonnoir de recrutement</h3>
            {stats.taux.length === 0 ? <p className={st.vide}>Aucune candidature sur la période.</p> : <Entonnoir taux={stats.taux} />}
            {stats.goulots.principal && (
              <p className={st.alerteLigne}>La plus grosse attente est à l&apos;étape <strong>« {stats.goulots.principal.etape} »</strong> : {fr1(stats.goulots.principal.dureeMoyenne ?? 0)} j en moyenne.</p>
            )}
            <h4 className={st.sousTitre}>Délai moyen par étape</h4>
            <Barres resume={`Délai moyen par étape : ${stats.goulots.lignes.map((l) => `${l.etape} ${l.dureeMoyenne ?? "non calculé"}`).join(", ")}.`}
              lignes={stats.goulots.lignes.map((l) => ({ libelle: l.etape, valeur: l.dureeMoyenne === null ? "—" : `${fr1(l.dureeMoyenne)} j`, part: Math.min(100, ((l.dureeMoyenne ?? 0) / Math.max(1, ...stats.goulots.lignes.map((x) => x.dureeMoyenne ?? 0))) * 100) }))} />
          </Carte>
          <Carte as="section" aria-labelledby="g-bloque" className={st.carte}>
            <h3 id="g-bloque">Ce qui bloque aujourd&apos;hui</h3>
            {(() => { const al = alertesPeopleAnalytics(stats); return al.length === 0 ? <p className={st.vide}>Rien ne dépasse les seuils d&apos;alerte sur la période.</p> : (
              <ul className={st.bloque}>{al.map((a) => <li key={a.id}><div><strong>{a.titre}</strong><p className="legende">{a.explication}</p></div><Link className={classeBouton({ variante: "secondaire", compact: true })} href={lienRec(suiteFiltre)}>Voir</Link></li>)}</ul>
            ); })()}
            <h4 className={st.sousTitre}>Sources</h4>
            <Tableau legende="Candidatures par source" compact
              colonnes={[{ cle: "source", titre: "Source" }, { cle: "nb", titre: "Candidatures", nombre: true }, { cle: "pc", titre: "Part", nombre: true }]}
              lignes={stats.sources.lignes.filter((l) => l.nombre > 0).map((l) => ({ cle: l.source, cellules: { source: l.source, nb: l.nombre, pc: l.pourcent === null ? "—" : `${fr1(l.pourcent)} %` } }))} />
          </Carte>
        </div>
      )}

      {phrases.length > 0 && (
        <Carte as="section" aria-labelledby="g-lecture" className={st.carte}>
          <h3 id="g-lecture">Lecture de Jules <span className={st.badgeVerifier}>à vérifier</span></h3>
          <ol className={st.lecture}>{phrases.map((x) => <li key={x.id}>{x.texte}</li>)}</ol>
          <p className="legende">Chaque phrase renvoie à un chiffre de cette page. Jules signale, il ne conclut pas à ta place : tu décides.</p>
          <div className={st.lectureActions}>
            {phrases.some((x) => x.lien === "entonnoir") && <a className={classeBouton({ variante: "secondaire", compact: true })} href="#g-entonnoir">Ouvrir l&apos;entonnoir</a>}
            {phrases.some((x) => x.lien === "sources") && <Link className={classeBouton({ variante: "secondaire", compact: true })} href={`${lienRec(suiteFiltre)}#t-sources`}>Voir les sources</Link>}
            <BoutonCopier texte={texteCodir(phrases, contexte, calculeLe)} />
          </div>
        </Carte>
      )}

      <div className={st.grille}>
        <Carte as="section" aria-labelledby="g-effectif" className={`${st.carte} ${st.large}`}>
          <h3 id="g-effectif">Évolution de l&apos;effectif</h3>
          {evo.statut !== "ok" || fenetre.length === 0 ? <p className={st.vide}>Effectif trop réduit pour détailler une évolution (moins de 5 personnes).</p> : (
            <>
              <CourbeEffectifs points={fenetre.map((m) => ({ libelle: libMois(m.mois), valeur: m.effectif }))} resume={`Effectif de fin de mois, de ${libMois(fenetre[0].mois)} (${fenetre[0].effectif}) à ${libMois(dernier.mois)} (${dernier.effectif}).`} />
              <details className={st.detail}>
                <summary>Voir le détail par mois</summary>
                <Tableau legende="Effectif de fin de mois, entrées et sorties" compact
                  colonnes={[{ cle: "mois", titre: "Mois" }, { cle: "effectif", titre: "Effectif", nombre: true }, { cle: "entrees", titre: "Entrées", nombre: true }, { cle: "sorties", titre: "Sorties", nombre: true }]}
                  lignes={fenetre.map((m) => ({ cle: m.mois, cellules: { mois: libMois(m.mois), effectif: m.effectif, entrees: "exact" in m.entrees ? m.entrees.exact : "moins de 5", sorties: "exact" in m.sorties ? m.sorties.exact : "moins de 5" } }))} />
              </details>
            </>
          )}
        </Carte>

        <Carte as="section" aria-labelledby="g-flux" className={st.carte}>
          <h3 id="g-flux">Entrées et sorties par mois</h3>
          {evo.statut !== "ok" || fenetre.length === 0 ? <p className={st.vide}>Non disponible (effectif trop réduit).</p> : toutMasque(fenetre) ? <p className={st.vide}>Aucun mois n&apos;atteint 5 entrées ou 5 sorties : le détail n&apos;est pas affiché, pour ne pas identifier de personnes. Le total de l&apos;année figure dans le turnover.</p> : (
            <>
              <ul className={st.legendeGraph} aria-label="Légende"><li><span className={`${st.pastille} ${st.pEntrees}`} aria-hidden="true" />Entrées</li><li><span className={`${st.pastille} ${st.pSorties}`} aria-hidden="true" />Sorties</li></ul>
              <BarresEntreesSorties
                points={fenetre.map((m) => ({ libelle: libMois(m.mois), entrees: exact(m.entrees), sorties: exact(m.sorties), entreesPetit: "petit" in m.entrees, sortiesPetit: "petit" in m.sorties }))}
                resume={`Entrées et sorties par mois sur ${fenetre.length} mois ; détail chiffré dans le tableau de l'évolution de l'effectif. Un nombre de 1 à 4 s'affiche « moins de 5 ».`} />
              <p className="legende">Barre claire : moins de 5 personnes (valeur non détaillée).</p>
            </>
          )}
        </Carte>

        {!f.service && (
          <Carte as="section" aria-labelledby="g-service" className={st.carte}>
            <h3 id="g-service">Effectifs par service</h3>
            {barresDecoupage(tabToutes.directions, "Effectifs par service")}
            <p className="legende">Seuil de 5 personnes. L'absentéisme par service (People Insights) en exige 10.</p>
          </Carte>
        )}
        {f.service && (
          <Carte as="section" aria-labelledby="g-contrat" className={st.carte}>
            <h3 id="g-contrat">Effectifs par type de contrat</h3>
            {barresDecoupage(tab.contrats, "Effectifs par type de contrat")}
          </Carte>
        )}
      </div>
      <p className="legende">Parcours des candidatures (entonnoir), sources, délais par service : onglet <Link href={lienRec(suiteFiltre)}>Recrutement</Link>.</p>
      <p className="legende">Répartition par âge, contrat, ancienneté, filtres fins et export : onglet <Link href="/people-analytics?onglet=gestion">Effectifs</Link>.</p>
    </div>
  );
}
