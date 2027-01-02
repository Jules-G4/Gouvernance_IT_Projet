"use client";
/** A-03 et A-04 (cartes) : mise en page de la maquette de Marie-Lou du 16/12/2026 (RG-GTA-198, D-495) ; suivre ses demandes, annuler, reprendre ou supprimer un brouillon. Historique 12 mois (CDC §5.3) en section repliée sous les brouillons (RG-GTA-188, D-436). */
import { texteEchecAction } from "@/lib/erreurs-base";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import BadgeStatut from "@/components/absences/BadgeStatut";
import s from "@/components/absences/absences.module.css";
import { JulesState } from "@/components/jules/Jules";
import { FIL, FT, SIG } from "@/lib/libelles-temps-travail";
import { Bouton, Carte, EnTetePage, LienBouton, Tableau } from "@/components/ui/base";
import { Icone } from "@/components/ui/Icone";
import { FenetreConfirmation, Toast } from "@/components/ui/interactifs";
import { ECRAN, dateSeule, dureeCourte, libelleType, nombreJours, periodeCourte, periodeTexte, soldeTexte } from "@/lib/absences/ecrans";
import { M } from "@/lib/absences/messages";
import { circuitRh } from "@/lib/absences/regles";
import type { LigneMesAbsences, MesAbsences } from "@/lib/absences/services";
import { ALT_JULES, BASE_PAS_A_JOUR } from "@/lib/libelles";
import BlocSolde from "@/components/absences/BlocSolde";
import { codeAffiche } from "@/lib/absences/vues";
import CalendrierMesAbsences, { type MarqueAbsence } from "@/components/absences/CalendrierMesAbsences";
import SectionRepliable from "./SectionRepliable";
import { actionAnnuler, actionSupprimerBrouillon } from "./actions";

function mentions(l: LigneMesAbsences): string[] {
  const m: string[] = [];
  if (l.statut === "validee" && circuitRh(l.type)) m.push(ECRAN.prisEnCompte);
  if (l.statut === "validee" && l.indisponibilite) m.push(ECRAN.indisponibiliteDeclaree);
  if (l.statut === "en_attente") m.push((l.chez ? `${ECRAN.chezPrefixe} ${l.chez}` : ECRAN.chezRh) + (l.managerInactif ? ` ${FIL.managerInactifCollab}` : ""));
  if (l.statut === "refusee" && l.motifRefus) m.push(`${ECRAN.motifPrefixe} ${l.motifRefus}`);
  if (l.statut === "annulee") {
    m.push(l.annulationOrigine === "rh" ? ECRAN.annuleeParRh : l.annulationOrigine === "systeme" ? (l.motifAnnulation ?? ECRAN.annuleeAuto) : ECRAN.annuleeParToi);
    if (l.annulationOrigine === "rh" && l.motifAnnulation) m.push(`${ECRAN.motifPrefixe} ${l.motifAnnulation}`);
  }
  if (l.statut === "validee" && l.decideur && !l.indisponibilite && !circuitRh(l.type)) m.push(ECRAN.parToiLe(l.decideur, l.decideLe ? dateSeule(l.decideLe) : ""));
  return m;
}

