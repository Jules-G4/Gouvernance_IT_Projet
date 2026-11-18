"use client";
/**
 * A-07, A-08, A-12 : valider, refuser avec motif, prendre en compte une Maladie.
 * « Valider » n'existe que sur une carte qui montre le décompte (durée, solde avant et après, alerte). Pas de validation groupée.
 * Le bouton se désactive au premier clic ; la base ne déduit qu'une fois. Une Maladie : jamais de « Refuser », jamais de Jules.
 */
import { texteEchecAction } from "@/lib/erreurs-base";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useFormulaireModifie } from "@/components/coquille/formulaires";
import s from "@/components/absences/absences.module.css";
import { JulesState } from "@/components/jules/Jules";
import { Banniere, Bouton, Carte, LienBouton } from "@/components/ui/base";
import { FenetreConfirmation, Toast } from "@/components/ui/interactifs";
import { ECRAN, dateSeule, libelleType, periodeTexte } from "@/lib/absences/ecrans";
import { M, MOTIFS_REFUS } from "@/lib/absences/messages";
import type { CarteDemande, BanniereDelegation } from "@/lib/absences/services";
import { ALT_JULES, TDB, BASE_PAS_A_JOUR } from "@/lib/libelles";
import { actionDecider } from "../actions";

/**
 * `integre` : la liste est un BLOC du tableau de bord manager (TB-04) : titre « Demandes à valider (n) », texte simple quand elle est vide
 * (un seul grand Jules par écran), 3 cartes au plus sur téléphone puis « Voir toutes les demandes (n) ». Même carte, mêmes contrôles serveur.
 */
