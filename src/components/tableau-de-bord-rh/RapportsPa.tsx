"use client";
/**
 * D-330, D-331 : constructeur de rapports (jeu, regroupement, mesure) + comparaison avec des références externes SAISIES par le RH.
 * Les calculs et la confidentialité (groupes de moins de 5 réunis ou masqués) sont côté serveur ; ici : choix, tableau, barres, export CSV.
 */
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { actionEnregistrerReference, actionEnregistrerRapport, actionExecuterRapport, actionSupprimerRapport } from "@/app/(app)/people-analytics/actions";
import { Banniere, Bouton, Carte, Champ, Selecteur } from "@/components/ui/base";
import { rapportXlsx } from "@/lib/tableau-de-bord-rh/export-xlsx";
import { DIRECTIONS } from "@/lib/tableau-de-bord-rh/effectifs";
import { DIMENSIONS_EFFECTIFS, DIMENSIONS_RECRUTEMENT, INDICATEURS_REFERENCE, MESURES_EFFECTIFS, MESURES_RECRUTEMENT, PISTES_BENCHMARK, RAPPORTS_PREDEFINIS, rapportCsv, type ComparaisonInterne, type ComparaisonMarche, type Rapport, type RapportEnregistre } from "@/lib/tableau-de-bord-rh/rapports-regles";
import RapportSurMesure from "./RapportSurMesure";
import s from "@/components/recrutement/recrutement.module.css";

const JEUX = {
  effectifs: { libelle: "Effectifs (personnes actives aujourd'hui)", dims: DIMENSIONS_EFFECTIFS, mesures: MESURES_EFFECTIFS },
  recrutement: { libelle: "Recrutement (candidatures)", dims: DIMENSIONS_RECRUTEMENT, mesures: MESURES_RECRUTEMENT },
} as const;
type Jeu = keyof typeof JEUX;
/** D-370 : séparateur français, euros arrondis à l'unité (3 001 €), autres valeurs à 1 décimale au plus. */
export const fmt = (v: number | null, u: string) => (v === null ? "n.d." : `${v.toLocaleString("fr-FR", { maximumFractionDigits: u === "€" ? 0 : 1 })} ${u === "personnes" || u === "candidatures" ? "" : u}`.trim());

/** D-356 : choix du rapport lus dans l'adresse (?jeu=&dim=&mesure=) ; valeurs inconnues = défauts. */
function lireChoix(c?: { jeu?: string; dim?: string; mesure?: string }): { jeu: Jeu; dim: string; mesure: string; auto: boolean } {
  const jeu: Jeu = c?.jeu === "recrutement" ? "recrutement" : "effectifs";
  const dim = JEUX[jeu].dims.find((d) => d.code === c?.dim)?.code;
  const mesure = JEUX[jeu].mesures.find((m) => m.code === c?.mesure)?.code;
  return { jeu, dim: dim ?? JEUX[jeu].dims[0].code, mesure: mesure ?? JEUX[jeu].mesures[0].code, auto: !!(dim && mesure) };
}

