"use client";
/**
 * Objectifs du dernier entretien annuel signé et 3 derniers entretiens (RG-ENT-15, 17) : sur la fiche collaborateur et dans « Mes entretiens ».
 * Statut et commentaire modifiables par l'évalué et l'évaluateur d'origine SEULEMENT (C1) ; les autres lisent. Aucun potentiel ni case 9-box (C3).
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { actionMajObjectif } from "@/app/(app)/entretiens/actions";
import { Banniere, Bouton, Champ, EtatVide, Selecteur } from "@/components/ui/base";
import type { BlocEntretiensFiche, ObjectifSuivi } from "@/lib/entretiens/objectifs";
import { dateFr, FLECHE, LIBELLE_OBJECTIF, STATUTS_OBJECTIF, type StatutObjectif } from "@/lib/entretiens/regles";
import { dateHeure } from "@/lib/format";
import s from "./entretiens.module.css";

function Objectif({ o, modifiable }: { o: ObjectifSuivi; modifiable: boolean }) {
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
      {modifiable ? (
        <div className={s.actions}>
          <Selecteur ordreFixe id={`statut-objectif-${o.id}`} libelle={`Statut de l'objectif ${o.intitule}`} libelleMasque largeur="auto" value={statut} onChange={(x) => setStatut(x.target.value as StatutObjectif)}>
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
          <ul className={s.cartes}>{ob.liste.map((o) => <Objectif key={o.id} o={o} modifiable={ob.peutMettreAJour} />)}</ul>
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