export default function AValiderClient({ cartes, remplacements, repli, rh, integre = false }: { cartes: CarteDemande[]; remplacements: BanniereDelegation[]; repli: string[]; rh: boolean; integre?: boolean }) {
  const routeur = useRouter();
  const [traitees, setTraitees] = useState<Set<string>>(new Set());
  const [occupe, setOccupe] = useState<string | null>(null);
  const [erreurs, setErreurs] = useState<Record<string, { message: string; solde?: boolean }>>({});
  const [toast, setToast] = useState<{ type: "succes" | "erreur"; texte: string; sansJules: boolean } | null>(null);
  const [refus, setRefus] = useState<{ carte: CarteDemande; motif: string } | null>(null);
  const [commentaire, setCommentaire] = useState("");
  const [erreurRefus, setErreurRefus] = useState<string | null>(null);
  useFormulaireModifie("Refuser la demande", refus !== null && (refus.motif !== "" || commentaire !== ""));
  const restantes = cartes.filter((c) => !traitees.has(c.id));
  const aMaladie = cartes.some((c) => c.maladie);

  const erreurGenerale = (id: string, message: string) => setErreurs((e) => ({ ...e, [id]: { message } }));

  const valider = async (c: CarteDemande) => {
    setOccupe(c.id);
    setErreurs((e) => { const { [c.id]: _x, ...reste } = e; return reste; });
    try {
      const r = await actionDecider(c.id, c.maladie ? "prendre_en_compte" : "valider");
      if (r.statut === "ok") {
        setTraitees((t) => new Set(t).add(c.id));
        setToast({
          type: "succes", sansJules: c.maladie,
          texte: c.maladie ? M.priseEnCompte(r.prenom, r.debut, r.fin) : M.valide(r.prenom, r.typeSolde ?? undefined, r.solde ?? undefined),
        });
        routeur.refresh();
      } else if (r.statut === "echec") setErreurs((e) => ({ ...e, [c.id]: { message: r.message, solde: r.code === "solde_insuffisant" } }));
      else if (r.statut === "session") erreurGenerale(c.id, M.sessionExpiree);
      else erreurGenerale(c.id, r.statut === "refuse" ? M.plusValideur : texteEchecAction(r, ECRAN.erreurGenerale, BASE_PAS_A_JOUR));
    } catch {
      erreurGenerale(c.id, ECRAN.erreurGenerale);
    } finally {
      setOccupe(null);
    }
  };

  const ouvrirRefus = (c: CarteDemande, motif = "") => { setRefus({ carte: c, motif }); setCommentaire(""); setErreurRefus(null); };

  const refuser = async () => {
    if (!refus) return;
    const { carte, motif } = refus;
    if (!motif) { setErreurRefus(M.motifManquant); return; }
    if (motif === "Autre motif" && commentaire.trim() === "") { setErreurRefus(M.commentaireManquant(carte.demandeur.prenom)); return; }
    if (commentaire.length > 255) { setErreurRefus(M.commentaireRefusLong); return; }
    setOccupe(carte.id);
    try {
      const r = await actionDecider(carte.id, "refuser", motif, commentaire);
      if (r.statut === "ok") {
        setTraitees((t) => new Set(t).add(carte.id));
        setToast({ type: "succes", sansJules: false, texte: M.refuse(r.prenom, motif) });
        setRefus(null);
        routeur.refresh();
      } else if (r.statut === "echec") setErreurRefus(r.message);
      else setErreurRefus(r.statut === "session" ? M.sessionExpiree : texteEchecAction(r, ECRAN.erreurGenerale, BASE_PAS_A_JOUR));
    } catch {
      setErreurRefus(ECRAN.erreurGenerale);
    } finally {
      setOccupe(null);
    }
  };

  return (
    <div className={s.pile}>
      {integre ? <h2 id="demandes-a-valider">{TDB.titreDemandes(restantes.length)}</h2> : <h1>{rh ? ECRAN.titreATraiter : ECRAN.titreAValider}</h1>}
      {!integre && <p className="texte-2">{ECRAN.triees}</p>}
      {remplacements.map((r) => <Banniere key={r.pour} statut="info"><p>{ECRAN.remplaces(r.pour, r.jusquau)}</p></Banniere>)}
      {repli.length > 0 && <Banniere statut="attention"><p>{ECRAN.bandeauRepli(repli.join(", "))}</p></Banniere>}

      {restantes.length === 0 && integre ? (
        <p>{TDB.aucuneDemande}</p>
      ) : restantes.length === 0 ? (
        rh || aMaladie ? <p>{ECRAN.aucuneDemandeRh}</p> : cartes.length > 0 ? (
          <JulesState etat="succes" titre={ECRAN.toutTraiteTitre} texte={ECRAN.toutTraiteTexte} alt={ALT_JULES.bravo} action={<LienBouton href="/">{"Retour à l'accueil"}</LienBouton>} />
        ) : (
          <JulesState etat="vide" titre={ECRAN.aucuneDemandeAValider} texte={ECRAN.aucuneDemandeTexte} alt={ALT_JULES.ordiVide} action={<LienBouton href="/agenda">{ECRAN.voirAgenda}</LienBouton>} />
        )
      ) : (
        <ul className={integre ? `${s.liste} ${s.listeIntegree}` : s.liste}>
          {restantes.map((c) => {
            const e = erreurs[c.id];
            return (
              <li key={c.id}>
                <Carte as="article" aria-label={`${c.demandeur.prenom} ${c.demandeur.nom}, ${libelleType(c.type)}`}>
                  <div className={s.carteDemande}>
                    <h3>{c.demandeur.prenom} {c.demandeur.nom} · <span className={s.meta}>{c.demandeur.poste}</span></h3>
                    {c.parDelegationDe && <p className={s.meta}>{ECRAN.parDelegationJusqu(c.parDelegationDe.nom, c.parDelegationDe.jusquau)}</p>}
                    <p><strong>{libelleType(c.type)}</strong></p>
                    <p>{periodeTexte(c, true)} · {c.duree === 1 ? "1 jour ouvré" : `${String(c.duree).replace(".", ",")} jours ouvrés`}</p>
                    {c.maladie ? (
                      <>
                        <p>{ECRAN.aucunSoldeUtilise}</p>
                        <p className={s.meta}>{ECRAN.arretNeSeRefusePas}</p>
                      </>
                    ) : (
                      <>
                        {c.solde && <p>{c.solde.insuffisant ? ECRAN.soldeInsuffisantApres(c.solde.type, c.solde.actuel, c.solde.apres) : ECRAN.soldeActuelApres(c.solde.type, c.solde.actuel, c.solde.apres)}</p>}
                        {c.solde?.insuffisant && <div className={s.alerte} role="status"><span aria-hidden="true">⚠</span><span>{ECRAN.alerteInsuffisant(c.solde.actuel, c.duree)}</span></div>}
                        <p className={s.meta}>{ECRAN.detailCommentaire} : {c.commentaire ?? "—"}</p>
                      </>
                    )}
                    <p className={s.meta}>
                      {c.envoyeeLe ? (c.maladie ? ECRAN.declareeLe(dateSeule(c.envoyeeLe)) : ECRAN.envoyeeLe(dateSeule(c.envoyeeLe))) : ""}
                      {!c.maladie && <> · <Link href={`/agenda?semaine=${c.debut}`}>{ECRAN.voirQuiAbsent}</Link></>}
                    </p>
                    {e && (
                      <div role="alert" className={s.erreurLigne}>
                        <p>{e.message}</p>
                        {e.solde && <Bouton variante="secondaire" compact onClick={() => ouvrirRefus(c, "Solde insuffisant")}>{ECRAN.refuserAvecSolde}</Bouton>}
                      </div>
                    )}
                    <div className={s.actions}>
                      {!c.maladie && <Bouton variante="secondaire" disabled={occupe === c.id} onClick={() => ouvrirRefus(c)} pleineLargeurMobile>{ECRAN.refuser}</Bouton>}
                      <Bouton disabled={occupe === c.id} onClick={() => void valider(c)} pleineLargeurMobile>
                        {occupe === c.id ? ECRAN.validation : c.maladie ? ECRAN.prendreEnCompte : ECRAN.valider}
                      </Bouton>
                    </div>
                  </div>
                </Carte>
              </li>
            );
          })}
        </ul>
      )}
      {integre && restantes.length > 3 && <p className={s.voirToutesMobile}><Link href="/absences/a-valider">{TDB.voirToutesLesDemandes(restantes.length)}</Link></p>}

      {refus && (
        <FenetreConfirmation
          titre={ECRAN.refuserTitre(refus.carte.demandeur.prenom)}
          libelleConfirmer={ECRAN.refuser}
          libelleAnnuler={ECRAN.neRienRefuser}
          enCours={occupe === refus.carte.id}
          onAnnuler={() => setRefus(null)}
          onConfirmer={refuser}
        >
          <div className={s.pile}>
            <p>{libelleType(refus.carte.type)} · {periodeTexte(refus.carte)}</p>
            <fieldset className={s.groupeRadio}>
              <legend>{ECRAN.motifRefus} * ({ECRAN.obligatoire})</legend>
              {MOTIFS_REFUS.map((m) => (
                <label key={m} className={s.radio}><input type="radio" name="motif-refus" checked={refus.motif === m} onChange={() => setRefus({ ...refus, motif: m })} />{m}</label>
              ))}
            </fieldset>
            <div className={s.pileSerree}>
              <label htmlFor="commentaire-refus" className="libelle">{ECRAN.commentaireRefus}</label>
              <textarea id="commentaire-refus" className={s.zoneCommentaire} value={commentaire} onChange={(ev) => setCommentaire(ev.target.value)} />
              <p className={s.compteCaracteres}>{commentaire.length} / 255 · {ECRAN.refusLecteur(refus.carte.demandeur.prenom)} {M.rappelMaladie.split(". ")[1]}</p>
            </div>
            {erreurRefus && <p className={s.erreurLigne} role="alert">{erreurRefus}</p>}
          </div>
        </FenetreConfirmation>
      )}
      {toast && <Toast type={toast.type} onFermer={() => setToast(null)}>{toast.texte}</Toast>}
    </div>
  );
}
