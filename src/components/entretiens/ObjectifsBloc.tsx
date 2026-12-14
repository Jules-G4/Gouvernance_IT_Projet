"use client";
/**
 * Objectifs du dernier entretien annuel signé et 3 derniers entretiens (RG-ENT-15, 17) : sur la fiche collaborateur et dans « Mes entretiens ».
 * Statut et commentaire modifiables par l'évalué et l'évaluateur d'origine SEULEMENT (C1) ; les autres lisent. Aucun potentiel ni case 9-box (C3).
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { actionDeciderAvancement, actionMajAvancement, actionMajObjectif } from "@/app/(app)/entretiens/actions";
import { Banniere, Bouton, Champ, EtatVide, Selecteur } from "@/components/ui/base";
import type { BlocEntretiensFiche, ObjectifSuivi } from "@/lib/entretiens/objectifs";
import { dateFr, FLECHE, LIBELLE_OBJECTIF, NIVEAUX_QUALITATIF, STATUTS_OBJECTIF, type StatutObjectif } from "@/lib/entretiens/regles";
import { dateHeure } from "@/lib/format";
import s from "./entretiens.module.css";

const MSG = "Oups, ça n'a pas marché : rien n'a été modifié.";
const LIBELLE_ACTION: Record<string, string> = { propose: "proposé", valide: "validé", refuse: "refusé", direct: "saisi" };

/** Avancement d'un objectif (E-02a, RG-ENT-40, 41) : barre de %, mise à jour par l'évalué, validation par l'évaluateur. */
function Avancement({ o, role, modifiable }: { o: ObjectifSuivi; role: "evalue" | "evaluateur" | "lecture"; modifiable: boolean }) {
  const routeur = useRouter();
  const m = o.mesure;
  const prop = o.proposition;
  const [ouvert, setOuvert] = useState(false);
  const [realise, setRealise] = useState(m.realise === null ? "" : String(m.realise));
  const [faites, setFaites] = useState<number[]>(o.etapes.filter((e) => e.faite).map((e) => e.rang));
  const [niveau, setNiveau] = useState(String(m.pct <= 100 && [0, 25, 50, 75, 100].includes(m.pct) ? m.pct : 0));
  const [com, setCom] = useState("");
  const [refus, setRefus] = useState(false);
  const [motif, setMotif] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const peutSaisir = modifiable && (role === "evaluateur" || m.mode !== "qualitatif");
  async function envoyer() {
    setMsg(null);
    try {
      const r = await actionMajAvancement(o.id, { realise, etapesFaites: faites, niveau, commentaire: com });
      if (r.statut === "ok") { setMsg({ ok: true, t: "enAttente" in r && r.enAttente ? "Envoyé : en attente de validation par ton manager." : "Avancement enregistré." }); setOuvert(false); routeur.refresh(); }
      else setMsg({ ok: false, t: "message" in r && r.message ? r.message : MSG });
    } catch { setMsg({ ok: false, t: MSG }); }
  }
  async function decider(decision: "valide" | "refuse") {
    setMsg(null);
    try {
      const r = await actionDeciderAvancement(o.id, decision, motif);
      if (r.statut === "ok") { setMsg({ ok: true, t: decision === "valide" ? "Mise à jour validée." : "Mise à jour refusée." }); setRefus(false); routeur.refresh(); }
      else setMsg({ ok: false, t: "message" in r && r.message ? r.message : MSG });
    } catch { setMsg({ ok: false, t: MSG }); }
  }
  const detail = m.mode === "chiffre" ? (m.sens === "reduire" ? `${m.realise ?? m.depart ?? 0} (de ${m.depart ?? "—"} vers ${m.cible ?? "—"}) ${m.unite ?? ""}` : `${m.realise ?? 0} sur ${m.cible ?? "—"} ${m.unite ?? ""}`).trim()
    : m.mode === "etapes" ? `${o.etapes.filter((e) => e.faite).length} étape${o.etapes.filter((e) => e.faite).length > 1 ? "s" : ""} sur ${o.etapes.length}`
    : m.commentaire ? m.commentaire : "Avancement estimé par ton manager";
  return (
    <div className={s.pile}>
      <div className={s.avancementLigne}>
        <div className={s.avancementBarre} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(m.pct, 100)} aria-label={`Avancement de l'objectif ${o.intitule}`}>
          <div style={{ width: `${Math.min(m.pct, 100)}%` }} />
        </div>
        <strong>{`${m.pct} %`}</strong>
        <span className={s.meta}>{`${m.modeLibelle} · ${detail}`}</span>
      </div>
      {m.depasse && <p className={s.meta}><strong>Objectif dépassé</strong>{o.repereRh ? " · à reconnaître lors de la revue RH" : ""}</p>}
      {prop && role !== "evaluateur" && <p className={s.meta}>{`En attente de validation par ton manager${prop.pct !== null ? ` : ${prop.pct} % proposé` : ""}.`}</p>}
      {prop && role === "evaluateur" && (
        <div className={s.propositionAttente}>
          <p><strong>{prop.auteur}</strong>{` propose ${prop.pct !== null ? `${prop.pct} %` : "une mise à jour"}${prop.commentaire ? ` : « ${prop.commentaire} »` : ""}.`}</p>
          {refus ? (
            <div className={s.actions}>
              <Champ id={`motif-${o.id}`} libelle="Motif du refus" maxLength={500} value={motif} onChange={(x) => setMotif(x.target.value)} />
              <Bouton variante="secondaire" compact onClick={() => decider("refuse")}>Confirmer le refus</Bouton>
              <Bouton variante="discret" compact onClick={() => setRefus(false)}>Annuler</Bouton>
            </div>
          ) : (
            <div className={s.actions}>
              <Bouton compact onClick={() => decider("valide")}>Valider</Bouton>
              <Bouton variante="secondaire" compact onClick={() => setRefus(true)}>Refuser</Bouton>
            </div>
          )}
        </div>
      )}
      {peutSaisir && (ouvert ? (
        <div className={s.pile}>
          {m.mode === "chiffre" && <Champ id={`realise-${o.id}`} libelle={m.sens === "reduire" ? `Valeur actuelle (${m.unite ?? ""}), de ${m.depart ?? "—"} vers ${m.cible ?? "—"}` : `Réalisé (${m.unite ?? ""}) sur ${m.cible ?? "—"}`} type="number" min={0} step="any" value={realise} onChange={(x) => setRealise(x.target.value)} />}
          {m.mode === "etapes" && (
            <fieldset className={s.pile}><legend>Étapes réalisées</legend>
              {o.etapes.map((e) => (
                <label key={e.rang} className={s.caseEtape}><input type="checkbox" checked={faites.includes(e.rang)} onChange={(x) => setFaites((l) => (x.target.checked ? [...l, e.rang] : l.filter((n) => n !== e.rang)))} /> {e.intitule}</label>
              ))}
            </fieldset>
          )}
          {m.mode === "qualitatif" && (
            <Selecteur id={`niveau-${o.id}`} libelle="Avancement" largeur="auto" value={niveau} onChange={(x) => setNiveau(x.target.value)}>
              {NIVEAUX_QUALITATIF.map((n) => <option key={n} value={n}>{n} %</option>)}
            </Selecteur>
          )}
          <Champ id={`com-av-${o.id}`} libelle={m.mode === "qualitatif" ? "Commentaire (obligatoire)" : "Commentaire (facultatif)"} maxLength={500} value={com} onChange={(x) => setCom(x.target.value)} />
          <p className="legende">N&apos;écris rien sur ta santé, ta famille ou tes opinions.</p>
          <div className={s.actions}>
            <Bouton compact onClick={envoyer}>{role === "evaluateur" ? "Enregistrer l'avancement" : "Envoyer à mon manager"}</Bouton>
            <Bouton variante="discret" compact onClick={() => setOuvert(false)}>Annuler</Bouton>
          </div>
        </div>
      ) : <div><Bouton variante="secondaire" compact aria-label={`Mettre à jour l'avancement de ${o.intitule}`} onClick={() => setOuvert(true)}>Mettre à jour</Bouton></div>)}
      {msg && <Banniere statut={msg.ok ? "succes" : "erreur"}><p>{msg.t}</p></Banniere>}
      {o.historiqueAvancement.length > 0 && (
        <details>
          <summary>Historique de l&apos;avancement ({o.historiqueAvancement.length})</summary>
          <ul className={s.liste}>{o.historiqueAvancement.map((h, i) => <li key={i}>{dateHeure(h.date)} — {h.auteur} : {LIBELLE_ACTION[h.action] ?? h.action}, {h.ancien} % → {h.nouveau} %{h.motif ? ` (${h.motif})` : ""}</li>)}</ul>
        </details>
      )}
    </div>
  );
}

