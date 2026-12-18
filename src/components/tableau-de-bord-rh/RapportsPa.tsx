"use client";
/**
 * D-330 : constructeur de rapports (jeu, regroupement, mesure). D-620 : la comparaison avec le marché (références saisies) est dans l'onglet Marché (MarchePa) ;
 * les rapports prêts à l'emploi sont présentés en cartes par thème (Talent, Gestion, Onboarding, Offboarding).
 * Les calculs et la confidentialité (groupes de moins de 5 réunis ou masqués) sont côté serveur ; ici : choix, tableau, barres, export CSV.
 */
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { actionEnregistrerRapport, actionExecuterRapport, actionPdfRapport, actionSupprimerRapport } from "@/app/(app)/people-analytics/actions";
import { Banniere, Bouton, Carte, Champ, Selecteur } from "@/components/ui/base";
import { rapportXlsx } from "@/lib/tableau-de-bord-rh/export-xlsx";
import { DIRECTIONS } from "@/lib/tableau-de-bord-rh/effectifs";
import { DIMENSIONS_EFFECTIFS, DIMENSIONS_RECRUTEMENT, MESURES_EFFECTIFS, MESURES_RECRUTEMENT, rapportCsv, type Rapport, type RapportEnregistre } from "@/lib/tableau-de-bord-rh/rapports-regles";
import RapportSurMesure from "./RapportSurMesure";
import BibliothequeRapports from "./BibliothequeRapports";
import { DIMENSIONS_ABSENCES, MESURES_ABSENCES } from "@/lib/tableau-de-bord-rh/rapports-absences-regles";
import { ajouterRecent, basculerFavori, entreeParCode, entreeParTriplet, lireCodes, lireRapport, rapportsLies, type EntreeBib, type JeuBib } from "@/lib/tableau-de-bord-rh/bibliotheque-regles";
import s from "@/components/recrutement/recrutement.module.css";
import r from "./rapports-pa.module.css";

const JEUX = {
  effectifs: { libelle: "Effectifs (personnes actives aujourd'hui)", dims: DIMENSIONS_EFFECTIFS, mesures: MESURES_EFFECTIFS },
  recrutement: { libelle: "Recrutement (candidatures)", dims: DIMENSIONS_RECRUTEMENT, mesures: MESURES_RECRUTEMENT },
} as const;
type Jeu = keyof typeof JEUX;
/** D-370 : séparateur français, euros arrondis à l'unité (3 001 €), autres valeurs à 1 décimale au plus. */
export const fmt = (v: number | null, u: string) => (v === null ? "n.d." : `${v.toLocaleString("fr-FR", { maximumFractionDigits: u === "€" ? 0 : 1 })} ${u === "personnes" || u === "candidatures" ? "" : u}`.trim());

/** D-640 : tous les jeux de la bibliothèque (le constructeur n'en propose que deux : « absences » n'est pas enregistrable, aucune migration). */
const LISTES: Record<JeuBib, { dims: { code: string; libelle: string }[]; mesures: { code: string; libelle: string }[] }> = {
  effectifs: JEUX.effectifs, recrutement: JEUX.recrutement, absences: { dims: DIMENSIONS_ABSENCES, mesures: MESURES_ABSENCES },
};
interface Courant { jeu: JeuBib; dim: string; mesure: string; code: string | null }
const CLE_FAVORIS = "jules.pa.favoris", CLE_RECENTS = "jules.pa.recents";
const lire = (cle: string) => { try { return lireCodes(JSON.parse(window.localStorage.getItem(cle) ?? "[]")); } catch { return []; } };
const ecrire = (cle: string, v: string[]) => { try { window.localStorage.setItem(cle, JSON.stringify(v)); } catch { /* navigateur sans stockage : les favoris ne sont pas gardés, sans effet sur les rapports */ } };

/** D-356 : choix du rapport lus dans l'adresse (?jeu=&dim=&mesure=) ; valeurs inconnues = défauts. */
function lireChoix(c?: { jeu?: string; dim?: string; mesure?: string }): { courant: Courant; auto: boolean } {
  const jeu: JeuBib = c?.jeu === "recrutement" || c?.jeu === "absences" ? c.jeu : "effectifs";
  const dim = LISTES[jeu].dims.find((d) => d.code === c?.dim)?.code;
  const mesure = LISTES[jeu].mesures.find((m) => m.code === c?.mesure)?.code;
  const d = dim ?? LISTES[jeu].dims[0].code, m = mesure ?? LISTES[jeu].mesures[0].code;
  return { courant: { jeu, dim: d, mesure: m, code: entreeParTriplet(jeu, d, m)?.code ?? null }, auto: !!(dim && mesure) };
}
const telecharger64 = (nom: string, mime: string, base64: string) => {
  const bin = atob(base64), o = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) o[i] = bin.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([o], { type: mime }));
  const a = document.createElement("a"); a.href = url; a.download = nom; a.click(); URL.revokeObjectURL(url);
};

