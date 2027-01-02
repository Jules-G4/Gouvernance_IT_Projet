"use client";
/**
 * Panneau latéral « Faire une demande d'absence » (RG-GTA-185, retour de Marie-Lou du 14/12/2026) : s'affiche à droite du calendrier dès qu'un jour
 * est choisi, sans ouvrir une seconde page. Propose les absences les plus utilisées (grisées si le solde est insuffisant) ; un clic envoie la demande
 * en journée entière. « Autre motif » (liste, demi-journée, commentaire) se déplie dans le panneau (RG-GTA-195). RG-GTA-196 (retour du 15/12/2026) : plus de seconde page ;
 * l'arrêt maladie (champs de l'arrêt + justificatif) se déclare ici, y compris pour un jour passé (RG-GTA-67 : seul le circuit RH le permet) ; le panneau se ferme.
 * RG-GTA-199 (maquette « Demande d'absence – 3 états », 16/12/2026) : cartes à pastille (TT, ANR…), la carte choisie se déplie avec « Commentaire (facultatif) » et « Envoyer la demande » ; « Autre motif » se déplie avec Motif, Durée, Commentaire ; « Solde insuffisant » en pastilles grisées.
 * Le navigateur n'envoie que ses choix (type, dates) ; durée, solde, valideur et statut sont recalculés par le serveur (actionEnvoyer).
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import ChampMotif from "./ChampMotif";
import { Banniere, Bouton, Champ, ChampFichier, Choix, GroupeChoix, Selecteur, ZoneTexte } from "@/components/ui/base";
import { calculerDuree, type DateIso } from "@/lib/absences/calendrier";
import { ECRAN, jourEnToutesLettres, nombreJours } from "@/lib/absences/ecrans";
import ChampDateFr from "./ChampDateFr";
import { LIBELLES_TYPES } from "@/lib/absences/messages";
import { TYPES_FREQUENTS, circuitRh, typeDeduitSolde, typesAutorises, type TypeAbsence } from "@/lib/absences/regles";
import { soldeALaDate, type DemandeEnAttente } from "@/lib/absences/solde-a-date";
import { actionDeposerArret, actionEnvoyer } from "@/app/(app)/absences/actions";
import s from "./absences.module.css";

/** Pastille de la maquette (RG-GTA-199) : code court du type. Affichage seulement. */
const PASTILLES: Partial<Record<TypeAbsence, string>> = { CP: "CP", RTT: "RTT", TELETRAVAIL: "TT", ANR: "ANR" };
const pastille = (t: TypeAbsence) => PASTILLES[t] ?? LIBELLES_TYPES[t].slice(0, 3).toUpperCase();
const majuscule = (x: string) => `${x[0].toUpperCase()}${x.slice(1)}`;

export interface DonneesPanneau { contrat: string; cp: number | null; rtt: number | null; enAttente: DemandeEnAttente[] }

/** Vrai si le solde prévisionnel (solde − demandes en attente du même type) ne couvre pas la durée (RG-GTA-184). */
export function soldeInsuffisantPour(type: TypeAbsence, jours: number, d: DonneesPanneau): boolean {
  const t = typeDeduitSolde(type);
  if (!t) return false;
  const solde = t === "cp" ? d.cp : d.rtt;
  if (solde === null) return false;
  return jours > soldeALaDate(solde, t === "cp" ? "CP" : "RTT", d.enAttente, "9999-12-31" as DateIso, true);
}

type Detail = { debutApresMidi: boolean; finAMidi: boolean; commentaire: string; arret?: { prolongation: string; dateEffet: string; sortie: string; fichier: File | null } };