function Objectif({ o, modifiable, role }: { o: ObjectifSuivi; modifiable: boolean; role: "evalue" | "evaluateur" | "lecture" }) {
  const routeur = useRouter();
  const [statut, setStatut] = useState<StatutObjectif>(o.statut);
  const [commentaire, setCommentaire] = useState(o.commentaire ?? "");
  const [message, setMessage] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  async function enregistrer() {
    setMessage(null); setErreur(null);
    try {
      const r = await actionMajObjectif(o.id, statut, commentaire);
      if (r.statut === "ok") { setMessage("Enregistré."); routeur.refresh(); }
      else setErreur("message" in r && r.message ? r.message : "Oups, ça n'a pas marché : rien n'a été modifié.");
    } catch { setErreur("Oups, ça n'a pas marché : rien n'a été modifié."); }
  }
  return (
    <li className={`${s.ligneObjectif} ${s.objectifLecture}`}>
      <p className={s.titreObjectif}><strong>{o.intitule}</strong> — {o.poids} %</p>
      <p className={s.meta}>Indicateur : {o.indicateur || "—"} · Échéance : {dateFr(o.echeance)}{o.enRetard ? <span className={s.retard}> · En retard</span> : null}</p>
      <Avancement o={o} role={role} modifiable={modifiable} />
      {modifiable ? (
        <div className={s.actions}>
          <Selecteur id={`statut-objectif-${o.id}`} libelle={`Statut de l'objectif ${o.intitule}`} libelleMasque largeur="auto" value={statut} onChange={(x) => setStatut(x.target.value as StatutObjectif)}>
            {STATUTS_OBJECTIF.map((v) => <option key={v} value={v}>{LIBELLE_OBJECTIF[v]}</option>)}
          </Selecteur>
          <Champ id={`commentaire-objectif-${o.id}`} libelle={`Commentaire sur l'objectif ${o.intitule}`} libelleMasque largeur="plein" maxLength={500} value={commentaire} onChange={(x) => setCommentaire(x.target.value)} />
          <Bouton variante="secondaire" compact onClick={enregistrer}>Enregistrer</Bouton>
        </div>
      ) : <p className={s.meta}>Statut : <strong>{o.statutLibelle}</strong>{o.commentaire ? ` — ${o.commentaire}` : ""}</p>}
      {message && <Banniere statut="succes"><p>{message}</p></Banniere>}
      {erreur && <Banniere statut="erreur"><p>{erreur}</p></Banniere>}
      {o.majLe && <p className="legende">Dernière mise à jour : {dateHeure(o.majLe)}</p>}
      {o.historique.length > 0 && (
        <details>
          <summary>Historique des mises à jour ({o.historique.length})</summary>
          <ul className={s.liste}>{o.historique.map((h, i) => <li key={i}>{dateHeure(h.date)} — {h.auteur} : {h.ancien} → {h.nouveau}{h.commentaire ? ` (${h.commentaire})` : ""}</li>)}</ul>
        </details>
      )}
    </li>
  );
}

