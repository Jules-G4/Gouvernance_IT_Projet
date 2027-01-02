"use client";
/**
 * Objectifs du dernier entretien annuel signé et 3 derniers entretiens (RG-ENT-15, 17) : sur la fiche collaborateur et dans « Mes entretiens ».
 * Statut et commentaire modifiables par l'évalué et l'évaluateur d'origine SEULEMENT (C1) ; les autres lisent. Aucun potentiel ni case 9-box (C3).
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { actionDeciderAvancement, actionMajAvancement, actionMajObjectif } from "@/app/(app)/entretiens/actions";
import { Badge, Banniere, Bouton, Champ, EtatVide, LienBouton, Selecteur, ZoneTexte } from "@/components/ui/base";
import { Icone } from "@/components/ui/Icone";
import type { BlocEntretiensFiche, ObjectifSuivi } from "@/lib/entretiens/objectifs";
import { dateFr, FLECHE, LIBELLE_OBJECTIF, NIVEAUX_QUALITATIF, STATUTS_OBJECTIF, type StatutObjectif } from "@/lib/entretiens/regles";
import { dateHeure } from "@/lib/format";
import s from "./entretiens.module.css";

const MSG = "Oups, ça n'a pas marché : rien n'a été modifié.";
const LIBELLE_ACTION: Record<string, string> = { propose: "proposée", valide: "validée", refuse: "refusée", direct: "saisie" };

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
  const fr = (v: number | null | undefined) => (v === null || v === undefined ? v : String(v).replace(".", ","));
  const detail = m.mode === "chiffre" ? (m.sens === "reduire" ? `${fr(m.realise ?? m.depart ?? 0)} (de ${fr(m.depart) ?? "—"} vers ${fr(m.cible) ?? "—"}) ${m.unite ?? ""}` : `${fr(m.realise ?? 0)} sur ${fr(m.cible) ?? "—"} ${m.unite ?? ""}`).trim()
    : m.mode === "etapes" ? `${o.etapes.filter((e) => e.faite).length} étape${o.etapes.filter((e) => e.faite).length > 1 ? "s" : ""} sur ${o.etapes.length}`
    : m.commentaire ? m.commentaire : "Avancement estimé par ton manager";
  return (
    <div className={s.pile}>
      <div className={s.avancementBloc}>
        <div className={s.avancementTete}>
          <strong className={s.avancementPct}>{`${m.pct} %`}</strong>
          <span className={s.meta}>{`${m.modeLibelle} · ${detail}`}</span>
        </div>
        <div className={s.avancementBarre} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(m.pct, 100)} aria-label={`Avancement de l'objectif ${o.intitule}`}>
          <div style={{ width: `${Math.min(m.pct, 100)}%` }} />
        </div>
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
  const historique = [
    ...o.historiqueAvancement.map((h) => ({ date: h.date, type: "Avancement" as const, auteur: h.auteur, changement: `${h.ancien} % → ${h.nouveau} %`, note: [LIBELLE_ACTION[h.action] ? `Mise à jour ${LIBELLE_ACTION[h.action]}` : "", h.motif ?? ""].filter(Boolean).join(" · ") })),
    ...o.historique.map((h) => ({ date: h.date, type: "Statut" as const, auteur: h.auteur, changement: `${h.ancien} → ${h.nouveau}`, note: h.commentaire ?? "" })),
  ].sort((x, y) => y.date.localeCompare(x.date));
  return (
    <li className={s.carteObjectif} data-testid="objectif">
      <header className={s.enteteObjectif}>
        <h4 className={s.titreObjectif}>{o.intitule}</h4>
        <span className={s.badgesObjectif}>
          <Badge statut="neutre" icone={null}>Poids {o.poids} %</Badge>
          {o.enRetard ? <Badge statut="erreur">En retard · {dateFr(o.echeance)}</Badge> : <Badge statut="neutre" icone={null}>Échéance {dateFr(o.echeance)}</Badge>}
        </span>
      </header>
      {o.indicateur && <p className={s.meta}>Indicateur : {o.indicateur}</p>}
      <Avancement o={o} role={role} modifiable={modifiable} />
      {modifiable ? (
        <div className={s.suiviPanneau}>
          <p className={s.suiviTitre}>Suivi de l&apos;objectif</p>
          <div className={s.actions}>
            <Selecteur ordreFixe id={`statut-objectif-${o.id}`} libelle={`Statut de l'objectif ${o.intitule}`} libelleMasque largeur="auto" value={statut} onChange={(x) => setStatut(x.target.value as StatutObjectif)}>
              {STATUTS_OBJECTIF.map((v) => <option key={v} value={v}>{LIBELLE_OBJECTIF[v]}</option>)}
            </Selecteur>
            <ZoneTexte id={`commentaire-objectif-${o.id}`} libelle={`Commentaire sur l'objectif ${o.intitule}`} libelleMasque largeur="plein" maxLength={500} placeholder="Un mot sur l'avancement (facultatif)" value={commentaire} onChange={(x) => setCommentaire(x.target.value)} rows={2} />
            <Bouton variante="secondaire" compact onClick={enregistrer}>Enregistrer</Bouton>
          </div>
        </div>
      ) : (
        <div className={s.statutLecture}>
          <span className={s.statutLigne}>
            <span className="legende">Statut</span>
            <Badge statut={o.statut === "atteint" ? "succes" : o.statut === "non_atteint" ? "erreur" : "neutre"} icone={null}>{o.statutLibelle}</Badge>
          </span>
          {o.commentaire && <p className={s.commentaireStatut}>{o.commentaire}</p>}
        </div>
      )}
      {message && <Banniere statut="succes"><p>{message}</p></Banniere>}
      {erreur && <Banniere statut="erreur"><p>{erreur}</p></Banniere>}
      <footer className={s.pieObjectif}>
        {o.majLe ? <span className="legende">Mis à jour le <time className={s.dateInsecable}>{dateHeure(o.majLe)}</time></span> : <span className="legende">Pas encore de mise à jour</span>}
        {historique.length > 0 && (
          <details className={s.historiqueObjectif}>
            <summary className={s.boutonHistorique}>Historique <span className={s.compteHistorique} aria-label={`${historique.length} mise${historique.length > 1 ? "s" : ""} à jour`}>{historique.length}</span></summary>
            <ol className={s.chrono} aria-label={`Historique de l'objectif ${o.intitule}`}>
              {historique.map((h, i) => (
                <li key={i} className={s.chronoLigne}>
                  <span className={s.chronoPoint} aria-hidden="true" />
                  <div className={s.chronoContenu}>
                    <span className={s.chronoTete}><Badge statut={h.type === "Avancement" ? "info" : "neutre"} icone={null}>{h.type}</Badge><strong>{h.changement}</strong></span>
                    <span className="legende">{dateHeure(h.date)} · {h.auteur}</span>
                    {h.note && <span className={s.meta}>{h.note}</span>}
                  </div>
                </li>
              ))}
            </ol>
          </details>
        )}
      </footer>
    </li>
  );
}

/** `lectureSeule` : sur la fiche d'une personne, on lit seulement, sauf pour l'évaluateur, qui met à jour le statut et l'avancement depuis la fiche (CDC §8.4, 8e passe) ; la mise à jour se fait dans « Mes objectifs » (lien affiché à la personne concernée, ou à son évaluateur vers le suivi d'équipe). */
export default function ObjectifsBloc({ bloc, titre = "Objectifs en cours", lectureSeule = false, vueCollaborateur = false }: { bloc: BlocEntretiensFiche; titre?: string; lectureSeule?: boolean; vueCollaborateur?: boolean }) {
  const ob = bloc.objectifs;
  return (
    <section className={s.pile} aria-labelledby="titre-objectifs">
      <div className={s.enteteBloc}>
        <h2 id="titre-objectifs">{titre}</h2>
        {/* RG-ENT-28 : « Mes objectifs » n'existe qu'en vue Collaborateur ; ailleurs le lien serait refusé, donc il n'est pas affiché. */}
        {lectureSeule && ob?.peutMettreAJour && ob.role === "evalue" && vueCollaborateur && (
          <LienBouton href="/entretiens?onglet=mes" variante="principal" compact>Mettre à jour mes objectifs</LienBouton>
        )}
      </div>
      {!ob ? <EtatVide titre="Aucun objectif fixé." /> : (
        <>
          <div className={s.encartFixes}>
            <span className={s.encartFixesIcone} aria-hidden="true"><Icone nom="coche" taille={20} /></span>
            <p>
              <span className={s.encartFixesLibelle}>Objectifs fixés lors de l&apos;entretien</span>
              <strong>{ob.campagne}</strong>
            </p>
            <Badge statut="succes" icone={null}>Signé le {dateFr(ob.signeLe)}</Badge>
          </div>
          <ul className={s.cartesObjectifs}>{ob.liste.map((o) => <Objectif key={o.id} o={o} modifiable={ob.peutMettreAJour && (!lectureSeule || ob.role === "evaluateur")} role={ob.role} />)}</ul>
        </>
      )}
      <h3 className={s.sousTitreSection}>Derniers entretiens annuels</h3>
      {bloc.historique.length === 0 ? <EtatVide titre="Aucun entretien signé." /> : (
        <ul className={s.entretiensSignes} aria-label="Derniers entretiens annuels signés">
          {bloc.historique.map((h) => (
            <li key={h.entretienId} className={s.entretienSigne}>
              <span className={s.entretienSigneNom}><strong>{h.campagne}</strong><span className="legende">Signé le {dateFr(h.signeLe)}</span></span>
              {h.evaluation && (
                <Badge statut={/am[ée]liorer/i.test(h.evaluation) ? "attention" : /d[ée]passe|atteint/i.test(h.evaluation) ? "succes" : "neutre"} icone={null}>
                  {h.evaluation}{h.evolution ? <span title="Par rapport à l'entretien annuel précédent"> {FLECHE[h.evolution]} {h.evolution === "hausse" ? "en hausse" : h.evolution === "baisse" ? "en baisse" : "stable"}</span> : null}
                </Badge>
              )}
              <a className={s.lienPdf} href={`/entretiens/${h.entretienId}/pdf`} download aria-label={`Télécharger le PDF de ${h.campagne}`}>Télécharger le PDF</a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
