"use client";
/**
 * Panneau latéral « Faire une demande d'absence » (RG-GTA-185, retour de Marie-Lou du 14/12/2026) : s'affiche à droite du calendrier dès qu'un jour
 * est choisi, sans ouvrir une seconde page. Propose les absences les plus utilisées (grisées si le solde est insuffisant) ; un clic envoie la demande
 * en journée entière. « Autre motif » (liste, demi-journée, commentaire) se déplie dans le panneau (RG-GTA-195) ; seul le circuit RH (arrêt maladie) garde le formulaire complet (lien).
 * Le navigateur n'envoie que ses choix (type, dates) ; durée, solde, valideur et statut sont recalculés par le serveur (actionEnvoyer).
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import ChampMotif from "./ChampMotif";
import { Banniere, Bouton, Carte, Choix, LienBouton, Selecteur, ZoneTexte } from "@/components/ui/base";
import { calculerDuree, type DateIso } from "@/lib/absences/calendrier";
import { ECRAN, dateFr } from "@/lib/absences/ecrans";
import { LIBELLES_TYPES } from "@/lib/absences/messages";
import { TYPES_FREQUENTS, circuitRh, typeDeduitSolde, typesAutorises, type TypeAbsence } from "@/lib/absences/regles";
import { soldeALaDate, type DemandeEnAttente } from "@/lib/absences/solde-a-date";
import { actionEnvoyer } from "@/app/(app)/absences/actions";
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

export default function PanneauDemande({ debut, fin, donnees, onFait }: { debut: DateIso; fin: DateIso; donnees: DonneesPanneau; onFait: () => void }) {
  const routeur = useRouter();
  const [enCours, setEnCours] = useState<TypeAbsence | null>(null);
  const [message, setMessage] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);
  const jours = calculerDuree({ debut, fin, debutApresMidi: false, finAMidi: false });
  const autorises = typesAutorises(donnees.contrat);
  const frequents = TYPES_FREQUENTS.filter((t) => autorises.includes(t) && t !== "Maladie");
  const possibles = frequents.filter((t) => !soldeInsuffisantPour(t, jours, donnees));
  const bloques = frequents.filter((t) => soldeInsuffisantPour(t, jours, donnees));
  // RG-GTA-195 : « Autre motif » se traite dans le panneau (pas de seconde page) ; les cas du circuit RH (arrêt maladie…) gardent le formulaire complet
  const [ouvert, setOuvert] = useState(false);
  const [autre, setAutre] = useState<TypeAbsence | null>(null);
  const [demi, setDemi] = useState<"journee" | "matin" | "apres_midi">("journee");
  const [debutApresMidi, setDebutApresMidi] = useState(false);
  const [finAMidi, setFinAMidi] = useState(false);
  const [commentaire, setCommentaire] = useState("");
  const unJour = debut === fin;
  const autresMotifs = autorises.filter((t) => !TYPES_FREQUENTS.includes(t) && !circuitRh(t));
  const lien = `/absences/nouvelle?debut=${debut}&fin=${fin}`;

  const envoyer = async (type: TypeAbsence, detail?: { debutApresMidi: boolean; finAMidi: boolean; commentaire: string }) => {
    setEnCours(type);
    setMessage(null);
    try {
      const r = await actionEnvoyer({ type, debut, fin, debutApresMidi: detail?.debutApresMidi ?? false, finAMidi: detail?.finAMidi ?? false, commentaire: detail?.commentaire ?? "" }, "envoyer");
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
          <h3 id="titre-panneau">{ECRAN.poserCes(dateFr(debut), dateFr(fin))}</h3>
          {jours === 0 ? <p className="texte-2">{ECRAN.aucunJourBulle}</p> : (
            <>
              <ul className={s.panneauListe}>
                {possibles.map((t) => (
                  <li key={t}>
                    <Bouton type="button" variante="secondaire" pleineLargeur disabled={enCours !== null} enCours={enCours === t} onClick={() => void envoyer(t)}>{LIBELLES_TYPES[t]}</Bouton>
                  </li>
                ))}
              </ul>
              {/* RG-GTA-192 (D-436) : « Autre motif, demi-journée, commentaire… » placé AVANT la rubrique « Solde insuffisant » */}
              <Bouton type="button" variante="discret" aria-expanded={ouvert} onClick={() => setOuvert(!ouvert)}>{ECRAN.panneauAutreMotif}</Bouton>
              {ouvert && (
                <div className={s.pileSerree}>
                  <ChampMotif autorises={autresMotifs} valeur={autre} onChoisir={setAutre} />
                  {unJour ? (
                    <Selecteur id="panneau-demi" libelle={ECRAN.demiJournee} value={demi} onChange={(e) => { const v = e.target.value as typeof demi; setDemi(v); setDebutApresMidi(v === "apres_midi"); setFinAMidi(v === "matin"); }}>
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
                  <ZoneTexte id="panneau-commentaire" libelle={ECRAN.panneauCommentaire} rows={2} maxLength={500} value={commentaire} onChange={(e) => setCommentaire(e.target.value)} />
                  <Bouton type="button" pleineLargeur disabled={autre === null || enCours !== null} enCours={autre !== null && enCours === autre} onClick={() => autre && void envoyer(autre, { debutApresMidi, finAMidi, commentaire })}>{ECRAN.panneauEnvoyerMotif}</Bouton>
                  <LienBouton href={lien} variante="discret">{ECRAN.panneauFormulaireComplet}</LienBouton>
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
