"use client";
/**
 * A-02 « Faire une demande d'absence » : type, dates, demi-journées, commentaire, bulle de calcul, envoi.
 * La bulle est un APERÇU : elle appelle le même calcul que le serveur (controlerEnvoi), qui reste seul juge à l'envoi (RG-GTA-55).
 * Rien d'autre que le choix de l'utilisateur n'est envoyé : ni durée, ni demandeur, ni valideur, ni statut.
 */
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useFormulaireModifie } from "@/components/coquille/formulaires";
import { JulesState } from "@/components/jules/Jules";
import BulleJules from "@/components/jules/BulleJules";
import Calendrier from "@/components/absences/Calendrier";
import s from "@/components/absences/absences.module.css";
import { Banniere, Bouton, CarteCompteur, Champ, ChampFichier, Choix, GroupeChoix, LienBouton, Carte, EnTetePage, Selecteur, ZoneTexte } from "@/components/ui/base";
import { FenetreConfirmation, Puces, Toast } from "@/components/ui/interactifs";
import { calculerDuree, DATE_MIN, joursNonComptes, libelleDuree } from "@/lib/absences/calendrier";
import { ECRAN, jourComplet, jourCourt } from "@/lib/absences/ecrans";
import { LIBELLES_TYPES, M, dateFr, nombreJours, soldeTexte } from "@/lib/absences/messages";
import { circuitRh, controlerEnvoi, typeDeduitSolde, FAMILLES_PARTICULIERES, TYPES_AUTRES_MOTIFS, type TypeAbsence } from "@/lib/absences/regles";
import type { DonneesPose } from "@/lib/absences/services";
import { ALT_JULES } from "@/lib/libelles";
import { actionDeposerArret, actionEnvoyer } from "../actions";
import { motifsCorrespondants } from "@/lib/absences/recherche-motif";

type Demi = "journee" | "matin" | "apres_midi";

