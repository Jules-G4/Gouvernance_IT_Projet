"use client";
/**
 * Entretien en panneau latéral (RG-ENT-05 à 10) : formulaire à 5 sections, rempli par l'évaluateur (sections 1, 2, 3, 5) et complété par la
 * personne évaluée (sections 1 et 4, commentaires). Les droits affichés viennent du SERVEUR (droits) ; masquer un bouton ne protège rien :
 * chaque action est recontrôlée côté serveur. Textes affichés comme du texte (aucun HTML interprété).
 */
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { actionEnregistrer, actionEntretien, actionFinaliser, actionSoumettre, actionVu } from "@/app/(app)/entretiens/actions";
import { Bouton } from "@/components/ui/base";
import type { EntretienVue } from "@/lib/entretiens/entretien";
import { dateFr, FICTIF_BANDEAU, NIVEAUX } from "@/lib/entretiens/regles";
import { dateHeure } from "@/lib/format";
import s from "@/components/recrutement/recrutement.module.css";
import c from "./entretiens.module.css";

interface Ligne { intitule: string; indicateur: string; echeance: string; poids: string }
const MSG_ERREUR = "Oups, ça n'a pas marché : rien n'a été modifié. Vérifie ta connexion, puis réessaie.";

export default function PanneauEntretien({ id, onFermer }: { id: string; onFermer: () => void }) {
  const idTitre = useId();
  const routeur = useRouter();
  const refPanneau = useRef<HTMLDivElement>(null);
  const [e, setE] = useState<EntretienVue | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [bilanEvaluateur, setBilanEvaluateur] = useState("");
  const [bilanEvalue, setBilanEvalue] = useState("");
  const [souhaits, setSouhaits] = useState({ mobilite: "", formation: "", evolution: "" });
  const [actions, setActions] = useState("");
  const [globale, setGlobale] = useState("");
  const [notes, setNotes] = useState<Record<number, { note: string; commentaire: string }>>({});
  const [objectifs, setObjectifs] = useState<Ligne[]>([]);
  const [commentaire, setCommentaire] = useState("");
  const [accord, setAccord] = useState("");

  const charger = useCallback(async () => {
    try {
      const r = await actionEntretien(id);
      if (r.statut !== "ok") { setErreur(r.statut === "refuse" ? "Oups, cette page n'est pas pour toi." : MSG_ERREUR); return; }
      const x = r.entretien;
      setE(x); setErreur(null);
      setBilanEvaluateur(x.bilanEvaluateur ?? ""); setBilanEvalue(x.bilanEvalue ?? "");
      setSouhaits({ mobilite: x.souhaitMobilite ?? "", formation: x.souhaitFormation ?? "", evolution: x.souhaitEvolution ?? "" });
      setActions(x.actionsFormation ?? ""); setGlobale(x.evaluationGlobale ? String(x.evaluationGlobale) : "");
      setNotes(Object.fromEntries(x.competences.map((k) => [k.rang, { note: k.note ? String(k.note) : "", commentaire: k.commentaire ?? "" }])));
      setObjectifs(x.objectifs.map((o) => ({ intitule: o.intitule, indicateur: o.indicateur ?? "", echeance: o.echeance ?? "", poids: String(o.poids) })));
      setCommentaire(x.commentaireEvalue ?? ""); setAccord(x.accordEvalue ?? "");
    } catch { setErreur(MSG_ERREUR); }
  }, [id]);
  useEffect(() => { charger(); }, [charger]);
  useEffect(() => {
    const precedent = document.activeElement as HTMLElement | null;
    refPanneau.current?.focus();
    const touche = (ev: KeyboardEvent) => { if (ev.key === "Escape") onFermer(); };
    document.addEventListener("keydown", touche);
    return () => { document.removeEventListener("keydown", touche); precedent?.focus?.(); };
  }, [onFermer]);

  const sansParcours = e && e.campagne.type !== "parcours";
  const total = objectifs.reduce((n, o) => n + (Number(o.poids) || 0), 0);

  function saisie(): Record<string, unknown> {
    if (!e) return {};
    if (e.role === "evaluateur") {
      return {
        bilan_evaluateur: bilanEvaluateur,
        ...(sansParcours
          ? {
              evaluation_globale: globale === "" ? null : Number(globale),
              competences: e.competences.map((k) => ({ rang: k.rang, note: notes[k.rang]?.note === "" ? null : Number(notes[k.rang]?.note), commentaire: notes[k.rang]?.commentaire ?? "" })),
              objectifs: objectifs.filter((o) => o.intitule.trim() !== "").map((o) => ({ intitule: o.intitule, indicateur: o.indicateur, echeance: o.echeance, poids: o.poids === "" ? 0 : Number(o.poids) })),
            }
          : { actions_formation: actions }),
      };
    }
    return {
      ...(e.droits.editerEvalue ? { bilan_evalue: bilanEvalue, souhait_mobilite: souhaits.mobilite, souhait_formation: souhaits.formation, souhait_evolution: souhaits.evolution } : {}),
      ...(e.droits.commenter ? { commentaire_evalue: commentaire, accord_evalue: accord === "" ? null : accord } : {}),
    };
  }

  async function agir(f: () => Promise<{ statut: string; message?: string } | { statut: string }>, ok: string, avecEnregistrement = false) {
    setOccupe(true); setErreur(null); setInfo(null);
    try {
      if (avecEnregistrement) {
        const r0 = await actionEnregistrer(id, saisie());
        if (r0.statut !== "ok") { setErreur(("message" in r0 && r0.message) || MSG_ERREUR); return; }
      }
      const r = await f();
      if (r.statut === "ok") { setInfo(ok); await charger(); routeur.refresh(); }
      else setErreur(("message" in r && r.message) || (r.statut === "refuse" ? "Oups, cette page n'est pas pour toi." : MSG_ERREUR));
    } catch { setErreur(MSG_ERREUR); } finally { setOccupe(false); }
  }
  const enregistrer = () => agir(() => actionEnregistrer(id, saisie()), "Enregistré.");
  const majObjectif = (i: number, k: keyof Ligne, v: string) => setObjectifs((l) => l.map((o, j) => (j === i ? { ...o, [k]: v } : o)));
  const lectureEvaluateur = e && !e.masque;

  return (
    <div className={s.voile} onClick={(ev) => { if (ev.target === ev.currentTarget) onFermer(); }}>
      <div ref={refPanneau} className={s.panneau} role="dialog" aria-modal="true" aria-labelledby={idTitre} tabIndex={-1} style={{ width: "min(760px, 100%)" }}>
        <div className={s.panneauEntete}>
          <div>
            <h2 id={idTitre}>{e ? `Entretien de ${e.evalue.nom}` : "Entretien"}</h2>
            {e && <p className={s.meta}>{e.campagne.typeLibelle} — {e.campagne.nom} · Statut : <strong>{e.statutLibelle}</strong>{e.enRetard ? <span className={c.retard}> · En retard</span> : null}</p>}
            {e && <p className={s.meta}>Évaluateur : {e.evaluateur.nom}{e.managerInactif ? ` · Manager : ${e.managerInactif} — inactif` : ""} · Clôture : {dateFr(e.campagne.dateCloture)}</p>}
          </div>
          <Bouton variante="secondaire" compact onClick={onFermer}>Fermer</Bouton>
        </div>
        <div aria-live="polite">
          {erreur && <p className={s.erreurChamp} role="alert">{erreur}</p>}
          {info && <p className={s.aide}>{info}</p>}
        </div>
        {!e && !erreur && <p>Je prépare l&apos;entretien…</p>}
        {e && (
          <>
            {e.droits.vu && <p className={s.avertissement}>Ton entretien est prêt à lire. Lis-le, ajoute si tu veux un commentaire, puis coche « Vu et pris connaissance » (cela ne vaut pas accord).</p>}
            {e.masque && <p className={s.aide}>Les évaluations de ton manager seront visibles dès qu&apos;il aura soumis l&apos;entretien. Tu peux déjà remplir ton bilan et tes souhaits.</p>}

            <section aria-labelledby="s1"><h3 id="s1">{sansParcours ? "1 — Bilan de l'année" : "1 — Bilan du parcours"}</h3>
              {lectureEvaluateur && (
                <div className={s.champ}>
                  <label className={s.libelle} htmlFor="bilan-evaluateur">Bilan de l&apos;évaluateur</label>
                  {e.droits.editerEvaluateur ? <textarea id="bilan-evaluateur" className={s.zone} value={bilanEvaluateur} maxLength={3000} onChange={(x) => setBilanEvaluateur(x.target.value)} /> : <p className={s.note}>{e.bilanEvaluateur || "—"}</p>}
                </div>
              )}
              <div className={s.champ}>
                <label className={s.libelle} htmlFor="bilan-evalue">Bilan de la personne évaluée</label>
                {e.droits.editerEvalue ? <textarea id="bilan-evalue" className={s.zone} value={bilanEvalue} maxLength={3000} onChange={(x) => setBilanEvalue(x.target.value)} /> : <p className={s.note}>{e.bilanEvalue || "—"}</p>}
              </div>
            </section>

            {sansParcours && !e.masque && (
              <section aria-labelledby="s2"><h3 id="s2">2 — Compétences</h3>
                {e.competences.length === 0 && <p className={s.aide}>Aucune compétence renseignée.</p>}
                {e.competences.map((k) => (
                  <div key={k.rang} className={s.champ}>
                    <label className={s.libelle} htmlFor={`note-${k.rang}`}>{k.competence}</label>
                    {e.droits.editerEvaluateur ? (
                      <div className={s.actions}>
                        <select id={`note-${k.rang}`} className={s.choix} style={{ width: "auto" }} value={notes[k.rang]?.note ?? ""} onChange={(x) => setNotes((n) => ({ ...n, [k.rang]: { ...n[k.rang], note: x.target.value } }))}>
                          <option value="">Note (1 à 5)</option>
                          {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
                        </select>
                        <input aria-label={`Commentaire sur ${k.competence}`} className={s.choix} style={{ flex: 1 }} maxLength={1000} value={notes[k.rang]?.commentaire ?? ""} onChange={(x) => setNotes((n) => ({ ...n, [k.rang]: { ...n[k.rang], commentaire: x.target.value } }))} />
                      </div>
                    ) : <p className={s.note}>{k.note ? `${k.note} / 5` : "Non noté"}{k.commentaire ? ` — ${k.commentaire}` : ""}</p>}
                  </div>
                ))}
              </section>
            )}

            {sansParcours && !e.masque && (
              <section aria-labelledby="s3"><h3 id="s3">3 — Objectifs pour l&apos;année suivante</h3>
                {e.droits.editerEvaluateur ? (
                  <>
                    <p className={s.aide}>3 à 5 objectifs ; la somme des poids doit faire exactement 100 % au moment de soumettre. Total actuel : <strong>{total} %</strong></p>
                    {objectifs.map((o, i) => (
                      <div key={i} className={c.ligneObjectif}>
                        <input aria-label={`Objectif ${i + 1} : intitulé`} placeholder="Intitulé" className={s.choix} maxLength={200} value={o.intitule} onChange={(x) => majObjectif(i, "intitule", x.target.value)} />
                        <input aria-label={`Objectif ${i + 1} : indicateur`} placeholder="Indicateur" className={s.choix} maxLength={200} value={o.indicateur} onChange={(x) => majObjectif(i, "indicateur", x.target.value)} />
                        <input aria-label={`Objectif ${i + 1} : échéance`} type="date" className={s.choix} value={o.echeance} onChange={(x) => majObjectif(i, "echeance", x.target.value)} />
                        <input aria-label={`Objectif ${i + 1} : poids en %`} type="number" min={0} max={100} step={1} className={s.choix} value={o.poids} onChange={(x) => majObjectif(i, "poids", x.target.value)} />
                        <Bouton variante="discret" compact onClick={() => setObjectifs((l) => l.filter((_, j) => j !== i))}>Retirer l&apos;objectif {i + 1}</Bouton>
                      </div>
                    ))}
                    {objectifs.length < 5 && <div><Bouton variante="secondaire" compact onClick={() => setObjectifs((l) => [...l, { intitule: "", indicateur: "", echeance: "", poids: "" }])}>Ajouter un objectif</Bouton></div>}
                  </>
                ) : e.objectifs.length === 0 ? <p className={s.aide}>Aucun objectif.</p> : (
                  <div className={c.defilant}>
                    <table className={s.tableauSimple}>
                      <caption className="sr-only">Objectifs</caption>
                      <thead><tr><th scope="col">Objectif</th><th scope="col">Indicateur</th><th scope="col">Échéance</th><th scope="col">Poids</th></tr></thead>
                      <tbody>{e.objectifs.map((o) => <tr key={o.id}><td>{o.intitule}</td><td>{o.indicateur}</td><td>{dateFr(o.echeance)}</td><td>{o.poids} %</td></tr>)}</tbody>
                    </table>
                  </div>
                )}
              </section>
            )}

            <section aria-labelledby="s4"><h3 id="s4">{sansParcours ? "4 — Souhaits d'évolution" : "2 — Souhaits d'évolution et de formation"}</h3>
              {([["mobilite", "Mobilité", e.souhaitMobilite], ["formation", "Formation souhaitée", e.souhaitFormation], ["evolution", "Évolution de poste", e.souhaitEvolution]] as const).map(([k, l, v]) => (
                <div key={k} className={s.champ}>
                  <label className={s.libelle} htmlFor={`souhait-${k}`}>{l}</label>
                  {e.droits.editerEvalue ? <input id={`souhait-${k}`} className={s.choix} maxLength={1000} value={souhaits[k]} onChange={(x) => setSouhaits((p) => ({ ...p, [k]: x.target.value }))} /> : <p className={s.note}>{v || "—"}</p>}
                </div>
              ))}
            </section>

            {!sansParcours && !e.masque && (
              <section aria-labelledby="s5p"><h3 id="s5p">3 — Actions de formation envisagées</h3>
                {e.droits.editerEvaluateur ? <textarea aria-labelledby="s5p" className={s.zone} maxLength={2000} value={actions} onChange={(x) => setActions(x.target.value)} /> : <p className={s.note}>{e.actionsFormation || "—"}</p>}
              </section>
            )}
            {sansParcours && !e.masque && (
              <section aria-labelledby="s5"><h3 id="s5">5 — Évaluation globale</h3>
                {e.droits.editerEvaluateur ? (
                  <select aria-labelledby="s5" className={s.choix} value={globale} onChange={(x) => setGlobale(x.target.value)}>
                    <option value="">Choisis une évaluation</option>
                    {NIVEAUX.map((n, i) => <option key={n} value={i + 1}>{n}</option>)}
                  </select>
                ) : <p className={s.note}><strong>{e.evaluationLibelle ?? "—"}</strong></p>}
              </section>
            )}

            {(e.statut === "soumis" || e.statut === "signe") && (
              <section aria-labelledby="sc"><h3 id="sc">Commentaire de la personne évaluée</h3>
                {e.droits.commenter ? (
                  <>
                    <textarea aria-labelledby="sc" className={s.zone} maxLength={2000} value={commentaire} onChange={(x) => setCommentaire(x.target.value)} />
                    <div className={s.actions} role="radiogroup" aria-label="Position (facultatif)">
                      {([["accord", "D'accord"], ["desaccord", "Pas d'accord"], ["", "Je ne m'exprime pas"]] as const).map(([v, l]) => (
                        <label key={v}><input type="radio" name="accord" checked={accord === v} onChange={() => setAccord(v)} /> {l}</label>
                      ))}
                    </div>
                  </>
                ) : <p className={s.note}>{e.commentaireEvalue || "—"}{e.accordEvalue ? ` (${e.accordEvalue === "accord" ? "d'accord" : "pas d'accord"})` : ""}</p>}
              </section>
            )}

            {(e.vuLe || e.finaliseLe) && (
              <p className={s.meta}>
                {e.vuLe ? `Vu et pris connaissance le ${dateHeure(e.vuLe)}. ` : ""}{e.finaliseLe ? `Finalisé le ${dateHeure(e.finaliseLe)}.` : ""}
              </p>
            )}

            <div className={s.actions}>
              {(e.droits.editerEvaluateur || e.droits.editerEvalue) && <Bouton variante="secondaire" disabled={occupe} onClick={enregistrer}>Enregistrer</Bouton>}
              {e.droits.soumettre && <Bouton disabled={occupe} onClick={() => agir(() => actionSoumettre(id), "Entretien soumis : la personne évaluée est notifiée.", true)}>Soumettre</Bouton>}
              {e.droits.vu && <Bouton disabled={occupe} onClick={() => agir(() => actionVu(id), "Prise de connaissance enregistrée.", true)}>Vu et pris connaissance</Bouton>}
              {e.droits.finaliser && <Bouton disabled={occupe} onClick={() => agir(() => actionFinaliser(id), "Entretien finalisé et signé.")}>Finalisé</Bouton>}
              {e.droits.pdf && <a className={s.lienPdf} href={`/entretiens/${id}/pdf`} download>Télécharger le PDF</a>}
            </div>
            {e.droits.pdf && <p className={s.aide}>{FICTIF_BANDEAU}</p>}
          </>
        )}
      </div>
    </div>
  );
}
