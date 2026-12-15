"use client";
/**
 * D-486 (RG-PA-RAP-10 à 13) : rapport sur mesure de People analytics : choix des champs (1 à 4), champs calculés (écart, rapport en %, somme de deux champs),
 * filtre Service, puis diffusion (moi, mon équipe, tout le service RH) à l'enregistrement. Les calculs et les seuils de confidentialité sont côté serveur ;
 * ici : choix, tableau, export Excel (avec graphique) et CSV. Le navigateur n'envoie que des codes.
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { actionEnregistrerSurMesure, actionExecuterSurMesure, actionSupprimerRapport } from "@/app/(app)/people-analytics/actions";
import { Banniere, Bouton, Carte, Champ, Choix, GroupeChoix, Selecteur } from "@/components/ui/base";
import { DIRECTIONS } from "@/lib/tableau-de-bord-rh/effectifs";
import { classeurXlsx } from "@/lib/tableau-de-bord-rh/export-xlsx";
import { csvSurMesure, DIFFUSIONS, MAX_CALCULS, MAX_CHAMPS, OPERATIONS, type ChampCalcule, type Diffusion, type RapportMesure } from "@/lib/tableau-de-bord-rh/rapports-mesure-regles";
import { DIMENSIONS_EFFECTIFS, DIMENSIONS_RECRUTEMENT, MESURES_EFFECTIFS, MESURES_RECRUTEMENT, type RapportEnregistre } from "@/lib/tableau-de-bord-rh/rapports-regles";
import { fmt } from "./RapportsPa";
import s from "@/components/recrutement/recrutement.module.css";

const JEUX = {
  effectifs: { libelle: "Effectifs (personnes actives aujourd'hui)", dims: DIMENSIONS_EFFECTIFS, mesures: MESURES_EFFECTIFS },
  recrutement: { libelle: "Recrutement (candidatures)", dims: DIMENSIONS_RECRUTEMENT, mesures: MESURES_RECRUTEMENT },
} as const;
type Jeu = keyof typeof JEUX;
type Elt = { code: string; libelle: string; unite?: string };
const alpha = (l: readonly Elt[]): Elt[] => [...l].sort((a, b) => a.libelle.localeCompare(b.libelle, "fr"));
const telecharger = (donnees: BlobPart, type: string, nom: string) => { const url = URL.createObjectURL(new Blob([donnees], { type })); const a = document.createElement("a"); a.href = url; a.download = nom; a.click(); URL.revokeObjectURL(url); };

export default function RapportSurMesure({ enregistres = [] }: { enregistres?: RapportEnregistre[] }) {
  const routeur = useRouter();
  const [jeu, setJeu] = useState<Jeu>("effectifs");
  const [dim, setDim] = useState<string>(alpha(JEUX.effectifs.dims)[0].code);
  const [champs, setChamps] = useState<string[]>(["effectif"]);
  const [calculs, setCalculs] = useState<ChampCalcule[]>([]);
  const [service, setService] = useState("");
  const [du, setDu] = useState("");
  const [au, setAu] = useState("");
  const [nom, setNom] = useState("");
  const [diffusion, setDiffusion] = useState<Diffusion>("moi");
  const [rapport, setRapport] = useState<RapportMesure | null>(null);
  const [message, setMessage] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);
  const [occupe, setOccupe] = useState(false);
  const def = JEUX[jeu];
  const sur = enregistres.filter((x) => x.mesures && x.mesures.length > 0);
  const titre = rapport ? `${rapport.colonnes.filter((c) => !c.calcule).map((c) => c.libelle).join(", ")} par ${rapport.libelleDimension.toLowerCase()}` : "";

  function changerJeu(j: Jeu) { setJeu(j); setDim(alpha(JEUX[j].dims)[0].code); setChamps([JEUX[j].mesures[0].code]); setCalculs([]); setRapport(null); }
  function basculer(code: string) {
    setRapport(null);
    setChamps((c) => (c.includes(code) ? c.filter((x) => x !== code) : c.length >= MAX_CHAMPS ? c : [...c, code]));
    setCalculs((l) => l.filter((x) => x.a !== code && x.b !== code));
  }
  const corps = (extra?: Record<string, unknown>) => ({ jeu, dimension: dim, mesures: champs, calculs, service: service || undefined, du: du || undefined, au: au || undefined, ...extra });
  async function lancer(d?: Record<string, unknown>) {
    setOccupe(true); setMessage(null);
    try {
      const r = await actionExecuterSurMesure(d ?? corps());
      if (r.statut === "session") { window.location.assign("/connexion"); return; }
      if (r.statut === "ok") { setRapport(r.rapport); return; }
      setMessage({ type: "erreur", texte: r.statut === "echec" ? Object.values(r.champs ?? {})[0] ?? r.message ?? "Rapport impossible." : "Oups, cette action n'est pas pour toi." });
    } catch { setMessage({ type: "erreur", texte: "Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie." }); }
    finally { setOccupe(false); }
  }
  function ouvrir(x: RapportEnregistre) {
    const j = x.jeu, m = x.mesures ?? [x.mesure];
    setJeu(j); setDim(x.dimension); setChamps(m); setCalculs((x.calculs ?? []) as ChampCalcule[]); setNom(x.nom);
    void lancer({ jeu: j, dimension: x.dimension, mesures: m, calculs: x.calculs ?? [], service: service || undefined, du: du || undefined, au: au || undefined });
  }
  async function sauver() {
    setOccupe(true); setMessage(null);
    try {
      const r = await actionEnregistrerSurMesure({ nom, jeu, dimension: dim, mesures: champs, calculs, diffusion });
      if (r.statut === "ok") { setMessage({ type: "succes", texte: "Rapport enregistré : il apparaît dans « Mes rapports sur mesure »." }); setNom(""); routeur.refresh(); }
      else if (r.statut === "echec") setMessage({ type: "erreur", texte: r.champs?.nom ?? Object.values(r.champs ?? {})[0] ?? r.message ?? "Rapport non enregistré." });
      else setMessage({ type: "erreur", texte: "Oups, cette action n'est pas pour toi." });
    } catch { setMessage({ type: "erreur", texte: "Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie." }); }
    finally { setOccupe(false); }
  }
  async function retirer(id: string) {
    setOccupe(true);
    try { const r = await actionSupprimerRapport(id); if (r.statut === "ok") routeur.refresh(); else setMessage({ type: "erreur", texte: "Le rapport n'a pas pu être retiré." }); }
    catch { setMessage({ type: "erreur", texte: "Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie." }); }
    finally { setOccupe(false); }
  }
  function xlsx() {
    if (!rapport) return;
    telecharger(classeurXlsx({ titre, perimetre: rapport.perimetre, libelleDimension: rapport.libelleDimension, libelleEffectif: rapport.libelleEffectif ?? "Nombre de personnes", colonnes: rapport.colonnes, lignes: rapport.lignes, total: rapport.total }) as BlobPart,
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", `rapport-sur-mesure-${jeu}-${dim}.xlsx`);
  }
  const libChamp = (code: string) => def.mesures.find((m) => m.code === code)?.libelle ?? code;
  const ajouterCalcul = () => setCalculs((l) => [...l, { libelle: "", operation: "rapport", a: champs[0], b: champs[1] }]);
  const majCalcul = (i: number, p: Partial<ChampCalcule>) => { setRapport(null); setCalculs((l) => l.map((x, k) => (k === i ? { ...x, ...p } : x))); };

  return (
    <Carte as="section" aria-labelledby="h-sur-mesure" className={s.pile}>
      <h2 id="h-sur-mesure">Rapport sur mesure</h2>
      <p className="legende">Choisis tes champs, ajoute si besoin un champ calculé, puis décide qui peut voir ton rapport. Les groupes de moins de 5 personnes ne sont jamais montrés seuls.</p>

      {sur.length > 0 && (
        <section aria-labelledby="h-mes-rapports">
          <h3 id="h-mes-rapports">Mes rapports sur mesure</h3>
          <ul>
            {sur.map((x) => (
              <li key={x.id}>
                <Bouton type="button" variante="discret" compact disabled={occupe} onClick={() => ouvrir(x)}>{x.nom}</Bouton>{" "}
                <span className="legende">{DIFFUSIONS.find((d) => d.code === x.diffusion)?.libelle ?? "Tout le service RH"}{x.mien ? "" : " · créé par une autre personne"}</span>{" "}
                {x.mien && <Bouton type="button" variante="discret" compact disabled={occupe} aria-label={`Retirer le rapport ${x.nom}`} onClick={() => retirer(x.id)}>Retirer</Bouton>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className={`${s.formulaire} ${s.constructeurRapport}`}>
        <Selecteur id="sm-jeu" libelle="Données" value={jeu} onChange={(e) => changerJeu(e.target.value as Jeu)}>
          {(Object.keys(JEUX) as Jeu[]).sort((a, b) => JEUX[a].libelle.localeCompare(JEUX[b].libelle, "fr")).map((j) => <option key={j} value={j}>{JEUX[j].libelle}</option>)}
        </Selecteur>
        <Selecteur id="sm-dim" libelle="Regrouper par" value={dim} onChange={(e) => { setDim(e.target.value); setRapport(null); }}>
          {alpha(def.dims).map((d) => <option key={d.code} value={d.code}>{d.libelle}</option>)}
        </Selecteur>
        <Selecteur id="sm-service" libelle="Service (filtre)" value={service} onChange={(e) => { setService(e.target.value); setRapport(null); }}>
          <option value="">Toute l&apos;entreprise</option>
          {alpha(DIRECTIONS).map((d) => <option key={d.code} value={d.code}>{d.libelle}</option>)}
        </Selecteur>
        {jeu === "recrutement" && (
          <>
            <Champ id="sm-du" libelle="Candidatures reçues du (facultatif)" type="date" value={du} onChange={(e) => { setDu(e.target.value); setRapport(null); }} />
            <Champ id="sm-au" libelle="au (facultatif)" type="date" value={au} onChange={(e) => { setAu(e.target.value); setRapport(null); }} />
          </>
        )}
      </div>

      <GroupeChoix legende={`Champs à afficher (jusqu'à ${MAX_CHAMPS})`}>
        {alpha(def.mesures).map((m) => <Choix key={m.code} checked={champs.includes(m.code)} disabled={!champs.includes(m.code) && champs.length >= MAX_CHAMPS} onChange={() => basculer(m.code)}>{m.libelle} ({m.unite})</Choix>)}
      </GroupeChoix>

      <section aria-labelledby="h-calcules">
        <h3 id="h-calcules">Champs calculés</h3>
        {calculs.map((c, i) => (
          <div key={i} className={`${s.formulaire} ${s.constructeurRapport}`}>
            <Champ id={`sm-c-nom-${i}`} libelle="Nom du champ" value={c.libelle} onChange={(e) => majCalcul(i, { libelle: e.target.value })} />
            <Selecteur id={`sm-c-op-${i}`} libelle="Opération" value={c.operation} onChange={(e) => majCalcul(i, { operation: e.target.value as ChampCalcule["operation"] })}>
              {OPERATIONS.map((o) => <option key={o.code} value={o.code}>{o.libelle}</option>)}
            </Selecteur>
            <Selecteur id={`sm-c-a-${i}`} libelle="A" value={c.a} onChange={(e) => majCalcul(i, { a: e.target.value })}>{champs.map((m) => <option key={m} value={m}>{libChamp(m)}</option>)}</Selecteur>
            <Selecteur id={`sm-c-b-${i}`} libelle="B" value={c.b} onChange={(e) => majCalcul(i, { b: e.target.value })}>{champs.map((m) => <option key={m} value={m}>{libChamp(m)}</option>)}</Selecteur>
            <div className={s.actions}><Bouton type="button" variante="discret" compact onClick={() => { setRapport(null); setCalculs((l) => l.filter((_, k) => k !== i)); }}>Retirer ce champ calculé</Bouton></div>
          </div>
        ))}
        {calculs.length < MAX_CALCULS && champs.length >= 2 && <div className={s.actions}><Bouton type="button" variante="secondaire" compact onClick={ajouterCalcul}>Ajouter un champ calculé</Bouton></div>}
        {champs.length < 2 && <p className="legende">Choisis au moins deux champs pour pouvoir les combiner.</p>}
      </section>

      <div className={s.actions}><Bouton type="button" enCours={occupe} disabled={champs.length === 0} onClick={() => lancer()}>Afficher le rapport</Bouton></div>
      {message && <Banniere statut={message.type === "succes" ? "succes" : "erreur"}><p>{message.texte}</p></Banniere>}

      {rapport && (
        <div className={s.pile}>
          <div className={s.defilementRapport}><table className={s.tableauRapport}>
            <caption>{titre}{rapport.perimetre && <span className="legende">{rapport.perimetre}</span>}</caption>
            <thead><tr><th scope="col">{rapport.libelleDimension}</th>{rapport.colonnes.map((c) => <th key={c.code} scope="col">{c.libelle}{c.calcule ? " (calculé)" : ""}</th>)}<th scope="col">{rapport.libelleEffectif?.replace("Nombre de ", "").replace(/^./, (x) => x.toUpperCase()) ?? "Personnes"}</th></tr></thead>
            <tbody>
              {rapport.lignes.map((l) => <tr key={l.libelle}><th scope="row">{l.libelle}</th>{l.valeurs.map((v, k) => <td key={k}>{fmt(v, rapport.colonnes[k].unite)}</td>)}<td>{l.effectif}</td></tr>)}
              <tr className={s.ligneTotalRapport}><th scope="row">Total</th>{rapport.total.valeurs.map((v, k) => <td key={k}>{fmt(v, rapport.colonnes[k].unite)}</td>)}<td>{rapport.total.effectif}</td></tr>
            </tbody>
          </table></div>
          <p className="legende">« n.d. » : non disponible (groupe de moins de 5 personnes, ou calcul impossible).{rapport.masques > 0 ? ` ${rapport.masques} personne${rapport.masques > 1 ? "s" : ""} dans des groupes trop petits ne ${rapport.masques > 1 ? "sont" : "est"} pas montrée${rapport.masques > 1 ? "s" : ""}.` : ""}</p>
          <div className={s.actions}>
            <Bouton type="button" onClick={xlsx}>Télécharger en Excel</Bouton>
            <Bouton type="button" variante="secondaire" onClick={() => telecharger(csvSurMesure(rapport, titre), "text/csv;charset=utf-8", `rapport-sur-mesure-${jeu}-${dim}.csv`)}>Télécharger en CSV</Bouton>
          </div>
          <div className={s.formulaire}>
            <Champ id="sm-nom" libelle="Nom pour enregistrer ce rapport" value={nom} onChange={(e) => setNom(e.target.value)} />
            <Selecteur id="sm-diff" libelle="Qui peut le voir ?" aide={DIFFUSIONS.find((d) => d.code === diffusion)?.aide} value={diffusion} onChange={(e) => setDiffusion(e.target.value as Diffusion)}>
              {DIFFUSIONS.map((d) => <option key={d.code} value={d.code}>{d.libelle}</option>)}
            </Selecteur>
            <div className={s.actions}><Bouton type="button" variante="secondaire" enCours={occupe} disabled={nom.trim().length < 3} onClick={sauver}>Enregistrer ce rapport</Bouton></div>
          </div>
        </div>
      )}
    </Carte>
  );
}
