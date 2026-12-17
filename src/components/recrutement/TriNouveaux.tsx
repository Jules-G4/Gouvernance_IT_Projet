"use client";
/**
 * D-188, D-201 : tri des candidatures dans une grande fenêtre centrée : barre d'actions en haut (Refuser, Présélectionner ou Planifier un entretien, Reporter,
 * motif de refus), la fiche utile au centre (CV lu sur place, compétences), l'aide à la décision à droite (correspondance, forces et points à surveiller).
 * Plus de liste des personnes à gauche (place gagnée). Deux étapes se trient : « Nouveau » (Présélectionner ou Refuser) et « Présélectionné »
 * (Planifier un entretien ou Refuser). La décision reste la personne ; aucune décision automatique, aucun classement (ordre du tableau).
 * RG-REC-128 (D-296) : « Tri à l'aveugle » (choix mémorisé sur le poste) : nom masqué et CV replié jusqu'à « Afficher le CV », pour juger
 * d'abord sur les compétences (aide contre les biais, pas un contrôle d'accès : la fiche complète reste disponible).
 */
import { useEffect, useState } from "react";
import { actionFiche } from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, Selecteur } from "@/components/ui/base";
import { PanneauLateral } from "@/components/ui/interactifs";
import MotifParDefaut from "./MotifParDefaut";
import { FormulaireEntretien } from "./PlanificationEntretien";
import type { CarteVue } from "@/lib/recrutement/candidats";
import { LIBELLE_NIVEAU, niveauCorrespondance } from "@/lib/recrutement/correspondance";
import type { FicheVue } from "@/lib/recrutement/fiche";
import { MOTIFS_REFUS } from "@/lib/recrutement/regles";
import s from "./recrutement.module.css";

export interface PropsTri {
  cartes: CarteVue[]; pos: number; onPos: (n: number) => void; occupe: boolean;
  motifPlusTard: boolean; onMotifPlusTard: (b: boolean) => void;
  onPresel: () => void; onRefuser: () => void; onPlusTard: () => void; onFermer: () => void; onOuvrirFiche: () => void;
  /** Étape triée : « Présélectionné » remplace « Présélectionner » par « Planifier un entretien ». */ etape?: "Nouveau" | "Présélectionné";
  /** Formulaire d'entretien ouvert dans la fenêtre (étape « Présélectionné »), et ce qui suit une planification réussie. */ planifOuvert?: boolean; onPlanif?: (b: boolean) => void; onPlanifie?: () => void;
  /** D-231 : récapitulatif du poste, à droite, pour garder les attentes en tête pendant le tri. */ offre?: { intitule: string; typeContrat?: string | null; niveau?: string | null; profil?: string | null; competences?: string[] };
  /** Motif de refus choisi dans le volet (obligatoire sans la case « motif plus tard »). */ motif: string; onMotif: (m: string) => void; erreurMotif: string | null;
}

function Rond({ valeur, grande }: { valeur: number | null | undefined; grande?: boolean }) {
  if (typeof valeur !== "number") return <span className={s.notifVide} aria-label="Correspondance non calculable">–</span>;
  return (
    <span className={`${s.notifMatch} ${grande ? s.notifGrande : ""}`} data-niveau={niveauCorrespondance(valeur)} role="img"
      aria-label={`Correspondance : ${valeur} %, ${LIBELLE_NIVEAU[niveauCorrespondance(valeur)]}`}>{valeur} %</span>
  );
}

const CLE_AVEUGLE = "jules.tri.aveugle";

