"use client";
/**
 * Panneau latéral « Faire une demande d'absence » (RG-GTA-185, retour de Marie-Lou du 14/12/2026) : s'affiche à droite du calendrier dès qu'un jour
 * est choisi, sans ouvrir une seconde page. Propose les absences les plus utilisées (grisées si le solde est insuffisant) ; un clic envoie la demande
 * en journée entière. « Autre motif » (liste, demi-journée, commentaire) se déplie dans le panneau (RG-GTA-195). RG-GTA-196 (retour du 15/12/2026) : plus de seconde page ;
 * l'arrêt maladie (champs de l'arrêt + justificatif) se déclare ici, y compris pour un jour passé (RG-GTA-67 : seul le circuit RH le permet) ; le panneau se ferme.
 * Le navigateur n'envoie que ses choix (type, dates) ; durée, solde, valideur et statut sont recalculés par le serveur (actionEnvoyer).
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import ChampMotif from "./ChampMotif";
import { Banniere, Bouton, Carte, Champ, ChampFichier, Choix, GroupeChoix, Selecteur, ZoneTexte } from "@/components/ui/base";
import { calculerDuree, type DateIso } from "@/lib/absences/calendrier";
import { ECRAN, dateFr } from "@/lib/absences/ecrans";
import { LIBELLES_TYPES } from "@/lib/absences/messages";
import { TYPES_FREQUENTS, circuitRh, typeDeduitSolde, typesAutorises, type TypeAbsence } from "@/lib/absences/regles";
import { soldeALaDate, type DemandeEnAttente } from "@/lib/absences/solde-a-date";
import { actionDeposerArret, actionEnvoyer } from "@/app/(app)/absences/actions";
import s from "./absences.module.css";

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

export default function PanneauDemande({ debut, fin, donnees, onFait, onFermer, aujourdhui }: { debut: DateIso | ""; fin: DateIso | ""; donnees: DonneesPanneau; onFait: () => void; onFermer?: () => void; aujourdhui?: DateIso }) {
  const routeur = useRouter();
  const [enCours, setEnCours] = useState<TypeAbsence | null>(null);
  const [message, setMessage] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);
  const choisi = debut !== "";
  const jours = choisi ? calculerDuree({ debut, fin: fin || debut, debutApresMidi: false, finAMidi: false }) : 0;
  const passe = choisi && aujourdhui !== undefined && debut < aujourdhui; // RG-GTA-67 : un jour passé n'est possible que pour le circuit RH
  const autorises = typesAutorises(donnees.contrat);
  const frequents = passe ? [] : TYPES_FREQUENTS.filter((t) => autorises.includes(t) && t !== "Maladie");
  const possibles = frequents.filter((t) => !soldeInsuffisantPour(t, jours, donnees));
  const bloques = frequents.filter((t) => soldeInsuffisantPour(t, jours, donnees));
  // RG-GTA-195 : « Autre motif » se traite dans le panneau (pas de seconde page) ; les cas du circuit RH (arrêt maladie…) gardent le formulaire complet
  const [ouvert, setOuvert] = useState(false);
  const [rapide, setRapide] = useState<TypeAbsence | null>(null); // choix d'une puce : ne soumet JAMAIS, seul « OK » envoie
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
      if (r.statut === "ok") { setMessage({ type: "succes", texte: ECRAN.panneauEnvoyee }); onFait(); routeur.refresh(); }
      else if (r.statut === "echec") setMessage({ type: "erreur", texte: r.message });
      else setMessage({ type: "erreur", texte: ECRAN.erreurGenerale });
    } catch {
      setMessage({ type: "erreur", texte: ECRAN.erreurGenerale });
    } finally {
      setEnCours(null);
    }
  };

  return (
    <aside className={s.panneau} aria-labelledby="titre-panneau">
      <Carte as="div">
        <div className={s.pileSerree}>
          <div className={s.panneauEntete}>
            <h3 id="titre-panneau">{choisi ? ECRAN.poserCes(dateFr(debut), dateFr(fin || debut)) : ECRAN.poser}</h3>
            {onFermer && <Bouton type="button" variante="discret" compact icone="croix" onClick={onFermer} aria-label={ECRAN.panneauFermer}>{ECRAN.panneauFermer}</Bouton>}
          </div>
          {!choisi ? <p className="texte-2">{ECRAN.panneauChoisirJour}</p> : jours === 0 && !passe ? <p className="texte-2">{ECRAN.aucunJourBulle}</p> : (
            <>
              <ul className={s.panneauListe}>
                {possibles.map((t) => (
                  <li key={t}>
                    <Bouton type="button" variante="secondaire" pleineLargeur disabled={enCours !== null} enCours={enCours === t} aria-pressed={rapide === t} onClick={() => { setRapide(t); setOuvert(false); }}>{LIBELLES_TYPES[t]}</Bouton>
                  </li>
                ))}
              </ul>
              {rapide !== null && !ouvert && (
                <Bouton type="button" pleineLargeur disabled={enCours !== null} enCours={enCours === rapide} onClick={() => void envoyer(rapide)}>{ECRAN.panneauOk}</Bouton>
              )}
              {/* RG-GTA-192 (D-436) : « Autre motif, demi-journée, commentaire… » placé AVANT la rubrique « Solde insuffisant » */}
              {/* RG-GTA-197 : tous les autres motifs, arrêt maladie compris, sont dans ce menu déroulant (bouton, pas lien) */}
              <Bouton type="button" variante="secondaire" pleineLargeur icone="chevronBas" aria-expanded={ouvert} aria-controls="panneau-autre-motif" onClick={() => { setRapide(null); setOuvert(!ouvert); }}>{ECRAN.panneauAutreMotif}</Bouton>
              {ouvert && (
                <div className={s.pileSerree} id="panneau-autre-motif">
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
                  {unJour ? (
                    <Selecteur ordreFixe id="panneau-demi" libelle={ECRAN.demiJournee} value={demi} onChange={(e) => { const v = e.target.value as typeof demi; setDemi(v); setDebutApresMidi(v === "apres_midi"); setFinAMidi(v === "matin"); }}>
                      <option value="journee">{ECRAN.journeeEntiere}</option>
                      <option value="matin">{ECRAN.matinSeulement}</option>
                      <option value="apres_midi">{ECRAN.apresMidiSeulement}</option>
                    </Selecteur>
                  ) : (
                    <>
                      <Choix checked={debutApresMidi} onChange={(e) => setDebutApresMidi(e.target.checked)}>{ECRAN.apresMidi}</Choix>
                      <Choix checked={finAMidi} onChange={(e) => setFinAMidi(e.target.checked)}>{ECRAN.aMidi}</Choix>
                    </>
                  )}
                  {autre !== null && circuitRh(autre) ? <p className="texte-2">{ECRAN.maladieSansCommentaire}</p> : <ZoneTexte id="panneau-commentaire" libelle={ECRAN.panneauCommentaire} rows={2} maxLength={500} value={commentaire} onChange={(e) => setCommentaire(e.target.value)} />}
                  <Bouton type="button" pleineLargeur disabled={autre === null || enCours !== null} enCours={autre !== null && enCours === autre} onClick={() => autre && void envoyer(autre, { debutApresMidi, finAMidi, commentaire, arret: maladie ? { prolongation, dateEffet, sortie, fichier } : undefined })}>{maladie ? ECRAN.declarerArret : ECRAN.panneauEnvoyerMotif}</Bouton>
                </div>
              )}
              {/* RG-GTA-191 : les motifs grisés (solde insuffisant) sont rangés sous leur propre rubrique */}
              {bloques.length > 0 && (
                <div className={s.pileSerree}>
                  <h4>{ECRAN.panneauSoldeInsuffisant}</h4>
                  <ul className={s.panneauListe}>
                    {bloques.map((t) => <li key={t}><Bouton type="button" variante="secondaire" pleineLargeur disabled>{LIBELLES_TYPES[t]}</Bouton></li>)}
                  </ul>
                </div>
              )}
            </>
          )}
          {message && <Banniere statut={message.type === "succes" ? "succes" : "erreur"}><p role="status">{message.texte}</p></Banniere>}
        </div>
      </Carte>
    </aside>
  );
}