export default function MesAbsencesClient({ donnees: d, brouillonEnregistre, peutPoser = true, aujourdhui }: { donnees: MesAbsences; brouillonEnregistre: boolean; peutPoser?: boolean; /** Date du jour à Paris, donnée par le serveur : le calendrier n'apparaît qu'avec elle. */ aujourdhui?: string }) {
  const routeur = useRouter();
  const [confirmer, setConfirmer] = useState<{ type: "annuler" | "supprimer"; l: LigneMesAbsences } | null>(null);
  const [toast, setToast] = useState<{ type: "succes" | "erreur"; texte: string } | null>(brouillonEnregistre ? { type: "succes", texte: M.brouillonEnregistre } : null);
  const [enCours, setEnCours] = useState(false);
  const [demandeOuverte, setDemandeOuverte] = useState(false);
  const salarie = d.soldes.cp !== null;
  // RG-GTA-218 : fil privé = mes demandes décidées, de la plus récente à la plus ancienne (données déjà chargées pour la personne connectée).
  // RG-GTA-228 : une demande en attente apparaît aussi, avec « Demande envoyée le… » (au lieu de « Aucune décision »).
  const dateFil = (l: (typeof d.aVenir)[number]) => (l.statut === "en_attente" ? l.envoyeeLe : l.decideLe) ?? "";
  const fil = [...d.aVenir, ...d.historique].filter((l) => (l.statut === "en_attente" && l.envoyeeLe && !l.indisponibilite) || (l.decideLe && (l.statut === "validee" || l.statut === "refusee" || l.statut === "annulee"))).sort((a, b) => dateFil(b).localeCompare(dateFil(a)));

  const confirmerAction = async () => {
    if (!confirmer) return;
    setEnCours(true);
    try {
      if (confirmer.type === "supprimer") {
        const r = await actionSupprimerBrouillon(confirmer.l.id);
        setToast(r.statut === "ok" ? { type: "succes", texte: M.brouillonSupprime } : { type: "erreur", texte: texteEchecAction(r, ECRAN.erreurGenerale, BASE_PAS_A_JOUR) });
      } else {
        const r = await actionAnnuler(confirmer.l.id);
        if (r.statut === "ok") setToast({ type: "succes", texte: r.solde !== null && r.typeSolde ? M.annuleSolde(r.typeSolde, r.solde) : M.annuleAttente(r.valideurPrenom ?? "Le service RH") });
        else if (r.statut === "echec") setToast({ type: "erreur", texte: r.message });
        else if (r.statut === "session") setToast({ type: "erreur", texte: M.sessionExpiree });
        else setToast({ type: "erreur", texte: texteEchecAction(r, ECRAN.erreurGenerale, BASE_PAS_A_JOUR) });
      }
    } catch {
      setToast({ type: "erreur", texte: ECRAN.erreurGenerale });
    } finally {
      setEnCours(false);
      setConfirmer(null);
      routeur.refresh();
    }
  };

  const carte = (l: LigneMesAbsences) => (
    <li key={l.id}>
      <Carte as="article" aria-label={`${libelleType(l.type)}, ${periodeCourte(l)}`}>
        <div className={`${s.ligne} ${s.demande}`}>
          <div className={s.demandePeriode}>
            <h3>{libelleType(l.type)}</h3>
            <p>{periodeTexte(l)}</p>
          </div>
          <p className={s.demandeDuree}>{l.duree !== null ? (l.duree === 1 ? "1 jour ouvré" : `${String(l.duree).replace(".", ",")} jours ouvrés`) : ""}</p>
          <div className={s.demandeStatut}>
            <div className={s.rangee}>
              <BadgeStatut statut={l.statut} />
              {mentions(l).map((m) => <span key={m} className={s.meta}>{m}</span>)}
            </div>
            {l.apresValidation && <p className={s.meta}>{ECRAN.apresValidation(l.apresValidation.type, l.apresValidation.valeur)}</p>}
            {l.dejaCommencee && <p className={s.meta}>{ECRAN.commencee}</p>}
          </div>
          <div className={s.actions}>
            {l.statut === "brouillon" ? (
              <>
                <LienBouton href={`/absences/nouvelle?brouillon=${l.id}`} compact pleineLargeurMobile>{ECRAN.reprendre}</LienBouton>
                <Bouton variante="discretDanger" compact pleineLargeurMobile icone="poubelle" onClick={() => setConfirmer({ type: "supprimer", l })}>{ECRAN.supprimerBrouillon}</Bouton>
              </>
            ) : (
              <>
                <LienBouton href={`/absences/demande/${l.id}`} variante="secondaire" compact pleineLargeurMobile>{ECRAN.voirDetail}</LienBouton>
                {l.peutAnnuler && <Bouton variante="discretDanger" compact pleineLargeurMobile onClick={() => setConfirmer({ type: "annuler", l })}>{ECRAN.annulerDemande}</Bouton>}
              </>
            )}
          </div>
        </div>
      </Carte>
    </li>
  );

  // RG-GTA-198 : « À venir et en cours » en cartes (maquette de Marie-Lou) ; la carte garde le détail, l'annulation et les mentions d'avant
  const story = (l: LigneMesAbsences) => (
    <li key={l.id} className={s.storyItem}>
      <article className={`${s.story} ${l.statut === "validee" ? s.storyValidee : ""}`} aria-label={`${libelleType(l.type)}, ${periodeCourte(l)}`}>
        <div className={s.storyEtapes} role="img" aria-label={l.statut === "validee" ? ECRAN.etapeDecidee : ECRAN.etapeEnvoyee}>
          <span className={s.storyEtape} data-fait="oui" />
          <span className={s.storyEtape} data-fait={l.statut === "validee" ? "oui" : "non"} />
        </div>
        <h3 className={s.storyType}>{libelleType(l.type)}</h3>
        <p className={s.storyDuree}>
          <span className={s.storyChiffre}>{l.duree !== null ? nombreJours(l.duree).replace(/,0$/, "") : "—"}</span>
          <span>{l.duree === 1 ? ECRAN.jourOuvre : ECRAN.joursOuvres}</span>
        </p>
        <p className={s.storyDates}>{periodeCourte(l)}</p>
        <div className={s.storyStatut}>
          <BadgeStatut statut={l.statut} />
          {mentions(l).map((m) => <span key={m} className={s.meta}>{m}</span>)}
          {l.apresValidation && <span className={s.meta}>{ECRAN.apresValidation(l.apresValidation.type, l.apresValidation.valeur)}</span>}
          {l.dejaCommencee && <span className={s.meta}>{ECRAN.commencee}</span>}
        </div>
        <div className={s.storyActions}>
          <LienBouton href={`/absences/demande/${l.id}`} compact pleineLargeurMobile>{ECRAN.voirDetail}</LienBouton>
          {l.peutAnnuler && <Bouton variante="discretDanger" compact pleineLargeurMobile onClick={() => setConfirmer({ type: "annuler", l })}>{ECRAN.annulerDemande}</Bouton>}
        </div>
      </article>
    </li>
  );

  // Mes propres absences seulement (déjà dans `donnees`, lues pour la personne connectée) ; les refusées et annulées ne bloquent aucun jour
  const marques: MarqueAbsence[] = [...d.aVenir, ...d.brouillons, ...d.historique]
    .filter((l) => l.statut === "validee" || l.statut === "en_attente" || l.statut === "brouillon")
    .map((l) => ({ debut: l.debut, fin: l.fin, statut: l.statut as MarqueAbsence["statut"], teletravail: l.type === "TELETRAVAIL", code: codeAffiche(l.type), id: l.id, libelle: libelleType(l.type), duree: l.duree }));
  // RG-GTA-201 : jours pris (validés) et réservés (en attente) par type, pour « Voir le détail » du solde (somme des durées déjà calculées par le serveur)
  const somme = (type: "CP" | "RTT", statut: "validee" | "en_attente") => Math.round([...d.aVenir, ...d.historique].filter((l) => l.type === type && l.statut === statut).reduce((n, l) => n + (l.duree ?? 0), 0) * 10) / 10;
  const mouvements = { cp: { pris: somme("CP", "validee"), reserve: somme("CP", "en_attente") }, rtt: { pris: somme("RTT", "validee"), reserve: somme("RTT", "en_attente") } };
  // RG-GTA-196 : « Faire une demande d'absence » ouvre le panneau à droite du calendrier (plus de seconde page)
  const ouvrirDemande = () => { setDemandeOuverte(true); document.getElementById("calendrier")?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  // RG-GTA-197 (retour du 15/12) : « Absences et congés », « Mes soldes » et « Faire une demande d'absence » forment UN seul panneau, en haut de la page
  const blocSoldes = salarie ? (
    <div id="solde">
      <BlocSolde
        integre mouvements={mouvements} cp={d.soldes.cp ?? 0} rtt={d.soldes.rtt ?? 0} cpN1={d.soldes.cpN1 ?? 0} aujourdhui={aujourdhui as never}
        enAttente={d.aVenir.filter((l) => l.statut === "en_attente").map((l) => ({ type: l.type, debut: l.debut, fin: l.fin, debutApresMidi: l.debutApresMidi, finAMidi: l.finAMidi }))}
      />
    </div>
  ) : (
    <div id="solde"><p>Soldes : {ECRAN.nonApplicable(d.contrat)}</p></div>
  );
  const vide = d.aVenir.length === 0 && d.brouillons.length === 0 && d.historique.length === 0;
  return (
    <div className={s.pile}>
      <div className={s.enteteGta}>
        <EnTetePage titre={ECRAN.absences} actions={<div className={s.rangeeActions}>{peutPoser ? <Bouton type="button" icone="ajouter" onClick={ouvrirDemande}>{ECRAN.poser}</Bouton> : null}<LienBouton href="/absences/feuille" variante="secondaire" icone="fichier" title={FT.lien} aria-label={FT.lien}><span className={s.libelleBouton}>{FT.lien}</span></LienBouton><LienBouton href="/absences/signalements" variante="secondaire" icone="attention" title={SIG.lien} aria-label={SIG.lien}><span className={s.libelleBouton}>{SIG.lien}</span></LienBouton></div>} />
        {blocSoldes}
      </div>

      {aujourdhui && <CalendrierMesAbsences
        marques={marques} aujourdhui={aujourdhui as never} peutPoser={peutPoser} demandeOuverte={demandeOuverte}
        onDemandeFermee={(envoyee, texte) => { setDemandeOuverte(false); if (envoyee) setToast({ type: "succes", texte: texte ?? ECRAN.panneauEnvoyee }); }}
        panneau={salarie ? { contrat: d.contrat, cp: d.soldes.cp, rtt: d.soldes.rtt, enAttente: d.aVenir.filter((l) => l.statut === "en_attente").map((l) => ({ type: l.type, debut: l.debut, fin: l.fin, debutApresMidi: l.debutApresMidi, finAMidi: l.finAMidi })) } : undefined}
      />}

      {vide && (
        <JulesState
          etat="vide"
          titre={ECRAN.videTitre}
          texte={ECRAN.videTexte}
          alt={ALT_JULES.ordiVide}
          action={peutPoser ? <Bouton type="button" onClick={ouvrirDemande}>{ECRAN.poser}</Bouton> : undefined}
        />
      )}

      {!vide && (
        <>
          <Carte as="section" className={s.pile} id="a-venir" aria-labelledby="titre-a-venir">
            <h2 id="titre-a-venir">{ECRAN.aVenir}</h2>
            {/* région défilante : focalisable au clavier pour parcourir les cartes */}
            <ul className={s.stories} tabIndex={0} aria-label={ECRAN.aVenirListe}>
              {d.aVenir.map(story)}
              {peutPoser && (
                <li className={s.storyItem}>
                  <button type="button" className={s.storyNouvelle} onClick={ouvrirDemande}>
                    <span className={s.storyPlus}><Icone nom="ajouter" /></span>
                    {ECRAN.nouvelleDemande}
                  </button>
                </li>
              )}
            </ul>
          </Carte>
          <Carte as="div" className={s.pile}>
          <SectionRepliable id="brouillons" titre={ECRAN.brouillons} nombre={d.brouillons.length} ouvertParDefaut={false}>
            {d.brouillons.length ? <ul className={s.liste}>{d.brouillons.map(carte)}</ul> : <p className="texte-2">{ECRAN.aucunBrouillon}</p>}
          </SectionRepliable>
          <SectionRepliable id="historique" titre={ECRAN.historique} nombre={d.historique.length} ouvertParDefaut={false}>
            {d.historique.length ? (
              <Tableau
                legende={ECRAN.historique}
                colonnes={[
                  { cle: "type", titre: "Type" }, { cle: "dates", titre: "Dates" }, { cle: "duree", titre: "Durée" }, { cle: "statut", titre: "Statut" }, { cle: "detail", titre: "" },
                ]}
                lignes={d.historique.map((l) => ({
                  cle: l.id,
                  cellules: {
                    type: libelleType(l.type),
                    dates: periodeCourte(l),
                    duree: l.duree !== null ? dureeCourte(l.duree) : "—",
                    statut: (<span className={s.statutLigne}><BadgeStatut statut={l.statut} />{mentions(l).map((m) => <span key={m} className={s.meta}>{m}</span>)}</span>),
                    detail: <Link href={`/absences/demande/${l.id}`}>{ECRAN.voirDetail}</Link>,
                  },
                }))}
              />
            ) : <p className="texte-2">{ECRAN.aucunHistorique}</p>}
          </SectionRepliable>
          <SectionRepliable id="fil" titre={FIL.titre} nombre={fil.length} ouvertParDefaut={false}>
            {fil.length ? (
              <ol className={s.liste}>
                {fil.map((l) => (
                  <li key={l.id}>
                    <Link href={`/absences/demande/${l.id}`}>{libelleType(l.type)} · {periodeCourte(l)}</Link>
                    <span className={s.meta}>{l.statut === "en_attente" ? FIL.envoyee(dateSeule(l.envoyeeLe!)) : FIL.ligne(FIL.statuts[l.statut] ?? l.statut, l.statut === "validee" && circuitRh(l.type) ? null : l.decideur, dateSeule(l.decideLe!))}</span>
                  </li>
                ))}
              </ol>
            ) : <p className="texte-2">{FIL.aucun}</p>}
          </SectionRepliable>
          </Carte>
        </>
      )}

      {confirmer?.type === "annuler" && (
        <FenetreConfirmation
          titre={confirmer.l.statut === "en_attente" ? ECRAN.annulerAttenteTitre(periodeTexte(confirmer.l)) : ECRAN.annulerValideeTitre(periodeTexte(confirmer.l))}
          libelleConfirmer={confirmer.l.statut === "en_attente" ? ECRAN.confirmerAnnulerDemande : ECRAN.confirmerAnnulerConge}
          libelleAnnuler={confirmer.l.statut === "en_attente" ? ECRAN.garderDemande : ECRAN.garderConge}
          danger
          enCours={enCours}
          onAnnuler={() => setConfirmer(null)}
          onConfirmer={confirmerAction}
        >
          <p>
            {confirmer.l.statut === "en_attente"
              ? ECRAN.annulerAttenteTexte(confirmer.l.chez ?? "Le service RH")
              : ECRAN.annulerValideeTexte(
                  confirmer.l.type === "CP" || confirmer.l.type === "RTT" ? confirmer.l.type : "",
                  d.soldes[confirmer.l.type === "RTT" ? "rtt" : "cp"] !== null ? soldeTexte(d.soldes[confirmer.l.type === "RTT" ? "rtt" : "cp"] ?? 0) : "",
                  d.soldes[confirmer.l.type === "RTT" ? "rtt" : "cp"] !== null ? soldeTexte(Math.round(((d.soldes[confirmer.l.type === "RTT" ? "rtt" : "cp"] ?? 0) + (confirmer.l.duree ?? 0)) * 10) / 10) : "",
                )}
          </p>
        </FenetreConfirmation>
      )}
      {confirmer?.type === "supprimer" && (
        <FenetreConfirmation
          titre={ECRAN.supprimerTitre}
          libelleConfirmer={ECRAN.supprimer}
          danger
          libelleAnnuler={ECRAN.garder}
          enCours={enCours}
          onAnnuler={() => setConfirmer(null)}
          onConfirmer={confirmerAction}
        >
          <p>{ECRAN.supprimerTexte}</p>
        </FenetreConfirmation>
      )}
      {toast && <Toast type={toast.type} onFermer={() => setToast(null)}>{toast.texte}</Toast>}
    </div>
  );
}