export default function RapportsPa({ comparaison, choix, enregistres = [], interne = [] }: { comparaison: ComparaisonMarche[]; interne?: ComparaisonInterne[]; enregistres?: RapportEnregistre[]; choix?: { jeu?: string; dim?: string; mesure?: string } }) {
  const init = lireChoix(choix);
  const routeur = useRouter();
  const [jeu, setJeu] = useState<Jeu>(init.jeu);
  const [dim, setDim] = useState<string>(init.dim);
  const [mesure, setMesure] = useState<string>(init.mesure);
  const [rapport, setRapport] = useState<Rapport | null>(null);
  const [du, setDu] = useState("");
  const [au, setAu] = useState("");
  const [service, setService] = useState("");
  const [message, setMessage] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [ref, setRef] = useState({ indicateur: "turnover", valeur: "", source: "", annee: String(new Date().getFullYear()) });
  const [nomRapport, setNomRapport] = useState("");
  const [saisieOuverte, setSaisieOuverte] = useState(false);
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const def = JEUX[jeu];

  // D-356 : l'adresse suit les choix (retour de page, rechargement, partage) ; un rapport complet dans l'adresse est relancé à l'arrivée
  useEffect(() => {
    try { const u = new URL(window.location.href); u.searchParams.set("onglet", "rapports"); u.searchParams.set("jeu", jeu); u.searchParams.set("dim", dim); u.searchParams.set("mesure", mesure); window.history.replaceState(window.history.state, "", u); } catch { /* adresse non mise à jour : sans effet sur le rapport */ }
  }, [jeu, dim, mesure]);
  useEffect(() => { if (init.auto) void lancer(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  function changerJeu(j: Jeu) { setJeu(j); setDim(JEUX[j].dims[0].code); setMesure(JEUX[j].mesures[0].code); setRapport(null); }
  /** D-485 : un rapport prêt à l'emploi remplit le constructeur puis s'affiche d'un clic (le RH peut ensuite le modifier). */
  function ouvrirPredefini(p: { jeu: Jeu; dimension: string; mesure: string }) { setJeu(p.jeu); setDim(p.dimension); setMesure(p.mesure); void lancer({ jeu: p.jeu, dim: p.dimension, mesure: p.mesure }); }
  async function lancer(choisi?: { jeu: Jeu; dim: string; mesure: string }) {
    setOccupe(true); setMessage(null);
    try {
      const c = choisi ?? { jeu, dim, mesure };
      const r = await actionExecuterRapport(c.jeu, c.dim, c.mesure, du || undefined, au || undefined, service || undefined);
      if (r.statut === "session") { window.location.assign("/connexion"); return; }
      if (r.statut === "ok") { setRapport(r.rapport); return; }
      setMessage({ type: "erreur", texte: r.statut === "echec" ? r.message ?? "Rapport impossible." : "Oups, cette action n'est pas pour toi." });
    } catch { setMessage({ type: "erreur", texte: "Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie." }); }
    finally { setOccupe(false); }
  }
  function telecharger() {
    if (!rapport) return;
    const url = URL.createObjectURL(new Blob([rapportCsv(rapport)], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = `rapport-${jeu}-${dim}-${mesure}.csv`; a.click(); URL.revokeObjectURL(url);
  }
  function telechargerXlsx() {
    if (!rapport) return;
    const url = URL.createObjectURL(new Blob([rapportXlsx(rapport) as BlobPart], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
    const a = document.createElement("a"); a.href = url; a.download = `rapport-${jeu}-${dim}-${mesure}.xlsx`; a.click(); URL.revokeObjectURL(url);
  }
  async function sauverRapport() {
    setOccupe(true); setMessage(null);
    try {
      const r = await actionEnregistrerRapport({ nom: nomRapport, jeu, dimension: dim, mesure });
      if (r.statut === "ok") { setMessage({ type: "succes", texte: "Rapport enregistré : il apparaît dans « Rapports enregistrés »." }); setNomRapport(""); routeur.refresh(); }
      else if (r.statut === "echec") setMessage({ type: "erreur", texte: r.champs?.nom ?? r.message ?? "Rapport non enregistré." });
      else setMessage({ type: "erreur", texte: "Oups, cette action n'est pas pour toi." });
    } catch { setMessage({ type: "erreur", texte: "Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie." }); }
    finally { setOccupe(false); }
  }
  async function retirerRapport(id: string) {
    setOccupe(true); setMessage(null);
    try { const r = await actionSupprimerRapport(id); if (r.statut === "ok") routeur.refresh(); else setMessage({ type: "erreur", texte: "Le rapport n'a pas pu être retiré." }); }
    catch { setMessage({ type: "erreur", texte: "Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie." }); }
    finally { setOccupe(false); }
  }
  async function sauverRef() {
    setOccupe(true); setMessage(null); setErreurs({});
    try {
      const r = await actionEnregistrerReference(ref);
      if (r.statut === "ok") { setMessage({ type: "succes", texte: "Référence enregistrée." }); setRef((x) => ({ ...x, valeur: "", source: "" })); routeur.refresh(); }
      else if (r.statut === "echec") { setErreurs(r.champs ?? {}); setMessage({ type: "erreur", texte: r.message ?? "Référence non enregistrée." }); }
      else setMessage({ type: "erreur", texte: "Oups, cette action n'est pas pour toi." });
    } catch { setMessage({ type: "erreur", texte: "Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie." }); }
    finally { setOccupe(false); }
  }
  const max = rapport ? Math.max(1, ...rapport.lignes.map((l) => l.valeur ?? 0)) : 1;

  return (
    <div className={s.pile}>
      <Carte as="section" aria-labelledby="h-predefinis" className={s.pile}>
        <h2 id="h-predefinis">Rapports prêts à l&apos;emploi</h2>
        <p className="legende">Un clic affiche le rapport ; filtre ensuite par service ou par période, puis télécharge-le en Excel (avec son graphique) ou en CSV.</p>
        {(["talent", "gestion"] as const).map((cat) => (
          <section key={cat} aria-labelledby={`h-pre-${cat}`}>
            <h3 id={`h-pre-${cat}`}>{cat === "talent" ? "Talent" : "Gestion"}</h3>
            <ul className={s.actions}>
              {RAPPORTS_PREDEFINIS.filter((p) => p.categorie === cat).map((p) => (
                <li key={p.code}><Bouton type="button" variante="secondaire" compact disabled={occupe} title={p.question} onClick={() => ouvrirPredefini({ jeu: p.jeu, dimension: p.dimension, mesure: p.mesure })}>{p.titre}</Bouton></li>
              ))}
            </ul>
          </section>
        ))}
        <Selecteur id="r-service" libelle="Service (filtre)" value={service} onChange={(e) => { setService(e.target.value); setRapport(null); }}>
          <option value="">Toute l&apos;entreprise</option>
          {[...DIRECTIONS].sort((x, y) => x.libelle.localeCompare(y.libelle, "fr")).map((d) => <option key={d.code} value={d.code}>{d.libelle}</option>)}
        </Selecteur>
      </Carte>
      <Carte as="section" aria-labelledby="h-rapport" className={s.pile}>
        <h2 id="h-rapport">Rapport simple</h2>
        <p className="legende">Choisis ce que tu veux compter et comment le regrouper. Les groupes de moins de 5 personnes ne sont jamais montrés seuls.</p>
        <div className={`${s.formulaire} ${s.constructeurRapport}`}>
          <Selecteur id="r-jeu" libelle="Données" value={jeu} onChange={(e) => changerJeu(e.target.value as Jeu)}>
            {(Object.keys(JEUX) as Jeu[]).map((j) => <option key={j} value={j}>{JEUX[j].libelle}</option>)}
          </Selecteur>
          <Selecteur id="r-dim" libelle="Regrouper par" value={dim} onChange={(e) => { setDim(e.target.value); setRapport(null); }}>
            {def.dims.map((d) => <option key={d.code} value={d.code}>{d.libelle}</option>)}
          </Selecteur>
          <Selecteur id="r-mesure" libelle="Calculer" value={mesure} onChange={(e) => { setMesure(e.target.value); setRapport(null); }}>
            {def.mesures.map((m) => <option key={m.code} value={m.code}>{m.libelle}</option>)}
          </Selecteur>
          {jeu === "recrutement" && (
            <>
              <Champ id="r-du" libelle="Candidatures reçues du (facultatif)" type="date" value={du} onChange={(e) => { setDu(e.target.value); setRapport(null); }} />
              <Champ id="r-au" libelle="au (facultatif)" type="date" value={au} onChange={(e) => { setAu(e.target.value); setRapport(null); }} />
            </>
          )}
          <div className={s.actions}><Bouton type="button" enCours={occupe} onClick={() => lancer()}>Afficher le rapport</Bouton></div>
        </div>
        {message && <Banniere statut={message.type === "succes" ? "succes" : "erreur"}><p>{message.texte}</p></Banniere>}
        {/* D-359 : rapports enregistrés (choix seulement, partagés entre les personnes du service RH) */}
        {enregistres.filter((x) => !x.mesures).length > 0 && (
          <section aria-labelledby="h-enregistres">
            <h3 id="h-enregistres">Rapports enregistrés</h3>
            <ul>
              {enregistres.filter((x) => !x.mesures).map((x) => (
                <li key={x.id}>
                  <a href={`/people-analytics?onglet=rapports&jeu=${x.jeu}&dim=${encodeURIComponent(x.dimension)}&mesure=${encodeURIComponent(x.mesure)}`}>{x.nom}</a>{" "}
                  <Bouton type="button" variante="discret" compact disabled={occupe} aria-label={`Retirer le rapport ${x.nom}`} onClick={() => retirerRapport(x.id)}>Retirer</Bouton>
                </li>
              ))}
            </ul>
          </section>
        )}
        {rapport && (
          <div className={s.pile}>
            <p className="legende">« n.d. » : non disponible, soit parce que la référence n'est pas saisie, soit parce que notre chiffre repose sur moins de 5 personnes ou 5 offres pourvues (seuil de confidentialité).</p>
        <div className={s.defilementRapport}><table className={s.tableauRapport}>
              <caption>{rapport.libelleMesure} par {rapport.libelleDimension.toLowerCase()}{rapport.perimetre && <span className="legende" style={{ display: "block", fontWeight: "normal" }}>{rapport.perimetre}</span>}</caption>
              <thead><tr><th scope="col">{rapport.libelleDimension}</th><th scope="col">{rapport.libelleMesure}</th><th scope="col">{rapport.libelleEffectif?.replace("Nombre de ", "") ? rapport.libelleEffectif.replace("Nombre de ", "").replace(/^./, (c) => c.toUpperCase()) : "Personnes"}</th></tr></thead>
              <tbody>
                {rapport.lignes.map((l) => (
                  <tr key={l.libelle}>
                    <th scope="row">{l.libelle}</th>
                    <td><span className={s.valeurBarre}>{fmt(l.valeur, rapport.unite)}</span>{l.valeur !== null && <span className={s.barreRapport} style={{ width: `${Math.round((l.valeur / max) * 100)}%` }} aria-hidden="true" />}</td>
                    <td>{l.effectif}</td>
                  </tr>
                ))}
                <tr className={s.ligneTotalRapport}><th scope="row">Total</th><td>{fmt(rapport.total.valeur, rapport.unite)}</td><td>{rapport.total.effectif}</td></tr>
              </tbody>
            </table></div>
            {jeu === "effectifs" && <p className="legende">Population : collaborateurs actifs à ce jour, freelances compris. People Insights ne compte pas les freelances : une moyenne peut donc différer d'un écran à l'autre.</p>}
            {rapport.masques > 0 && <p className="legende">{rapport.masques} personne{rapport.masques > 1 ? "s" : ""} dans des groupes trop petits ne {rapport.masques > 1 ? "sont" : "est"} pas montrée{rapport.masques > 1 ? "s" : ""} (protection des personnes).</p>}
            <div className={s.actions}><Bouton type="button" onClick={telechargerXlsx}>Télécharger en Excel</Bouton>
              <Bouton type="button" variante="secondaire" onClick={telecharger}>Télécharger en CSV</Bouton></div>
            <div className={s.formulaire}>
              <Champ id="r-nom" libelle="Nom pour enregistrer ce rapport" value={nomRapport} onChange={(e) => setNomRapport(e.target.value)} />
              <div className={s.actions}><Bouton type="button" variante="secondaire" enCours={occupe} disabled={nomRapport.trim().length < 3} onClick={sauverRapport}>Enregistrer ce rapport</Bouton></div>
            </div>
          </div>
        )}
      </Carte>

      <RapportSurMesure enregistres={enregistres} />

      <Carte as="section" aria-labelledby="h-interne" className={s.pile}>
        <h2 id="h-interne">Nous dans le temps</h2>
        <p className="legende">Aujourd&apos;hui contre il y a un an (effectifs : personnes actives à chaque date ; recrutement : les 12 derniers mois contre les 12 mois précédents). « n.d. » : moins de 5 personnes ou candidatures. Le salaire n&apos;est pas comparé : seul le salaire actuel est conservé.</p>
        {interne.length === 0 ? <p className="vide">Comparaison indisponible pour le moment.</p> : (
          <div className={s.defilementRapport}><table className={s.tableauRapport}>
            <thead><tr><th scope="col">Indicateur</th><th scope="col">Il y a un an</th><th scope="col">Aujourd&apos;hui</th><th scope="col">Évolution</th></tr></thead>
            <tbody>
              {interne.map((c) => (
                <tr key={c.code}>
                  <th scope="row">{c.libelle}</th>
                  <td>{fmt(c.precedent, c.unite)}</td>
                  <td>{fmt(c.actuel, c.unite)}</td>
                  <td>{c.ecartPct === null ? "n.d." : `${c.ecartPct > 0 ? "+" : ""}${String(c.ecartPct).replace(".", ",")} %`}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </Carte>

      <Carte as="section" aria-labelledby="h-marche" className={s.pile}>
        <h2 id="h-marche">Nous et le marché</h2>
        <p className="legende">Compare tes chiffres à des références externes (études Apec, DARES, baromètres de branche…). Jules ne fournit aucun chiffre de marché : saisis celui de ta source, avec son nom et son année.</p>
        <div className={s.defilementRapport}><table className={s.tableauRapport}>
          <thead><tr><th scope="col">Indicateur</th><th scope="col">Nous</th><th scope="col">Référence</th><th scope="col">Écart</th></tr></thead>
          <tbody>
            {comparaison.map((c) => (
              <tr key={c.code}>
                <th scope="row">{c.libelle}</th>
                <td>{fmt(c.nous, c.unite)}</td>
                <td>{c.reference === null ? "À saisir" : `${fmt(c.reference, c.unite)} (${c.source}, ${c.annee})`}</td>
                <td>{c.ecartPct === null ? "n.d." : `${c.ecartPct > 0 ? "+" : ""}${String(c.ecartPct).replace(".", ",")} %`}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
        <details>
          <summary>Où trouver le chiffre ? Les pistes de Jules</summary>
          <p className="legende">Jules ne donne pas de chiffre de marché de lui-même : il indique les sources publiques officielles à consulter. Rien de ton entreprise n&apos;est envoyé à ces sites. Lis le chiffre sur la page, puis saisis-le ci-dessous avec sa source et son année.</p>
          <ul>
            {INDICATEURS_REFERENCE.map((i) => (
              <li key={i.code}>
                <strong>{i.libelle}</strong>
                <ul>
                  {PISTES_BENCHMARK.filter((p) => p.indicateur === i.code).map((p) => (
                    <li key={p.url}>
                      <a href={p.url} target="_blank" rel="noopener noreferrer">{p.organisme} : {p.titre}<span className="sr-only"> (s&apos;ouvre dans un nouvel onglet)</span></a>{" "}
                      <Bouton type="button" variante="discret" compact onClick={() => { setRef((x) => ({ ...x, indicateur: i.code, source: `${p.organisme}, ${p.titre}` })); setSaisieOuverte(true); }}>Utiliser cette source</Bouton>
                    </li>
                  ))}
                  {PISTES_BENCHMARK.every((p) => p.indicateur !== i.code) && <li className="legende">Pas de piste publique fiable : saisis ta propre source (baromètre de branche, étude achetée).</li>}
                </ul>
              </li>
            ))}
          </ul>
        </details>
        <details open={saisieOuverte} onToggle={(e) => setSaisieOuverte(e.currentTarget.open)}>
          <summary>Saisir ou mettre à jour une référence</summary>
        <p className="legende">Valeur en nombre, avec la virgule ou le point (ex. 12,5), dans l&apos;unité de l&apos;indicateur choisi.</p>
        <div className={s.formulaire}>
          <Selecteur id="ref-ind" libelle="Indicateur" value={ref.indicateur} onChange={(e) => setRef((x) => ({ ...x, indicateur: e.target.value }))} erreur={erreurs.indicateur}>
            {INDICATEURS_REFERENCE.map((i) => <option key={i.code} value={i.code}>{i.libelle} ({i.unite})</option>)}
          </Selecteur>
          <Champ id="ref-val" libelle="Valeur de référence" obligatoire value={ref.valeur} onChange={(e) => setRef((x) => ({ ...x, valeur: e.target.value }))} erreur={erreurs.valeur} />
          <Champ id="ref-src" libelle="Source (étude, organisme)" obligatoire value={ref.source} onChange={(e) => setRef((x) => ({ ...x, source: e.target.value }))} erreur={erreurs.source} />
          <Champ id="ref-an" type="number" libelle="Année du chiffre" obligatoire value={ref.annee} onChange={(e) => setRef((x) => ({ ...x, annee: e.target.value }))} erreur={erreurs.annee} />
          <div className={s.actions}><Bouton type="button" enCours={occupe} onClick={sauverRef}>Enregistrer la référence</Bouton></div>
        </div>
        </details>
      </Carte>
    </div>
  );
}
