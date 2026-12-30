"use client";
/** A-04 / A-14 : détail d'une demande, annulation, journal (RH_ADMIN seulement). Textes affichés comme du texte, jamais interprétés (P-09). */
import { texteEchecAction } from "@/lib/erreurs-base";
import { BASE_PAS_A_JOUR } from "@/lib/libelles";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AnnulationRh from "@/components/absences/AnnulationRh";
import BadgeStatut from "@/components/absences/BadgeStatut";
import s from "@/components/absences/absences.module.css";
import { Banniere, Bouton, Carte, ChampFichier, Definitions } from "@/components/ui/base";
import { FenetreConfirmation, Toast } from "@/components/ui/interactifs";
import { ECRAN, dateFr, dateHeure, libelleType, periodeTexte, soldeTexte } from "@/lib/absences/ecrans";
import { M } from "@/lib/absences/messages";
import { circuitRh } from "@/lib/absences/regles";
import type { DetailDemande } from "@/lib/absences/services";
import { actionAdresseArret, actionAnnuler, actionDeposerArret, actionVerifierArret } from "../../actions";

export default function DetailClient({ d }: { d: DetailDemande }) {
  const routeur = useRouter();
  const l = d.ligne;
  const soi = d.lecteur === "soi";
  const [confirmer, setConfirmer] = useState(false);
  const [rh, setRh] = useState(false);
  const [toast, setToast] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);
  const [enCours, setEnCours] = useState(false);
  const [fichier, setFichier] = useState<File | null>(null);

  // RG-GTA-166 : le serveur recontrôle chaque action (personne, RH, vue) ; ces boutons ne sont qu'un confort
  const actionArret = async (f: () => Promise<{ statut: string; message?: string; url?: string }>, succes: string) => {
    setEnCours(true);
    try {
      const r = await f();
      if (r.statut === "ok" && r.url) { window.open(r.url, "_blank", "noopener,noreferrer"); return; }
      if (r.statut === "ok") { setToast({ type: "succes", texte: succes }); setFichier(null); routeur.refresh(); }
      else if (r.statut === "echec") setToast({ type: "erreur", texte: r.message ?? ECRAN.erreurGenerale });
      else setToast({ type: "erreur", texte: texteEchecAction(r as never, ECRAN.erreurGenerale, BASE_PAS_A_JOUR) });
    } catch {
      setToast({ type: "erreur", texte: ECRAN.erreurGenerale });
    } finally {
      setEnCours(false);
    }
  };
  const deposer = () => {
    if (!fichier) return;
    const fd = new FormData();
    fd.set("fichier", fichier);
    return actionArret(() => actionDeposerArret(l.id, fd) as never, M.arretDepose);
  };
  const deduit = l.type === "CP" || l.type === "RTT";
  const solde = l.type === "RTT" ? d.soldeRtt : d.soldeCp;

  const annuler = async () => {
    setEnCours(true);
    try {
      const r = await actionAnnuler(l.id);
      if (r.statut === "ok") {
        setToast({ type: "succes", texte: r.solde !== null && r.typeSolde ? M.annuleSolde(r.typeSolde, r.solde) : M.annuleAttente(r.valideurPrenom ?? "Le service RH") });
        routeur.refresh();
      } else if (r.statut === "echec") setToast({ type: "erreur", texte: r.message });
      else setToast({ type: "erreur", texte: texteEchecAction(r, ECRAN.erreurGenerale, BASE_PAS_A_JOUR) });
    } catch {
      setToast({ type: "erreur", texte: ECRAN.erreurGenerale });
    } finally {
      setEnCours(false);
      setConfirmer(false);
    }
  };

  return (
    <div className={s.pile}>
      <h1>{soi ? libelleType(l.type) : `${d.demandeur.prenom} ${d.demandeur.nom} — ${libelleType(l.type)}`}</h1>
      <Carte>
        <div className={s.pile}>
          <div className={s.statutLigne}>
            <BadgeStatut statut={l.statut} />
            {l.statut === "validee" && circuitRh(l.type) && <span className={s.meta}>{ECRAN.prisEnCompte}{l.decideLe ? ` le ${dateHeure(l.decideLe)}` : ""}</span>}
            {l.statut === "validee" && l.indisponibilite && <span className={s.meta}>{ECRAN.indisponibiliteDeclaree}</span>}
            {l.statut === "en_attente" && soi && <span className={s.meta}>{l.chez ? `${ECRAN.chezPrefixe} ${l.chez}` : ECRAN.chezRh}</span>}
            {l.statut === "refusee" && l.decideur && <span className={s.meta}>{ECRAN.parToiLe(l.decideur, l.decideLe ? dateHeure(l.decideLe).slice(0, 10) : "")}</span>}
          </div>
          <p>{periodeTexte(l, true)}</p>
          {l.duree !== null && <p>{ECRAN.detailDuree(l.duree)}</p>}
          {d.arret && (
            <dl className={s.pileSerree} aria-label={ECRAN.arretTitre}>
              <dt>{ECRAN.arretProlongation}</dt><dd>{d.arret.prolongation === null ? "—" : d.arret.prolongation ? ECRAN.oui : ECRAN.non}</dd>
              <dt>{ECRAN.arretDateEffet}</dt><dd>{d.arret.dateEffet ? dateFr(d.arret.dateEffet) : "—"}</dd>
              <dt>{ECRAN.arretSortie}</dt><dd>{d.arret.sortieAutorisee === null ? "—" : d.arret.sortieAutorisee ? ECRAN.oui : ECRAN.non}</dd>
            </dl>
          )}
          {d.anomaliePaternite && <Banniere statut="attention"><p>{ECRAN.paterniteAnomalie}</p></Banniere>}
          {d.anomalieArret && <Banniere statut="attention"><p>{ECRAN.arretAnomalie(d.anomalieArret.jours)}</p></Banniere>}
          {(d.pieceJointe || d.peutDeposerArret || d.peutVerifierArret) && (
            <div className={s.pileSerree} aria-label={ECRAN.arretPieceJointe}>
              <p>
                {d.pieceJointe
                  ? `${ECRAN.arretDeposeLe(d.pieceJointe.deposeLe ? dateHeure(d.pieceJointe.deposeLe) : "—")} · ${d.pieceJointe.verifieLe ? ECRAN.arretVerifieLe(dateHeure(d.pieceJointe.verifieLe)) : ECRAN.arretNonVerifie}`
                  : soi ? ECRAN.arretAucun : ECRAN.arretAucunRh}
              </p>
              {d.peutDeposerArret && (
                <div className={s.actions}>
                  <ChampFichier id="arret-fichier" libelle={fichier ? fichier.name : ECRAN.arretChoisir} accept=".pdf,.jpg,.jpeg,.png" onChange={(ev) => setFichier(ev.target.files?.[0] ?? null)} />
                  <Bouton type="button" disabled={!fichier || enCours} onClick={deposer}>{ECRAN.arretDeposer}</Bouton>
                  <span className="texte-2">{ECRAN.arretFormats}</span>
                </div>
              )}
              {d.peutVerifierArret && (
                <div className={s.actions}>
                  {d.pieceJointe && <Bouton type="button" variante="secondaire" enCours={enCours} onClick={() => actionArret(() => actionAdresseArret(l.id) as never, "")}>{ECRAN.arretOuvrir}</Bouton>}
                  {d.pieceJointe && !d.pieceJointe.verifieLe && <Bouton type="button" enCours={enCours} onClick={() => actionArret(() => actionVerifierArret(l.id) as never, M.arretVerifie)}>{ECRAN.arretMarquerVerifie}</Bouton>}
                  {/* D-390 : sans justificatif, le RH peut clôturer le suivi sans annuler l'absence */}
                  {!d.pieceJointe && (
                    <>
                      <p className="legende">{ECRAN.arretCloreAide}</p>
                      <Bouton type="button" variante="secondaire" enCours={enCours} onClick={() => actionArret(() => actionVerifierArret(l.id) as never, M.arretVerifie)}>{ECRAN.arretClore}</Bouton>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
          {deduit && l.statut === "validee" && solde !== null && l.duree !== null && (
            <p>{ECRAN.detailSolde(l.type, Math.round((solde + l.duree) * 10) / 10, solde)}</p>
          )}
          {!circuitRh(l.type) && d.commentaire && ( /* RG-GTA-240 : pas de bloc « Commentaire — » vide */
            <Definitions elements={[{ cle: "c", terme: ECRAN.detailCommentaire, valeur: d.commentaire ?? ECRAN.aucunCommentaire }]} />
          )}
          {l.statut === "refusee" && (
            <Definitions
              elements={[
                { cle: "m", terme: ECRAN.motifPrefixe.replace(" :", ""), valeur: l.motifRefus ?? "—" },
                ...(d.commentaireRefus ? [{ cle: "cr", terme: ECRAN.detailCommentaire, valeur: d.commentaireRefus }] : []),
              ]}
            />
          )}
          {l.statut === "annulee" && (
            <p>
              {l.annulationOrigine === "rh" ? ECRAN.annuleeParRh : l.annulationOrigine === "systeme" ? ECRAN.annuleeAuto : ECRAN.annuleeParToi}
              {l.motifAnnulation ? ` · ${ECRAN.motifPrefixe} ${l.motifAnnulation}` : ""}
            </p>
          )}
          {l.statut === "refusee" && soi && <p className="texte-2">{ECRAN.refuseeAide}</p>}
        </div>
      </Carte>

      {soi && d.suivi.length > 0 && (
        <section className={s.pile} aria-labelledby="titre-suivi">
          <h2 id="titre-suivi">{ECRAN.detailSuivi}</h2>
          <ul className={s.journal}>
            {d.suivi.map((x) => <li key={x.quand + x.texte}><time>{x.quand}</time><span>{x.texte}</span></li>)}
          </ul>
        </section>
      )}

      {soi && l.peutAnnuler && <div className={s.actions}><Bouton variante="secondaire" pleineLargeurMobile onClick={() => setConfirmer(true)}>{ECRAN.annulerDemande}</Bouton></div>}
      {soi && l.dejaCommencee && <p className="texte-2">{ECRAN.commencee}</p>}

      {!soi && (
        <section className={s.pile} aria-labelledby="titre-journal">
          <h2 id="titre-journal">{ECRAN.journalTitre}</h2>
          <ul className={s.journal}>
            {d.journal.map((j, i) => <li key={i}><time>{j.quand}</time><span>{j.texte}</span></li>)}
          </ul>
          {d.peutAnnulerParRh && <div className={s.actions}><Bouton variante="secondaire" pleineLargeurMobile onClick={() => setRh(true)}>{ECRAN.annulerAbsence}</Bouton></div>}
        </section>
      )}

      {confirmer && (
        <FenetreConfirmation
          titre={l.statut === "en_attente" ? ECRAN.annulerAttenteTitre(periodeTexte(l)) : ECRAN.annulerValideeTitre(periodeTexte(l))}
          libelleConfirmer={l.statut === "en_attente" ? ECRAN.confirmerAnnulerDemande : ECRAN.confirmerAnnulerConge}
          libelleAnnuler={l.statut === "en_attente" ? ECRAN.garderDemande : ECRAN.garderConge}
          danger
          enCours={enCours}
          onAnnuler={() => setConfirmer(false)}
          onConfirmer={annuler}
        >
          <p>
            {l.statut === "en_attente"
              ? ECRAN.annulerAttenteTexte(l.chez ?? "Le service RH")
              : ECRAN.annulerValideeTexte(deduit ? l.type : "", solde !== null ? soldeTexte(solde) : "", solde !== null && l.duree !== null ? soldeTexte(Math.round((solde + l.duree) * 10) / 10) : "")}
          </p>
        </FenetreConfirmation>
      )}
      {rh && (
        <AnnulationRh
          cible={{ id: l.id, prenom: d.demandeur.prenom, nom: d.demandeur.nom, type: l.type, debut: l.debut, fin: l.fin, debutApresMidi: l.debutApresMidi, finAMidi: l.finAMidi, duree: l.duree, soldeActuel: solde }}
          onFerme={() => setRh(false)}
          onFait={(m) => { setRh(false); setToast({ type: "succes", texte: m }); routeur.refresh(); }}
        />
      )}
      {toast && <Toast type={toast.type} onFermer={() => setToast(null)}>{toast.texte}</Toast>}
    </div>
  );
}