export default function PanneauDemande({ debut, fin, donnees, onFait, onFermer, onPeriode, aujourdhui }: { debut: DateIso | ""; fin: DateIso | ""; donnees: DonneesPanneau; onFait: (texte?: string) => void; /** RG-GTA-241 : « Du … au … » dans le panneau. */ onPeriode?: (debut: DateIso | "", fin: DateIso | "") => void; onFermer?: () => void; aujourdhui?: DateIso }) {
  const routeur = useRouter();
  const [enCours, setEnCours] = useState<TypeAbsence | null>(null);
  const [message, setMessage] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);
  const choisi = debut !== "";
  const jours = choisi ? calculerDuree({ debut, fin: fin || debut, debutApresMidi: false, finAMidi: false }) : 0;
  const passe = choisi && aujourdhui !== undefined && debut < aujourdhui; // RG-GTA-67 : un jour passé n'est possible que pour le circuit RH
  const autorises = typesAutorises(donnees.contrat);
  // RG-GTA-263 : le télétravail n'est pas une absence ; il a sa propre entrée (lien « Demander du télétravail ») et n'apparaît plus parmi les motifs d'absence
  const [modeTt, setModeTt] = useState(false);
  const peutTt = !passe && autorises.includes("TELETRAVAIL");
  const frequents = passe ? [] : modeTt ? (peutTt ? (["TELETRAVAIL"] as TypeAbsence[]) : []) : TYPES_FREQUENTS.filter((t) => autorises.includes(t) && t !== "Maladie" && t !== "TELETRAVAIL");
  const possibles = frequents.filter((t) => !soldeInsuffisantPour(t, jours, donnees));
  const bloques = frequents.filter((t) => soldeInsuffisantPour(t, jours, donnees));
  // RG-GTA-195 : « Autre motif » se traite dans le panneau (pas de seconde page) ; les cas du circuit RH (arrêt maladie…) gardent le formulaire complet
  const [ouvert, setOuvert] = useState(false);
  const [rapide, setRapide] = useState<TypeAbsence | null>(null); // choix d'une carte : ne soumet JAMAIS, seul « Envoyer la demande » envoie
  const [autre, setAutre] = useState<TypeAbsence | null>(null);
  const [demi, setDemi] = useState<"journee" | "matin" | "apres_midi">("journee");
  const [debutApresMidi, setDebutApresMidi] = useState(false);
  const [finAMidi, setFinAMidi] = useState(false);
  const [commentaire, setCommentaire] = useState("");
  const [prolongation, setProlongation] = useState("");
  const [dateEffet, setDateEffet] = useState("");
  const [sortie, setSortie] = useState("");
  const [fichier, setFichier] = useState<File | null>(null);
  const unJour = debut === fin || fin === "";
  const autresMotifs = autorises.filter((t) => !TYPES_FREQUENTS.includes(t) && (!passe || circuitRh(t)));
  const maladie = autre === "Maladie";
  const peutMaladie = autorises.includes("Maladie");

  const disponible = (t: TypeAbsence) => {
    const k = typeDeduitSolde(t);
    const solde = k === "cp" ? donnees.cp : k === "rtt" ? donnees.rtt : null;
    return solde === null ? 0 : soldeALaDate(solde, k === "cp" ? "CP" : "RTT", donnees.enAttente, "9999-12-31" as DateIso, true);
  };
  const joursDemande = choisi ? calculerDuree({ debut, fin: fin || debut, debutApresMidi, finAMidi }) : 0;
  /** RG-GTA-242 : avant l'envoi, nombre de jours et solde après la demande. */
  const recap = (t: TypeAbsence) => {
    const base = ECRAN.recapJours(nombreJours(joursDemande), joursDemande > 1);
    return typeDeduitSolde(t) ? `${base} · ${ECRAN.recapApres(nombreJours(Math.round((disponible(t) - joursDemande) * 10) / 10), LIBELLES_TYPES[t])}` : base;
  };
  const choixDuree = unJour ? (
    <Selecteur ordreFixe id="panneau-demi" libelle={ECRAN.panneauDuree} value={demi} onChange={(e) => { const v = e.target.value as typeof demi; setDemi(v); setDebutApresMidi(v === "apres_midi"); setFinAMidi(v === "matin"); }}>
      <option value="journee">{ECRAN.journeeEntiere}</option>
      <option value="matin">{ECRAN.matinSeulement}</option>
      <option value="apres_midi">{ECRAN.apresMidiSeulement}</option>
    </Selecteur>
  ) : (
    <>
      <Choix checked={debutApresMidi} onChange={(e) => setDebutApresMidi(e.target.checked)}>{ECRAN.apresMidi}</Choix>
      <Choix checked={finAMidi} onChange={(e) => setFinAMidi(e.target.checked)}>{ECRAN.aMidi}</Choix>
    </>
  );

  const envoyer = async (type: TypeAbsence, detail?: Detail) => {
    if (!choisi) return;
    const f = fin || debut;
    setEnCours(type);
    setMessage(null);
    try {
      const r = await actionEnvoyer({ type, debut, fin: f, debutApresMidi: detail?.debutApresMidi ?? false, finAMidi: detail?.finAMidi ?? false, commentaire: circuitRh(type) ? "" : detail?.commentaire ?? "", arretProlongation: detail?.arret?.prolongation ?? "", arretDateEffet: detail?.arret?.dateEffet ?? "", arretSortieAutorisee: detail?.arret?.sortie ?? "" } as never, "envoyer");
      if (r.statut === "ok" && type === "Maladie" && detail?.arret?.fichier) {
        const fd = new FormData();
        fd.set("fichier", detail.arret.fichier);
        const depot = await actionDeposerArret(r.id, fd);
        if (depot.statut !== "ok") { setMessage({ type: "erreur", texte: ECRAN.arretFichierEchec }); onFait(); routeur.refresh(); return; }
      }
      if (r.statut === "ok") {
        const deduit = typeDeduitSolde(type);
        const n = calculerDuree({ debut, fin: f, debutApresMidi: detail?.debutApresMidi ?? false, finAMidi: detail?.finAMidi ?? false });
        const texte = deduit && n > 0 ? ECRAN.envoyeeReserve(nombreJours(n), n > 1, LIBELLES_TYPES[type], nombreJours(Math.round((disponible(type) - n) * 10) / 10)) : ECRAN.panneauEnvoyee;
        setMessage({ type: "succes", texte }); onFait(texte); routeur.refresh();
      }
      else if (r.statut === "echec") setMessage({ type: "erreur", texte: r.message });
      else setMessage({ type: "erreur", texte: ECRAN.erreurGenerale });
    } catch {
      setMessage({ type: "erreur", texte: ECRAN.erreurGenerale });
    } finally {
      setEnCours(null);
    }
  };

  const sousTitre = choisi ? (unJour ? majuscule(jourEnToutesLettres(debut)) : ECRAN.panneauDuDebutAuFin(jourEnToutesLettres(debut), jourEnToutesLettres(fin as DateIso))) : null;
  const razDuree = () => { setDemi("journee"); setDebutApresMidi(false); setFinAMidi(false); };
  const choisirRapide = (t: TypeAbsence) => { setRapide(rapide === t ? null : t); setOuvert(false); setCommentaire(""); razDuree(); };
  const basculerAutre = () => { setRapide(null); setOuvert(!ouvert); setCommentaire(""); razDuree(); };
  const zoneCommentaire = <ZoneTexte id="panneau-commentaire" libelle={ECRAN.panneauCommentaire} rows={2} maxLength={500} value={commentaire} onChange={(e) => setCommentaire(e.target.value)} />;

  const carte = (t: TypeAbsence) => (
    <li key={t} className={`${s.carteMotif} ${rapide === t ? s.carteMotifChoisie : ""}`}>
                    <button type="button" className={s.carteMotifBouton} aria-pressed={rapide === t} aria-expanded={rapide === t} disabled={enCours !== null} onClick={() => choisirRapide(t)}>
                      <span aria-hidden="true" className={s.pastilleMotif}>{pastille(t)}</span>
                      <span className={s.carteMotifLibelle}>{LIBELLES_TYPES[t]}</span>
                      {rapide === t && <svg aria-hidden="true" className={s.carteMotifCoche} width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#3F4B8C" /><path d="M7 12.5l3.5 3.5 6.5-7" fill="none" stroke="#fff" strokeWidth="2.5" /></svg>}
                    </button>
                    {rapide === t && (
                      <div className={s.carteMotifCorps}>
                        {choixDuree}
                        <p className="texte-2" role="status">{recap(t)}</p>
                        {zoneCommentaire}
                        <div className={s.boutonEnvoi}><Bouton type="button" pleineLargeur disabled={enCours !== null} enCours={enCours === t} onClick={() => void envoyer(t, { debutApresMidi, finAMidi, commentaire })}>{ECRAN.panneauEnvoyerMotif}</Bouton></div>
                      </div>
                    )}
                  </li>
  );

  return (
    <aside className={s.panneau} aria-labelledby="titre-panneau">
      <div className={s.feuille}>
        <div className={s.feuilleContenu}>
          <div aria-hidden="true" className={s.feuillePoignee} />
          <div className={s.panneauEntete}>
            <div style={{ flex: 1 }}>
              <h3 id="titre-panneau" className={s.feuilleTitre}>{ECRAN.panneauTitre}</h3>
              {sousTitre && <p className={s.panneauDate}>{sousTitre}</p>}
            </div>
            {onFermer && (
              <button type="button" className={s.feuilleFermer} onClick={onFermer} aria-label={ECRAN.panneauFermer}>
                <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            )}
          </div>
          {choisi && onPeriode && (
            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginBottom: "0.5rem" }}>
              <label className={s.champDate}><span>{ECRAN.panneauDu}</span><ChampDateFr valeur={debut} onDate={(d) => { if (d) onPeriode(d, fin && fin >= d ? fin : ""); }} /></label>
              <label className={s.champDate}><span>{ECRAN.panneauAu}</span><ChampDateFr valeur={fin || debut} onDate={(d) => { if (d) onPeriode(debut, d >= debut ? d : debut); }} /></label>
            </div>
          )}
          {!choisi ? <p className="texte-2">{ECRAN.panneauChoisirJour}</p> : jours === 0 && !passe ? <p className="texte-2">{ECRAN.aucunJourBulle}</p> : (
            <>
              {modeTt && (
                <div className={s.pileSerree}>
                  <h4 className={s.titreSoldeInsuffisant}>{ECRAN.panneauTempsTravail}</h4>
                  <ul className={s.panneauCartes}>{possibles.map(carte)}</ul>
                  <button type="button" className={s.lienDiscret} onClick={() => setModeTt(false)}>{ECRAN.retourAbsences}</button>
                </div>
              )}
              {!modeTt && <ul className={s.panneauCartes}>
                {possibles.map(carte)}
                {/* RG-GTA-192 (D-436) : « Autre motif » placé AVANT la rubrique « Solde insuffisant » ; RG-GTA-197 : arrêt maladie compris, bouton et non lien */}
                <li className={`${s.carteMotif} ${ouvert ? s.carteMotifChoisie : ""}`}>
                  <button type="button" className={s.carteMotifBouton} aria-pressed={ouvert} aria-expanded={ouvert} aria-controls="panneau-autre-motif" onClick={basculerAutre}>
                    <span aria-hidden="true" className={`${s.pastilleMotif} ${s.pastilleAutre}`}>…</span>
                    <span className={s.carteMotifLibelle}>{ECRAN.panneauAutreMotif}<span className={s.carteMotifAide}>{ECRAN.panneauAutreMotifAide}</span></span>
                    {ouvert && <svg aria-hidden="true" className={s.carteMotifCoche} width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#3F4B8C" /><path d="M7 12.5l3.5 3.5 6.5-7" fill="none" stroke="#fff" strokeWidth="2.5" /></svg>}
                  </button>
                  {ouvert && (
                    <div className={s.carteMotifCorps} id="panneau-autre-motif">
                      <ChampMotif autorises={peutMaladie ? ["Maladie", ...autresMotifs] : autresMotifs} avecMaladie valeur={autre} onChoisir={setAutre} />
                      {maladie && (
                        <fieldset className={s.pileSerree} aria-label={ECRAN.arretTitre}>
                          <legend><strong>{ECRAN.arretTitre}</strong></legend>
                          <GroupeChoix legende={ECRAN.arretProlongation}>
                            <Choix type="radio" name="panneau-arret-prolongation" checked={prolongation === "oui"} onChange={() => setProlongation("oui")}>{ECRAN.oui}</Choix>
                            <Choix type="radio" name="panneau-arret-prolongation" checked={prolongation === "non"} onChange={() => setProlongation("non")}>{ECRAN.non}</Choix>
                          </GroupeChoix>
                          <Champ id="panneau-arret-date-effet" type="date" libelle={ECRAN.arretDateEffet} value={dateEffet} max={debut || undefined} onChange={(e) => setDateEffet(e.target.value)} />
                          <GroupeChoix legende={ECRAN.arretSortie}>
                            <Choix type="radio" name="panneau-arret-sortie" checked={sortie === "oui"} onChange={() => setSortie("oui")}>{ECRAN.oui}</Choix>
                            <Choix type="radio" name="panneau-arret-sortie" checked={sortie === "non"} onChange={() => setSortie("non")}>{ECRAN.non}</Choix>
                          </GroupeChoix>
                          <ChampFichier id="panneau-arret-fichier" libelle={fichier ? fichier.name : ECRAN.arretChoisir} accept=".pdf,.jpg,.jpeg,.png" onChange={(ev) => setFichier(ev.target.files?.[0] ?? null)} />
                          <p className="texte-2">{ECRAN.arretFormats}</p>
                          <p className="texte-2">{ECRAN.arretAide}</p>
                        </fieldset>
                      )}
                      {choixDuree}
                      {autre !== null && circuitRh(autre) ? <p className="texte-2">{ECRAN.maladieSansCommentaire}</p> : zoneCommentaire}
                      <div className={s.boutonEnvoi}><Bouton type="button" pleineLargeur disabled={autre === null || enCours !== null} enCours={autre !== null && enCours === autre} onClick={() => autre && void envoyer(autre, { debutApresMidi, finAMidi, commentaire, arret: maladie ? { prolongation, dateEffet, sortie, fichier } : undefined })}>{maladie ? ECRAN.declarerArret : ECRAN.panneauEnvoyerMotif}</Bouton></div>
                    </div>
                  )}
                </li>
              </ul>}
              {!modeTt && peutTt && <button type="button" className={s.lienDiscret} onClick={() => setModeTt(true)}>{ECRAN.demanderTeletravail}</button>}
              {/* RG-GTA-191 : les motifs grisés (solde insuffisant) sont rangés sous leur propre rubrique, en pastilles (RG-GTA-199) */}
              {bloques.length > 0 && (
                <div className={s.pileSerree}>
                  <h4 className={s.titreSoldeInsuffisant}>{ECRAN.panneauSoldeInsuffisant}</h4>
                  <ul className={s.pastillesBloquees}>
                    {bloques.map((t) => (
                      <li key={t}>
                        <button type="button" disabled className={s.pastilleBloquee}>
                          <span aria-hidden="true" className={`${s.pastilleMotif} ${s.pastilleGrisee}`}>{pastille(t)}</span>
                          {LIBELLES_TYPES[t]}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
          {message && <Banniere statut={message.type === "succes" ? "succes" : "erreur"}><p role="status">{message.texte}</p></Banniere>}
        </div>
      </div>
    </aside>
  );
}
