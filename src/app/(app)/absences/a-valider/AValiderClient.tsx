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
import { Banniere, Bouton, Carte, Choix, GroupeChoix, LienBouton, ZoneTexte } from "@/components/ui/base";
import { FenetreConfirmation, Toast } from "@/components/ui/interactifs";
import { ECRAN, dateSeule, libelleType, periodeLisible, periodeTexte } from "@/lib/absences/ecrans";
import { M, MOTIFS_REFUS, soldeTexte } from "@/lib/absences/messages";
import { Icone } from "@/components/ui/Icone";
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
          texte: r.action === "accorder" ? M.accordTeletravail(r.prenom) : c.maladie ? M.priseEnCompte(r.prenom, r.debut, r.fin) : M.valide(r.prenom, r.typeSolde ?? undefined, r.solde ?? undefined),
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
          <JulesState etat="vide" titre={ECRAN.aucuneDemandeAValider} texte={ECRAN.aucuneDemandeTexte} alt={ALT_JULES.ordiVide} action={<LienBouton href="/absences/planning">{ECRAN.voirAgenda}</LienBouton>} />
        )
      ) : (
        <ul className={integre ? `${s.liste} ${s.listeIntegree}` : s.liste}>
          {restantes.map((c, rang) => {
            const e = erreurs[c.id];
            return (
              <li key={c.id}>
                <Carte as="article" aria-label={`${c.demandeur.prenom} ${c.demandeur.nom}, ${libelleType(c.type)}`}>
                  <div className={s.carteDemande}>
                    <div className={s.enteteDemande}>
                      <h3>{c.demandeur.prenom} {c.demandeur.nom} <span className={s.meta}>· {c.demandeur.poste}</span></h3>
                      <span className={s.typeDemande}>{libelleType(c.type)}</span>
                    </div>
                    {c.parDelegationDe && <p className={s.meta}>{ECRAN.parDelegationJusqu(c.parDelegationDe.nom, c.parDelegationDe.jusquau)}</p>}
                    {/* D-146 : trois cases lisibles d'un coup d'œil (période, durée, solde avant → après) ; la phrase complète reste pour les lecteurs d'écran */}
                    <p className="sr-only">{periodeTexte(c, true)} · {c.duree === 1 ? "1 jour ouvré" : `${String(c.duree).replace(".", ",")} jours ouvrés`}</p>
                    <dl className={s.faitsDemande} aria-hidden="true">
                      <div><dt>Période</dt><dd><strong>{periodeLisible(c).principal}</strong><span className={s.meta}>{periodeLisible(c).precision}</span></dd></div>
                      <div><dt>Durée</dt><dd><strong>{c.duree === 1 ? "1 jour" : `${String(c.duree).replace(".", ",")} jours`}</strong><span className={s.meta}>ouvrés</span></dd></div>
                      {!c.maladie && c.solde && (
                        <div data-insuffisant={c.solde.insuffisant ? "oui" : undefined}>
                          <dt>Solde {c.solde.type}</dt>
                          <dd><strong>{soldeTexte(c.solde.actuel)} → {soldeTexte(c.solde.apres)}</strong><span className={s.meta}>{c.solde.insuffisant ? "insuffisant après validation" : "après validation"}</span></dd>
                        </div>
                      )}
                    </dl>
                    {c.maladie ? (
                      <>
                        <p>{ECRAN.aucunSoldeUtilise}</p>
                        <p className={s.meta}>{ECRAN.arretNeSeRefusePas}</p>
                      </>
                    ) : (
                      <>
                        {c.alerteReserve && <Banniere statut="attention" icone="attention">{M.alerteReserve(c.alerteReserve.annee, c.alerteReserve.total)}</Banniere>}
                        {c.solde && <p className="sr-only">{c.solde.insuffisant ? ECRAN.soldeInsuffisantApres(c.solde.type, c.solde.actuel, c.solde.apres) : ECRAN.soldeActuelApres(c.solde.type, c.solde.actuel, c.solde.apres)}</p>}
                        {c.solde?.insuffisant && <Banniere statut="attention" icone="attention">{ECRAN.alerteInsuffisant(c.solde.actuel, c.duree)}</Banniere>}
                        {c.commentaire && <p className={s.commentaireDemande}><strong>{ECRAN.detailCommentaire} :</strong> {c.commentaire}</p>}
                      </>
                    )}
                    {/* D-146 (retour d'Elsa PAYAN : « cela pollue ») : plus de date d'envoi sur la carte ; le lien vers l'agenda reste */}
                    {/* D-147 : à la place du lien « Voir qui est absent ces jours-là », la réponse directe (même équipe, absences validées, jamais le type) */}
                    {!c.maladie && c.absentsMemesDates !== null && (
                      c.absentsMemesDates.length === 0
                        ? <p className={s.aucunAbsent}><Icone nom="personne" taille={16} /> Aucun absent dans l&apos;équipe sur ces dates</p>
                        : (
                          <p className={s.absentsMemesDates} role="status">
                            <Icone nom="attention" taille={20} />
                            <span><strong>Déjà absent{c.absentsMemesDates.length > 1 ? "s" : ""} sur ces dates :</strong> {c.absentsMemesDates.map((x) => `${x.prenom} ${x.nom}`).join(", ")}</span>
                          </p>
                        )
                    )}
                    {!c.maladie && c.absentsMemesDates === null && <p className={s.meta}><Link href={`/?agenda=${c.debut}`} className="lien-autonome">{ECRAN.voirQuiAbsent}</Link></p>}
                    {e && (
                      <Banniere
                        statut="erreur"
                        action={e.solde ? <Bouton variante="refus" compact onClick={() => ouvrirRefus(c, "Solde insuffisant")}>{ECRAN.refuserAvecSolde}</Bouton> : undefined}
                      >
                        <p>{e.message}</p>
                      </Banniere>
                    )}
                    <div className={s.actions} id={rang === 0 ? "decision-absence" : undefined}>
                      {!c.maladie && <Bouton variante="refus" disabled={occupe === c.id} onClick={() => ouvrirRefus(c)} pleineLargeurMobile>{ECRAN.refuser}</Bouton>}
                      <Bouton disabled={occupe === c.id} onClick={() => void valider(c)} pleineLargeurMobile>
                        {occupe === c.id ? ECRAN.validation : c.maladie ? ECRAN.prendreEnCompte : c.etapeTeletravail === 1 ? ECRAN.donnerAccord : ECRAN.valider}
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
          danger
          libelleAnnuler={ECRAN.neRienRefuser}
          enCours={occupe === refus.carte.id}
          onAnnuler={() => setRefus(null)}
          onConfirmer={refuser}
        >
          <div className={s.pile}>
            <p>{libelleType(refus.carte.type)} · {periodeTexte(refus.carte)}</p>
            <GroupeChoix legende={`${ECRAN.motifRefus} * (${ECRAN.obligatoire})`}>
              {MOTIFS_REFUS.map((m) => (
                <Choix key={m} type="radio" name="motif-refus" checked={refus.motif === m} onChange={() => setRefus({ ...refus, motif: m })}>{m}</Choix>
              ))}
            </GroupeChoix>
            <ZoneTexte
              id="commentaire-refus" libelle={ECRAN.commentaireRefus} value={commentaire} onChange={(ev) => setCommentaire(ev.target.value)}
              aide={`${commentaire.length} / 255 · ${ECRAN.refusLecteur(refus.carte.demandeur.prenom)} ${M.rappelMaladie.split(". ")[1]}`}
            />
            {erreurRefus && <Banniere statut="erreur"><p>{erreurRefus}</p></Banniere>}
          </div>
        </FenetreConfirmation>
      )}
      {toast && <Toast type={toast.type} onFermer={() => setToast(null)}>{toast.texte}</Toast>}
    </div>
  );
}
