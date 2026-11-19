"use client";
/** Fenêtre « Annuler l'absence » d'un RH_ADMIN (A-14, RG-GTA-78) : motif obligatoire de 5 à 255 caractères. */
import { texteEchecAction } from "@/lib/erreurs-base";
import { BASE_PAS_A_JOUR } from "@/lib/libelles";
import { useState } from "react";
import { FenetreConfirmation } from "@/components/ui/interactifs";
import { ECRAN, periodeCourte, soldeTexte } from "@/lib/absences/ecrans";
import { LIBELLES_TYPES, M } from "@/lib/absences/messages";
import type { TypeAbsence } from "@/lib/absences/regles";
import { actionAnnulerParRh } from "@/app/(app)/absences/actions";
import s from "./absences.module.css";

export interface CibleAnnulation {
  id: string;
  prenom: string;
  nom: string;
  type: TypeAbsence;
  debut: string;
  fin: string;
  debutApresMidi: boolean;
  finAMidi: boolean;
  duree: number | null;
  soldeActuel: number | null;
}

export default function AnnulationRh({ cible, onFerme, onFait }: { cible: CibleAnnulation; onFerme: () => void; onFait: (message: string) => void }) {
  const [motif, setMotif] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);
  const deduit = cible.type === "CP" || cible.type === "RTT";
  const apres = deduit && cible.soldeActuel !== null && cible.duree !== null ? Math.round((cible.soldeActuel + cible.duree) * 10) / 10 : null;

  const valider = async () => {
    setErreur(null);
    setEnCours(true);
    try {
      const r = await actionAnnulerParRh(cible.id, motif);
      if (r.statut === "ok") onFait(M.annuleeParRh(r.prenom, r.typeSolde ?? "", r.solde ?? undefined));
      else if (r.statut === "echec") setErreur(r.message);
      else if (r.statut === "session") setErreur(M.sessionExpiree);
      else setErreur(texteEchecAction(r, ECRAN.erreurGenerale, BASE_PAS_A_JOUR));
    } catch {
      setErreur(ECRAN.erreurGenerale);
    } finally {
      setEnCours(false);
    }
  };

  return (
    <FenetreConfirmation
      titre={ECRAN.annulerAbsenceTitre(`${cible.prenom} ${cible.nom}`)}
      libelleConfirmer={ECRAN.annulerAbsence}
      libelleAnnuler={ECRAN.nePasAnnuler}
      enCours={enCours}
      onAnnuler={onFerme}
      onConfirmer={valider}
    >
      <div className={s.pile}>
        <p>{LIBELLES_TYPES[cible.type]} · {periodeCourte(cible)}{cible.duree !== null ? ` · ${String(cible.duree).replace(".", ",")} jours ouvrés décomptés` : ""}</p>
        {deduit && cible.soldeActuel !== null && apres !== null && <p>Son solde {cible.type} repassera de {soldeTexte(cible.soldeActuel)} à {soldeTexte(apres)}.</p>}
        <div className={s.pileSerree}>
          <label htmlFor="motif-annulation" className="libelle">{ECRAN.motifAnnulation} *</label>
          <textarea id="motif-annulation" className={s.zoneCommentaire} value={motif} onChange={(e) => setMotif(e.target.value)} maxLength={400} aria-invalid={erreur ? true : undefined} aria-describedby="motif-annulation-aide" />
          <p id="motif-annulation-aide" className={s.compteCaracteres}>{motif.length} / 255 · {ECRAN.motifAnnulationAide(cible.prenom)}</p>
        </div>
        {erreur && <p className={s.erreurLigne} role="alert">{erreur}</p>}
        <p className="texte-2">{ECRAN.actionDefinitive}</p>
      </div>
    </FenetreConfirmation>
  );
}