export default function ObjectifsBloc({ bloc, titre = "Objectifs en cours" }: { bloc: BlocEntretiensFiche; titre?: string }) {
  const ob = bloc.objectifs;
  return (
    <section className={s.pile} aria-labelledby="titre-objectifs">
      <h2 id="titre-objectifs">{titre}</h2>
      {!ob ? <EtatVide titre="Aucun objectif fixé." /> : (
        <>
          <p className={s.meta}>Fixés lors de l&apos;entretien « {ob.campagne} », signé le {dateFr(ob.signeLe)}.</p>
          <ul className={s.cartes}>{ob.liste.map((o) => <Objectif key={o.id} o={o} modifiable={ob.peutMettreAJour} role={ob.role} />)}</ul>
        </>
      )}
      <h3>Derniers entretiens annuels</h3>
      {bloc.historique.length === 0 ? <EtatVide titre="Aucun entretien signé." /> : (
        <ul className={s.liste}>
          {bloc.historique.map((h) => (
            <li key={h.entretienId}>{h.campagne} — signé le {dateFr(h.signeLe)} — <strong>{h.evaluation ?? "—"}</strong> {h.evolution ? <span aria-label={h.evolution === "hausse" ? "en hausse" : h.evolution === "baisse" ? "en baisse" : "stable"}>{FLECHE[h.evolution]}</span> : null}
              {" "}<a href={`/entretiens/${h.entretienId}/pdf`} download>PDF</a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