export default function FormulairePose({ donnees: d, datesInitiales }: { donnees: DonneesPose; datesInitiales?: { debut: string; fin: string } }) {
  const routeur = useRouter();
  const b = d.brouillon;
  const [type, setType] = useState<TypeAbsence>(b?.type ?? (d.types.includes("CP") ? "CP" : d.types[0]));
  // RG-GTA-180 : deux onglets, « Courants » (peu de choix) et « Situations particulières » (regroupées par famille)
  const particulierDispo = d.types.some((t) => TYPES_AUTRES_MOTIFS.includes(t));
  const [onglet, setOnglet] = useState<"courants" | "particuliers">(TYPES_AUTRES_MOTIFS.includes(type) ? "particuliers" : "courants");
  const [debut, setDebut] = useState<string>(b?.debut ?? datesInitiales?.debut ?? "");
  const [fin, setFin] = useState<string>(b?.fin ?? datesInitiales?.fin ?? "");
  const [demiOuverte, setDemiOuverte] = useState(Boolean(b && (b.debutApresMidi || b.finAMidi)));
  const [debutApresMidi, setDebutApresMidi] = useState(b?.debutApresMidi ?? false);
  const [finAMidi, setFinAMidi] = useState(b?.finAMidi ?? false);
  const [commentaire, setCommentaire] = useState(b?.commentaire ?? "");
  const [commentaireOuvert, setCommentaireOuvert] = useState(Boolean(b?.commentaire));
  // RG-GTA-165 : trois champs de l'arrêt maladie (donnée de santé : lus de la personne et du RH seulement)
  const ouiNon = (v: boolean | null | undefined): "oui" | "non" | "" => (v === true ? "oui" : v === false ? "non" : "");
  const [arretProlongation, setArretProlongation] = useState<"oui" | "non" | "">(ouiNon(b?.arret?.prolongation));
  const [arretDateEffet, setArretDateEffet] = useState(b?.arret?.dateEffet ?? "");
  const [arretSortie, setArretSortie] = useState<"oui" | "non" | "">(ouiNon(b?.arret?.sortieAutorisee));
  // RG-GTA-181 : justificatif d'arrêt déposé dès la saisie (même contrôle serveur que le dépôt depuis le détail, RG-GTA-166)
  const [fichierArret, setFichierArret] = useState<File | null>(null);
  // RG-GTA-181 : recherche du motif (filtre les seuls types autorisés pour ce contrat)
  const [recherche, setRecherche] = useState("");
  const trouves = useMemo(() => motifsCorrespondants(recherche, d.types), [recherche, d.types]);
  const [message, setMessage] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);
  const [succes, setSucces] = useState<null | { titre: string; texte: string; maladie: boolean; indispo: boolean }>(null);
  const [fermeture, setFermeture] = useState(false);
  // RG-GTA-97 point 5 : un changement de vue avec des saisies non enregistrées demande confirmation (un brouillon enregistré est conservé)
  useFormulaireModifie("Faire une demande d'absence", !succes && (debut !== (b?.debut ?? "") || fin !== (b?.fin ?? "") || commentaire !== (b?.commentaire ?? "")));

  const maladie = circuitRh(type); // circuit RH : Maladie et accident du travail (D-168)
  const estMaladie = type === "Maladie"; // les champs et la pièce jointe de l'arrêt ne concernent que la Maladie
  const unSeulJour = debut !== "" && debut === fin;
  const rempli = Boolean(debut || fin || commentaire);

  const periode = useMemo(() => ({ debut, fin, debutApresMidi: demiOuverte && debutApresMidi, finAMidi: demiOuverte && finAMidi }), [debut, fin, demiOuverte, debutApresMidi, finAMidi]);
  const duree = debut && fin ? calculerDuree(periode) : null;
  const controle = useMemo(
    () => debut && fin
      ? controlerEnvoi(
          { type, debut, fin, debutApresMidi: periode.debutApresMidi, finAMidi: periode.finAMidi, commentaire, arret: { prolongation: arretProlongation === "" ? null : arretProlongation === "oui", dateEffet: arretDateEffet, sortieAutorisee: arretSortie === "" ? null : arretSortie === "oui" } },
          { typeContrat: d.contrat, dateEmbauche: d.dateEmbauche, dateFinContrat: d.dateFinContrat, aujourdhui: d.aujourdhui, existantes: d.existantes, soldes: d.soldes },
        )
      : null,
    [type, debut, fin, periode, commentaire, d, arretProlongation, arretDateEffet, arretSortie],
  );
  const alerte = controle && controle.ok ? controle.alerte : null;
  const sType = typeDeduitSolde(type);
  const soldeActuel = sType === "cp" ? d.soldes.cp : sType === "rtt" ? d.soldes.rtt : null;
  const enAttenteMemeType = d.existantes.filter((e) => e.statut === "en_attente" && e.type === type).reduce((n, e) => n + e.duree, 0);
  const salarie = d.soldes.cp !== null;
  const indispo = d.contrat === "Freelance" && type === "Autre";
  const valideurPrenom = maladie ? null : d.valideurPrenom;
  const sansValideur = maladie ? d.sansValideurMaladie : d.sansValideur;

  const changerType = (t: TypeAbsence) => {
    setType(t);
    setErreur(null);
    if (circuitRh(t) && commentaire) {
      setCommentaire("");
      setCommentaireOuvert(false);
      setMessage(M_COMMENTAIRE_EFFACE);
    }
  };

  const changerDates = (a: string, z: string) => {
    setDebut(a);
    setFin(z);
    setErreur(null);
    // un seul jour : « après-midi » et « à midi » ensemble n'ont pas de sens (RG-GTA-54)
    if (a !== "" && a === z && debutApresMidi && finAMidi) setFinAMidi(false);
  };

  const demiUnJour: Demi = debutApresMidi ? "apres_midi" : finAMidi ? "matin" : "journee";
  const choisirDemiUnJour = (v: Demi) => { setDebutApresMidi(v === "apres_midi"); setFinAMidi(v === "matin"); };

  const bulle = (() => {
    if (!debut || !fin) return <p>{ECRAN.aucuneDate}</p>;
    if (duree === 0 || (controle && !controle.ok && controle.code === "aucun_jour_ouvre")) return <p>{ECRAN.aucunJourBulle}</p>;
    const dd = duree ?? 0;
    const nonComptes = joursNonComptes(periode);
    const explication = nonComptes.length > 0 && nonComptes.length <= 4
      ? ` ${nonComptes.map((x) => (x.raison === "ferie" ? `Le ${Number(x.jour.slice(8, 10))} est férié (${x.libelle})` : `le ${Number(x.jour.slice(8, 10))} est un week-end`)).join(", ")} : je ne les compte pas.`
      : "";
    const lignes = sType && soldeActuel !== null ? (
      <>
        <span className={s.bulleLigne}><span>{ECRAN.soldeActuel(type)}</span><strong>{soldeTexte(soldeActuel)}</strong></span>
        {enAttenteMemeType > 0 && <span className={s.bulleLigne}><span>{ECRAN.dejaDemande(`${nombreJours(enAttenteMemeType)} j`)}</span></span>}
        <span className={s.bulleLigne}><span>{ECRAN.soldeApres}</span><strong>{soldeTexte(Math.round((soldeActuel - enAttenteMemeType - dd) * 10) / 10)}</strong></span>
        <span>{ECRAN.ceSoldeNeBougePas(maladie ? null : d.valideurComplet)}</span>
      </>
    ) : null;
    // D-099 : Jules résume en 3 lignes (période et durée, solde restant, solde sans valeur) ; le détail du calcul est replié
    const du = dateFr(debut);
    const au = fin !== debut ? dateFr(fin) : null;
    const reste = sType && soldeActuel !== null ? soldeTexte(Math.round((soldeActuel - enAttenteMemeType - dd) * 10) / 10) : null;
    return (
      <BulleJules role="status">
        <p>{ECRAN.calculPeriode(du, au, `**${libelleDuree(dd)}**`).split("**").map((t, i) => (i === 1 ? <strong key={i}>{t}</strong> : t))}</p>
        {reste !== null && <p>{ECRAN.ilEnReste(reste)}</p>}
        {!sType && !indispo && <p>{ECRAN.sansSolde}</p>}
        {indispo && <p>{ECRAN.freelanceBulle}</p>}
        <details className={s.detailCalcul}>
          <summary>{ECRAN.voirDetailCalcul}</summary>
          <div className={s.pileSerree}>
            {explication && <span>{explication.trim()}</span>}
            {lignes}
          </div>
        </details>
      </BulleJules>
    );
  })();

  const libelleBouton = enCours ? ECRAN.envoiEnCours : maladie ? ECRAN.declarerArret : indispo ? ECRAN.declarerIndispo : alerte ? ECRAN.envoyerQuandMemeA(valideurPrenom) : ECRAN.envoyerA(valideurPrenom);

  const soumettre = async (mode: "brouillon" | "envoyer") => {
    setErreur(null);
    setMessage(null);
    setEnCours(true);
    try {
      const r = await actionEnvoyer({ type, debut, fin, debutApresMidi: periode.debutApresMidi, finAMidi: periode.finAMidi, commentaire: maladie ? "" : commentaire, idBrouillon: b?.id, arretProlongation, arretDateEffet, arretSortieAutorisee: arretSortie }, mode);
      if (r.statut === "session") { setErreur(M.sessionExpiree); return; }
      if (r.statut === "erreur" || r.statut === "refuse") { setErreur(M.erreurEnvoi); return; }
      if (r.statut === "echec") { setErreur(r.message); return; }
      if (r.etat === "brouillon") {
        routeur.push("/absences?brouillon=ok");
        return;
      }
      if (estMaladie && fichierArret) {
        const fd = new FormData();
        fd.set("fichier", fichierArret);
        const depot = await actionDeposerArret(r.id, fd);
        if (depot.statut !== "ok") setMessage(ECRAN.arretFichierEchec);
      }
      const p = `du ${dateFr(debut)} au ${dateFr(fin)}`.replace(/^du (.*) au \1$/, "du $1");
      const dur = libelleDuree(r.duree);
      if (r.etat === "validee") setSucces({ titre: ECRAN.succesIndispoTitre, texte: M.indisponibilite(debut, fin), maladie: false, indispo: true });
      else if (maladie) setSucces({ titre: ECRAN.succesMaladieTitre, texte: estMaladie ? `${M.arretDeclare} ${M.rappelMaladie}` : M.accidentDeclare, maladie: true, indispo: false });
      else setSucces({ titre: ECRAN.succesTitre(r.valideurPrenom), texte: type === "TELETRAVAIL" ? (r.valideurPrenom ? ECRAN.teletravailEnvoye : ECRAN.teletravailSansManager) : ECRAN.succesTexte(p, dur, r.valideurPrenom, r.solde !== null ? soldeTexte(r.solde) : null), maladie: false, indispo: false });
    } catch {
      setErreur(M.erreurEnvoi);
    } finally {
      setEnCours(false);
    }
  };

  if (succes) {
    return (
      <div className={s.pile}>
        {succes.maladie ? (
          <Carte variante="poudre" as="div" role="status">
            <div className={s.pile}>
              <h1>{succes.titre}</h1>
              <p>{succes.texte}</p>
              <div className={s.actions}><LienBouton href="/absences">{ECRAN.voirMesDemandes}</LienBouton></div>
            </div>
          </Carte>
        ) : (
          <JulesState
            etat="succes"
            titre={succes.titre}
            texte={succes.texte}
            alt={ALT_JULES.bravo}
            niveauTitre={1}
            action={
              <div className={s.actions}>
                <LienBouton href="/absences">{ECRAN.voirMesDemandes}</LienBouton>
                <LienBouton href="/" variante="discret">{ECRAN.retourAccueil}</LienBouton>
              </div>
            }
          />
        )}
      </div>
    );
  }

  return (
    <form className={s.formulaire} onSubmit={(e) => { e.preventDefault(); void soumettre("envoyer"); }} noValidate>
      <EnTetePage
        titre={ECRAN.titrePose}
        actions={<Bouton type="button" variante="discret" icone="croix" onClick={() => (rempli ? setFermeture(true) : routeur.push("/absences"))} aria-label={ECRAN.fermer}>{ECRAN.fermer}</Bouton>}
      />

      {salarie ? (
        <div className={s.soldes}>
          <CarteCompteur titre={LIBELLES_TYPES.CP} chiffre={soldeTexte(d.soldes.cp ?? 0)} />
          <CarteCompteur titre="RTT" chiffre={soldeTexte(d.soldes.rtt ?? 0)} />
        </div>
      ) : (
        <Carte><p>{ECRAN.soldesInfo} : {ECRAN.nonApplicable(d.contrat)}</p></Carte>
      )}

      <div className={s.pileSerree}>
        {/* RG-GTA-180 : « Courants » en puces (un CP reste à un clic), « Situations particulières » en liste groupée par famille. */}
        {particulierDispo && recherche.trim() === "" && (
          <div className={s.vues} role="tablist" aria-label={ECRAN.ongletsTypes}>
            {(["courants", "particuliers"] as const).map((o) => (
              <button
                key={o} type="button" role="tab" id={`onglet-type-${o}`} className={s.vueOnglet} aria-selected={onglet === o}
                onClick={() => { setOnglet(o); if (o === "courants" && TYPES_AUTRES_MOTIFS.includes(type)) changerType(d.types.includes("CP") ? "CP" : d.types[0]); }}
              >{o === "courants" ? ECRAN.ongletCourants : ECRAN.ongletParticuliers}</button>
            ))}
          </div>
        )}
        <Champ
          id="recherche-motif" type="search" libelle={ECRAN.rechercherMotif} value={recherche} autoComplete="off"
          aide={ECRAN.rechercherAide} onChange={(e) => setRecherche(e.target.value)}
        />
        {recherche.trim() !== "" ? (
          trouves.length === 0 ? <p role="status" className="texte-2">{ECRAN.aucunMotifTrouve}</p> : (
            <Puces
              etiquette={ECRAN.typeEtiquette} valeur={type}
              onChange={(t) => { changerType(t); setRecherche(""); setOnglet(TYPES_AUTRES_MOTIFS.includes(t) ? "particuliers" : "courants"); }}
              options={trouves.map((t) => ({ valeur: t, libelle: LIBELLES_TYPES[t] }))}
            />
          )
        ) : onglet === "courants" || !particulierDispo ? (
          <Puces
            etiquette={ECRAN.typeEtiquette}
            valeur={type}
            onChange={changerType}
            options={d.types.filter((t) => !TYPES_AUTRES_MOTIFS.includes(t)).map((t) => ({ valeur: t, libelle: LIBELLES_TYPES[t] }))}
          />
        ) : (
          <Selecteur
            id="autre-motif" libelle={ECRAN.autresMotifs} value={TYPES_AUTRES_MOTIFS.includes(type) ? type : ""}
            onChange={(e) => { if (e.target.value) changerType(e.target.value as TypeAbsence); }}
          >
            <option value="">{ECRAN.autreMotifChoisir}</option>
            {FAMILLES_PARTICULIERES.map((f) => {
              const dispo = f.types.filter((t) => d.types.includes(t));
              return dispo.length === 0 ? null : (
                <optgroup key={f.code} label={f.libelle}>{dispo.map((t) => <option key={t} value={t}>{LIBELLES_TYPES[t]}</option>)}</optgroup>
              );
            })}
          </Selecteur>
        )}
        {d.types.length === 1 && <p className="texte-2">{ECRAN.freelanceAide(d.contrat)}</p>}
      </div>

      <Calendrier
        debut={debut as never}
        fin={fin as never}
        premierJour={maladie ? DATE_MIN : d.aujourdhui}
        aujourdhui={d.aujourdhui}
        onChange={changerDates}
      />
      {debut && fin && (
        <p role="status">{debut === fin ? `Le ${jourComplet(debut)}` : `Du ${jourComplet(debut)} au ${jourComplet(fin)}`}</p>
      )}

      <Choix checked={demiOuverte} onChange={(e) => { setDemiOuverte(e.target.checked); if (!e.target.checked) { setDebutApresMidi(false); setFinAMidi(false); } }}>
        {ECRAN.demiJournee}
      </Choix>
      {demiOuverte && (
        <div className={s.pile}>
          {unSeulJour ? (
            <GroupeChoix legende={debut ? `Le ${jourCourt(debut)}` : ECRAN.demiJournee}>
              {([["journee", ECRAN.journeeEntiere], ["matin", ECRAN.matinSeulement], ["apres_midi", ECRAN.apresMidiSeulement]] as [Demi, string][]).map(([v, l]) => (
                <Choix key={v} type="radio" name="demi-un-jour" checked={demiUnJour === v} onChange={() => choisirDemiUnJour(v)}>{l}</Choix>
              ))}
            </GroupeChoix>
          ) : (
            <>
              <GroupeChoix legende={ECRAN.jeCommence(debut ? jourCourt(debut) : "…")}>
                <Choix type="radio" name="debut" checked={!debutApresMidi} onChange={() => setDebutApresMidi(false)}>{ECRAN.matinEntier}</Choix>
                <Choix type="radio" name="debut" checked={debutApresMidi} onChange={() => setDebutApresMidi(true)}>{ECRAN.apresMidi}</Choix>
              </GroupeChoix>
              <GroupeChoix legende={ECRAN.jeTermine(fin ? jourCourt(fin) : "…")}>
                <Choix type="radio" name="fin" checked={!finAMidi} onChange={() => setFinAMidi(false)}>{ECRAN.soirEntier}</Choix>
                <Choix type="radio" name="fin" checked={finAMidi} onChange={() => setFinAMidi(true)}>{ECRAN.aMidi}</Choix>
              </GroupeChoix>
            </>
          )}
          <p className="texte-2">{ECRAN.demiAide}</p>
        </div>
      )}

      {estMaladie && (
        <fieldset className={s.pile} aria-label={ECRAN.arretTitre}>
          <legend><strong>{ECRAN.arretTitre}</strong></legend>
          <GroupeChoix legende={ECRAN.arretProlongation}>
            <Choix type="radio" name="arret-prolongation" checked={arretProlongation === "oui"} onChange={() => setArretProlongation("oui")}>{ECRAN.oui}</Choix>
            <Choix type="radio" name="arret-prolongation" checked={arretProlongation === "non"} onChange={() => setArretProlongation("non")}>{ECRAN.non}</Choix>
          </GroupeChoix>
          <Champ id="arret-date-effet" type="date" libelle={ECRAN.arretDateEffet} value={arretDateEffet} max={debut || undefined} onChange={(e) => setArretDateEffet(e.target.value)} />
          <GroupeChoix legende={ECRAN.arretSortie}>
            <Choix type="radio" name="arret-sortie" checked={arretSortie === "oui"} onChange={() => setArretSortie("oui")}>{ECRAN.oui}</Choix>
            <Choix type="radio" name="arret-sortie" checked={arretSortie === "non"} onChange={() => setArretSortie("non")}>{ECRAN.non}</Choix>
          </GroupeChoix>
          <ChampFichier id="arret-fichier-saisie" libelle={fichierArret ? fichierArret.name : ECRAN.arretChoisir} accept=".pdf,.jpg,.jpeg,.png" onChange={(ev) => setFichierArret(ev.target.files?.[0] ?? null)} />
          <p className="texte-2">{ECRAN.arretFormats}</p>
          <p className="texte-2">{ECRAN.arretAide}</p>
        </fieldset>
      )}

      {maladie ? (
        <p className="texte-2">{ECRAN.maladieSansCommentaire}</p>
      ) : commentaireOuvert ? (
        <div className={s.pileSerree}>
          <ZoneTexte id="commentaire" libelle={ECRAN.commentaire} value={commentaire} onChange={(e) => setCommentaire(e.target.value)} aide={`${commentaire.length} / 255 · ${ECRAN.aideCommentaire}`} />
          <Bouton type="button" variante="discret" onClick={() => { setCommentaire(""); setCommentaireOuvert(false); }}>{ECRAN.retirerCommentaire}</Bouton>
        </div>
      ) : (
        <Bouton type="button" variante="discret" icone="ajouter" onClick={() => setCommentaireOuvert(true)}>{ECRAN.ajouterCommentaire}</Bouton>
      )}

      {maladie ? (
        <Carte variante="doux" as="div" aria-live="polite">
          <div className={s.pileSerree}>
            {debut && fin && duree !== null && duree > 0 ? <p>{ECRAN.maladieEncart(libelleDuree(duree)).replace("Ton manager", "Ton manager")}</p> : debut && fin ? <p>{ECRAN.aucunJourBulle}</p> : <p>{ECRAN.aucuneDate}</p>}
            {estMaladie && <p>{M.rappelMaladie}</p>}
          </div>
        </Carte>
      ) : (
        bulle
      )}

      {controle && controle.ok && controle.alerteReserve && (
        <Banniere statut="attention" icone="attention">{M.alerteReserve(controle.alerteReserve.annee, controle.alerteReserve.total)}</Banniere>
      )}
      {/* RG-GTA-184 : solde insuffisant = blocage dès la saisie (le serveur contrôle de nouveau à l'envoi) */}
      {controle && !controle.ok && controle.code === "solde_insuffisant" && (
        <Banniere statut="erreur"><p>{controle.message}</p></Banniere>
      )}
      {sansValideur && !indispo && <Banniere statut="attention"><p>{M.aucunValideur}</p></Banniere>}
      {erreur && <Banniere statut="erreur"><p>{erreur}</p></Banniere>}

      <div className={s.barreEnvoi}>
        <Bouton type="submit" pleineLargeur disabled={enCours || !debut || !fin || (sansValideur && !indispo) || (controle !== null && !controle.ok && controle.code === "solde_insuffisant")}>{libelleBouton}</Bouton>
        <Bouton type="button" variante="discret" pleineLargeur disabled={enCours || !debut || !fin} onClick={() => void soumettre("brouillon")}>{ECRAN.brouillonBouton}</Bouton>
      </div>

      {message && <Toast type="info" onFermer={() => setMessage(null)}>{message}</Toast>}
      {fermeture && (
        <FenetreConfirmation
          titre={ECRAN.confirmerFermerTitre}
          libelleConfirmer={ECRAN.fermerSansEnregistrer}
          libelleAnnuler={ECRAN.continuer}
          onAnnuler={() => setFermeture(false)}
          onConfirmer={() => routeur.push("/absences")}
        >
          <p>{ECRAN.confirmerFermerTexte}</p>
        </FenetreConfirmation>
      )}
    </form>
  );
}

const M_COMMENTAIRE_EFFACE = "Le commentaire n'est pas disponible pour un arrêt maladie : je l'ai effacé.";