export default function TriNouveaux(p: PropsTri) {
  const carte = p.cartes[p.pos];
  const presel = p.etape === "Présélectionné";
  const [fiche, setFiche] = useState<FicheVue | null>(null);
  const [erreur, setErreur] = useState(false);
  const [aveugle, setAveugle] = useState(false);
  const [revele, setRevele] = useState(false);
  useEffect(() => { try { setAveugle(localStorage.getItem(CLE_AVEUGLE) === "1"); } catch { /* stockage indisponible : mode normal */ } }, []);
  const changerAveugle = (v: boolean) => { setAveugle(v); setRevele(false); try { localStorage.setItem(CLE_AVEUGLE, v ? "1" : "0"); } catch { /* sans effet */ } };
  useEffect(() => {
    setFiche(null); setErreur(false); setRevele(false);
    if (!carte) return;
    let actif = true;
    actionFiche(carte.id).then((r) => { if (!actif) return; if (r.statut === "ok") setFiche(r.fiche); else setErreur(true); }).catch(() => { if (actif) setErreur(true); });
    return () => { actif = false; };
  }, [carte?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!carte) return null;
  const corr = fiche?.correspondance;
  const competences = fiche ? (fiche.competencesCv?.length ? fiche.competencesCv : fiche.competences) : [];
  const masque = aveugle && !revele;
  const nom = masque ? `Candidature ${p.pos + 1}` : `${carte.prenom} ${carte.nom}`;
  return (
    <PanneauLateral titre={presel ? "Trier les présélectionnés" : "Trier les nouveaux"} sousTitre={<p className={s.meta}>{p.pos + 1} sur {p.cartes.length}</p>} libelleFermer="Fermer" onFermer={p.onFermer} centre>
      <div className={s.triBarre} role="group" aria-label="Décision">
        <Bouton disabled={p.occupe} onClick={p.onPresel}>{presel ? "Planifier un entretien" : "Présélectionner"}</Bouton>
        <Bouton variante="secondaire" disabled={p.occupe} onClick={p.onPlusTard}>Reporter</Bouton>
        <div className={s.triRefus}>
          <Bouton variante="danger" disabled={p.occupe} onClick={p.onRefuser}>Refuser</Bouton>
          {!p.motifPlusTard && (
            <div className={s.triMotifCol}>
              <Selecteur id="tri-motif" libelle="Motif de refus" value={p.motif} onChange={(e) => p.onMotif(e.target.value)} erreur={p.erreurMotif ?? undefined}>
                <option value="">À choisir</option>
                {MOTIFS_REFUS.map((m) => <option key={m} value={m}>{m}</option>)}
              </Selecteur>
              <div className={s.triAideMotif}><MotifParDefaut motif={p.motif} /></div>
            </div>
          )}
          <label className={s.triCase}>
            <input type="checkbox" checked={p.motifPlusTard} onChange={(e) => p.onMotifPlusTard(e.target.checked)} />
            <span>Je préciserai le motif plus tard</span>
          </label>
        </div>
      </div>
      {p.planifOuvert && presel && <FormulaireEntretien carteId={carte.id} onFermer={() => p.onPlanif?.(false)} onFait={async () => { p.onPlanif?.(false); p.onPlanifie?.(); }} />}
      <div className={s.tri3}>
        <section className={s.triFiche} aria-label="Fiche de la personne">
          <div className={s.triEnteteFiche}>
            <h3>{nom}</h3>
            <label className={s.triCase}>
              <input type="checkbox" checked={aveugle} onChange={(e) => changerAveugle(e.target.checked)} />
              <span>Tri à l&apos;aveugle</span>
            </label>
          </div>
          {masque && <p className="legende">Nom et CV masqués : juge d&apos;abord les compétences, puis affiche le CV si besoin.</p>}
          {erreur && <Banniere statut="erreur"><p>Oups, cette fiche n&apos;a pas pu être ouverte.</p></Banniere>}
          {!fiche && !erreur && <p>Je prépare la fiche…</p>}
          {fiche && (
            <>
              <div className={s.blocFiche}>
                <h4>CV</h4>
                {masque && fiche.cv ? <Bouton variante="secondaire" compact onClick={() => setRevele(true)}>Afficher le CV (montre l&apos;identité)</Bouton> : fiche.cv?.type === "pdf" ? (
                  <>
                    <iframe className={s.triCv} title={`CV de ${nom}`} src={`/recrutement/cv/${fiche.id}#view=FitH`} />
                    <a className="lien-autonome" href={`/recrutement/cv/${fiche.id}?telecharger=1`}>Télécharger le CV</a>
                  </>
                ) : fiche.cv?.type === "lien" && fiche.cv.lien ? <a className="lien-autonome" href={fiche.cv.lien} target="_blank" rel="noopener noreferrer">Ouvrir le CV (lien externe)</a> : <p className="vide">Aucun CV.</p>}
              </div>
              <div className={s.blocFiche}>
                <h4>{fiche.competencesCv?.length ? "Compétences repérées dans le CV" : "Compétences déclarées"}</h4>
                {competences.length ? <ul className={s.pastilles}>{competences.map((x) => <li key={x}><Badge statut="neutre">{x}</Badge></li>)}</ul> : <p className="vide">Aucune compétence.</p>}
              </div>
              {!masque && <Bouton variante="secondaire" compact onClick={p.onOuvrirFiche}>Ouvrir la fiche complète</Bouton>}
            </>
          )}
        </section>

        <aside className={s.triAide} aria-label="Aide à la décision">
          {p.offre && (
            <section className={s.triPoste} aria-label="Le poste">
              <h4>Le poste : {p.offre.intitule}</h4>
              {[p.offre.typeContrat, p.offre.niveau].filter(Boolean).length > 0 && <p className={s.meta}>{[p.offre.typeContrat, p.offre.niveau].filter(Boolean).join(" · ")}</p>}
              {(p.offre.competences?.length ?? 0) > 0 && <ul className={s.pastilles}>{p.offre.competences?.map((x) => <li key={x}><Badge statut="info">{x}</Badge></li>)}</ul>}
              {p.offre.profil && <p className={s.triProfil}>{p.offre.profil}</p>}
            </section>
          )}
          <div className={s.triAideEntete}>
            <Rond grande valeur={corr?.pourcentage ?? carte.correspondance} />
            <div>
              <strong>Comparé à l&apos;offre</strong>
              <span className={s.meta}>{typeof (corr?.pourcentage ?? carte.correspondance) === "number" ? LIBELLE_NIVEAU[niveauCorrespondance((corr?.pourcentage ?? carte.correspondance) as number)] : "non calculable"}</span>
            </div>
          </div>
          {corr && corr.pourcentage !== null && (
            <>
              <h4>Forces et points à surveiller</h4>
              <ul className={s.triPoints}>
                {corr.couvertes.slice(0, 6).map((c) => <li key={`v${c}`} data-ton="vert"><span aria-hidden="true">✓</span> {c}</li>)}
                {corr.manquantes.slice(0, 6).map((c) => <li key={`m${c}`} data-ton="jaune"><span aria-hidden="true">!</span> À creuser : {c}</li>)}
              </ul>
            </>
          )}
          <p className={s.triDecision}>La décision vous appartient.</p>
          <p className="legende">Clavier : flèche droite ({presel ? "planifier l'entretien" : "présélectionner"}), flèche gauche (refuser), flèche bas (voir plus tard).</p>
        </aside>
      </div>
    </PanneauLateral>
  );
}