export default function RapportsPa({ choix, enregistres = [] }: { enregistres?: RapportEnregistre[]; choix?: { jeu?: string; dim?: string; mesure?: string } }) {
  const init = lireChoix(choix);
  const routeur = useRouter();
  const [courant, setCourant] = useState<Courant>(init.courant);
  const [rapport, setRapport] = useState<Rapport | null>(null);
  const [du, setDu] = useState("");
  const [au, setAu] = useState("");
  const [service, setService] = useState("");
  const [message, setMessage] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [nomRapport, setNomRapport] = useState("");
  const [favoris, setFavoris] = useState<string[]>([]);
  const [recents, setRecents] = useState<string[]>([]);
  // constructeur (« Créer mon propre rapport ») : deux jeux seulement
  const [cJeu, setCJeu] = useState<Jeu>(init.courant.jeu === "recrutement" ? "recrutement" : "effectifs");
  const [cDim, setCDim] = useState<string>(JEUX[cJeu].dims.find((d) => d.code === init.courant.dim)?.code ?? JEUX[cJeu].dims[0].code);
  const [cMesure, setCMesure] = useState<string>(JEUX[cJeu].mesures.find((m) => m.code === init.courant.mesure)?.code ?? JEUX[cJeu].mesures[0].code);
  const cDef = JEUX[cJeu];
  const entree = courant.code ? entreeParCode(courant.code) : undefined;
  const titre = entree?.titre ?? (rapport ? `${rapport.libelleMesure} par ${rapport.libelleDimension.toLowerCase()}` : "Rapport");

  useEffect(() => { setFavoris(lire(CLE_FAVORIS)); setRecents(lire(CLE_RECENTS)); }, []);
  // D-356 : l'adresse suit les choix (retour de page, rechargement, partage) ; un rapport complet dans l'adresse est relancé à l'arrivée
  useEffect(() => {
    if (!rapport) return;
    try { const u = new URL(window.location.href); u.searchParams.set("onglet", "rapports"); u.searchParams.set("jeu", courant.jeu); u.searchParams.set("dim", courant.dim); u.searchParams.set("mesure", courant.mesure); window.history.replaceState(window.history.state, "", u); } catch { /* adresse non mise à jour : sans effet sur le rapport */ }
  }, [courant, rapport]);
  useEffect(() => { if (init.auto) void lancer(init.courant); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /** D-640 : un rapport de la bibliothèque s'ouvre d'un clic et le serveur le recalcule à chaque changement de filtre ou de regroupement. */
  async function lancer(c: Courant, f: { service: string; du: string; au: string } = { service, du, au }) {
    setOccupe(true); setMessage(null);
    try {
      const r = await actionExecuterRapport(c.jeu, c.dim, c.mesure, f.du || undefined, f.au || undefined, f.service || undefined);
      if (r.statut === "session") { window.location.assign("/connexion"); return; }
      if (r.statut === "ok") {
        setCourant(c); setRapport(r.rapport);
        if (c.code) { const rec = ajouterRecent(lire(CLE_RECENTS), c.code); ecrire(CLE_RECENTS, rec); setRecents(rec); }
        return;
      }
      setMessage({ type: "erreur", texte: r.statut === "echec" ? r.message ?? "Rapport impossible." : "Oups, cette action n'est pas pour toi." });
    } catch { setMessage({ type: "erreur", texte: "Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie." }); }
    finally { setOccupe(false); }
  }
  const ouvrir = (e: EntreeBib) => { if (e.genre !== "rapport") return; void lancer({ jeu: e.jeu, dim: e.dimension, mesure: e.mesure, code: e.code }).then(() => document.getElementById("rapport-ouvert")?.scrollIntoView?.({ behavior: "smooth", block: "start" })); };
  const changer = (c: Partial<Courant>) => { const n = { ...courant, ...c }; void lancer({ ...n, code: entreeParTriplet(n.jeu, n.dim, n.mesure)?.code ?? null }); };
  function basculer(code: string) { const n = basculerFavori(lire(CLE_FAVORIS), code); ecrire(CLE_FAVORIS, n); setFavoris(n); }
  function filtrer(f: Partial<{ service: string; du: string; au: string }>) {
    const n = { service, du, au, ...f };
    setService(n.service); setDu(n.du); setAu(n.au);
    void lancer(courant, n);
  }
  const nomFichier = `rapport-${courant.jeu}-${courant.dim}-${courant.mesure}`;
  function telecharger() {
    if (!rapport) return;
    const url = URL.createObjectURL(new Blob([rapportCsv(rapport)], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = `${nomFichier}.csv`; a.click(); URL.revokeObjectURL(url);
  }
  function telechargerXlsx() {
    if (!rapport) return;
    const url = URL.createObjectURL(new Blob([rapportXlsx(rapport) as BlobPart], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
    const a = document.createElement("a"); a.href = url; a.download = `${nomFichier}.xlsx`; a.click(); URL.revokeObjectURL(url);
  }
  async function telechargerPdf() {
    setOccupe(true); setMessage(null);
    try {
      const r = await actionPdfRapport(courant.jeu, courant.dim, courant.mesure, du || undefined, au || undefined, service || undefined);
      if (r.statut === "ok") telecharger64(r.nomFichier, r.mime, r.base64);
      else setMessage({ type: "erreur", texte: "Le PDF n'a pas pu être produit : réessaie." });
    } catch { setMessage({ type: "erreur", texte: "Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie." }); }
    finally { setOccupe(false); }
  }
  async function sauverRapport() {
    setOccupe(true); setMessage(null);
    try {
      const r = await actionEnregistrerRapport({ nom: nomRapport, jeu: courant.jeu, dimension: courant.dim, mesure: courant.mesure });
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
  const max = rapport ? Math.max(1, ...rapport.lignes.map((l) => l.valeur ?? 0)) : 1;
  const lecture = rapport ? lireRapport(rapport) : null;
  const mesRapports = enregistres.filter((x) => !x.mesures);
  const listes = LISTES[courant.jeu];

  return (
    <div className={s.pile}>
      <Carte as="section" aria-labelledby="h-predefinis" className={s.pile}>
        <h2 id="h-predefinis">Bibliothèque de rapports</h2>
        <p className="legende">Choisis une question : le rapport s&apos;ouvre avec ses chiffres clés et ce qu&apos;il faut en retenir. Tu peux ensuite le filtrer, changer de regroupement et l&apos;exporter.</p>
        <BibliothequeRapports ouvertCode={courant.code} onOuvrir={ouvrir} favoris={favoris} recents={recents} onFavori={basculer} occupe={occupe} />
        {mesRapports.length > 0 && (
          <section aria-labelledby="h-enregistres" className={r.theme}>
            <h3 id="h-enregistres">Rapports enregistrés</h3>
            <ul>
              {mesRapports.map((x) => (
                <li key={x.id}>
                  <a href={`/people-analytics?onglet=rapports&jeu=${x.jeu}&dim=${encodeURIComponent(x.dimension)}&mesure=${encodeURIComponent(x.mesure)}`}>{x.nom}</a>{" "}
                  <Bouton type="button" variante="discret" compact disabled={occupe} aria-label={`Retirer le rapport ${x.nom}`} onClick={() => retirerRapport(x.id)}>Retirer</Bouton>
                </li>
              ))}
            </ul>
          </section>
        )}
      </Carte>

      {message && <Banniere statut={message.type === "succes" ? "succes" : "erreur"}><p>{message.texte}</p></Banniere>}

      {rapport && lecture && (
        <Carte as="section" id="rapport-ouvert" aria-labelledby="h-rapport-ouvert" className={s.pile}>
          <div className={r.carteHaut}>
            <div>
              <h2 id="h-rapport-ouvert">{titre}</h2>
              {entree && <p className="legende">{entree.question}</p>}
            </div>
            {courant.code && <button type="button" className={r.etoile} aria-pressed={favoris.includes(courant.code)} aria-label={favoris.includes(courant.code) ? "Retirer ce rapport des favoris" : "Ajouter ce rapport aux favoris"} onClick={() => basculer(courant.code!)}>{favoris.includes(courant.code) ? "★" : "☆"}</button>}
          </div>
          <div className={r.filtresRapport}>
            <Selecteur id="rp-service" libelle="Service" value={service} onChange={(e) => filtrer({ service: e.target.value })}>
              <option value="">Toute l&apos;entreprise</option>
              {[...DIRECTIONS].sort((x, y) => x.libelle.localeCompare(y.libelle, "fr")).map((d) => <option key={d.code} value={d.code}>{d.libelle}</option>)}
            </Selecteur>
            <Selecteur id="rp-dim" libelle="Regrouper par" ordreFixe value={courant.dim} onChange={(e) => changer({ dim: e.target.value })}>
              {listes.dims.map((d) => <option key={d.code} value={d.code}>{d.libelle}</option>)}
            </Selecteur>
            <Selecteur id="rp-mesure" libelle="Calculer" ordreFixe value={courant.mesure} onChange={(e) => changer({ mesure: e.target.value })}>
              {listes.mesures.map((m) => <option key={m.code} value={m.code}>{m.libelle}</option>)}
            </Selecteur>
            {courant.jeu === "recrutement" && (
              <>
                <Champ id="rp-du" libelle="Candidatures reçues du" type="date" value={du} onChange={(e) => filtrer({ du: e.target.value })} />
                <Champ id="rp-au" libelle="au" type="date" value={au} onChange={(e) => filtrer({ au: e.target.value })} />
              </>
            )}
          </div>
          <ul className={r.chiffres} aria-label="Chiffres clés">
            {lecture.chiffres.map((c) => (
              <li key={c.libelle} className={r.chiffre}><span>{c.libelle}</span><strong>{c.valeur}</strong>{c.detail && <span>{c.detail}</span>}</li>
            ))}
          </ul>
          {lecture.retenir.length > 0 && <div className={r.retenir}><h3>À retenir</h3>{lecture.retenir.map((t) => <p key={t}>{t}</p>)}</div>}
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
          {courant.jeu === "effectifs" && <p className="legende">Population : collaborateurs actifs à ce jour, freelances compris. People Insights ne compte pas les freelances : une moyenne peut donc différer d&apos;un écran à l&apos;autre.</p>}
          {lecture.vigilance.map((t) => <p key={t} className="legende">{t}</p>)}
          <p className="legende">« n.d. » : non disponible, le chiffre repose sur moins de 5 personnes ou réponses (seuil de confidentialité).</p>
          {courant.code && rapportsLies(courant.code).length > 0 && (
            <div className={r.lies}><strong>À lire ensuite</strong>
              {rapportsLies(courant.code).map((e) => <Bouton key={e.code} type="button" variante="discret" compact disabled={occupe} onClick={() => ouvrir(e)}>{e.titre}</Bouton>)}
            </div>
          )}
          <div className={s.actions}>
            <Bouton type="button" onClick={telechargerXlsx}>Télécharger en Excel</Bouton>
            <Bouton type="button" variante="secondaire" enCours={occupe} onClick={telechargerPdf}>Télécharger en PDF</Bouton>
            <Bouton type="button" variante="secondaire" onClick={telecharger}>Télécharger en CSV</Bouton>
          </div>
          {courant.jeu !== "absences" && (
            <div className={s.formulaire}>
              <Champ id="r-nom" libelle="Nom pour enregistrer ma version de ce rapport" value={nomRapport} onChange={(e) => setNomRapport(e.target.value)} />
              <div className={s.actions}><Bouton type="button" variante="secondaire" enCours={occupe} disabled={nomRapport.trim().length < 3} onClick={sauverRapport}>Enregistrer ce rapport</Bouton></div>
            </div>
          )}
        </Carte>
      )}

      <Carte as="section" aria-labelledby="h-rapport" className={s.pile}>
        <h2 id="h-rapport">Créer mon propre rapport</h2>
        <details>
          <summary>Rapport simple : choisir ce que je compte et comment je le regroupe</summary>
          <p className="legende">Les groupes de moins de 5 personnes ne sont jamais montrés seuls. Le rapport s&apos;affiche au-dessus, avec ses chiffres clés.</p>
          <div className={`${s.formulaire} ${s.constructeurRapport}`}>
            <Selecteur id="r-jeu" libelle="Données" value={cJeu} onChange={(e) => { const j = e.target.value as Jeu; setCJeu(j); setCDim(JEUX[j].dims[0].code); setCMesure(JEUX[j].mesures[0].code); }}>
              {(Object.keys(JEUX) as Jeu[]).map((j) => <option key={j} value={j}>{JEUX[j].libelle}</option>)}
            </Selecteur>
            <Selecteur id="r-dim" libelle="Regrouper par" value={cDim} onChange={(e) => setCDim(e.target.value)}>
              {cDef.dims.map((d) => <option key={d.code} value={d.code}>{d.libelle}</option>)}
            </Selecteur>
            <Selecteur id="r-mesure" libelle="Calculer" value={cMesure} onChange={(e) => setCMesure(e.target.value)}>
              {cDef.mesures.map((m) => <option key={m.code} value={m.code}>{m.libelle}</option>)}
            </Selecteur>
            <div className={s.actions}><Bouton type="button" enCours={occupe} onClick={() => { void lancer({ jeu: cJeu, dim: cDim, mesure: cMesure, code: entreeParTriplet(cJeu, cDim, cMesure)?.code ?? null }).then(() => document.getElementById("rapport-ouvert")?.scrollIntoView?.({ behavior: "smooth", block: "start" })); }}>Afficher le rapport</Bouton></div>
          </div>
        </details>
      </Carte>

      <RapportSurMesure enregistres={enregistres} />
    </div>
  );
}
