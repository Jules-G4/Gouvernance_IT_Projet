"use client";
/**
 * Fenêtre « Régulariser une absence passée » d'un RH_ADMIN (RG-GTA-167, D-150), ouverte depuis la fiche du collaborateur.
 * Le navigateur n'envoie que ses choix (personne, type, dates, motif) ; durée, solde, rôle et vue sont recalculés sur le serveur.
 * Journée entière seulement (simplification) ; les demi-journées d'une absence passée se corrigent au besoin par le même écran.
 */
import { texteEchecAction } from "@/lib/erreurs-base";
import { BASE_PAS_A_JOUR } from "@/lib/libelles";
import { useState } from "react";
import { Banniere, Champ, Selecteur, ZoneTexte } from "@/components/ui/base";
import { FenetreConfirmation } from "@/components/ui/interactifs";
import { ECRAN } from "@/lib/absences/ecrans";
import { LIBELLES_TYPES, M } from "@/lib/absences/messages";
import { typesRegularisables, type TypeAbsence } from "@/lib/absences/regles";
import { actionRegulariser } from "@/app/(app)/absences/actions";
import s from "./absences.module.css";

export default function RegularisationRh({ id, prenom, nom, contrat, onFerme, onFait }: {
  id: number; prenom: string; nom: string; contrat: string; onFerme: () => void; onFait: (message: string) => void;
}) {
  const types = typesRegularisables(contrat);
  const [type, setType] = useState<TypeAbsence | "">("");
  const [debut, setDebut] = useState("");
  const [fin, setFin] = useState("");
  const [motif, setMotif] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);
  const aujourdhui = new Date().toISOString().slice(0, 10); // borne d'aide seulement : le serveur décide

  const valider = async () => {
    setErreur(null);
    setEnCours(true);
    try {
      const r = await actionRegulariser({ idCollaborateur: id, type, debut, fin: fin || debut, debutApresMidi: false, finAMidi: false, motif });
      if (r.statut === "ok") onFait(M.regulFaite(r.prenom || prenom));
      else if (r.statut === "echec") setErreur(r.message);
      else if (r.statut === "session") setErreur(M.sessionExpiree);
      else setErreur(texteEchecAction(r as never, ECRAN.erreurGenerale, BASE_PAS_A_JOUR));
    } catch {
      setErreur(ECRAN.erreurGenerale);
    } finally {
      setEnCours(false);
    }
  };

  return (
    <FenetreConfirmation
      titre={ECRAN.regulariserTitre(`${prenom} ${nom}`)}
      libelleConfirmer={ECRAN.regulariserConfirmer}
      libelleAnnuler={ECRAN.nePasAnnuler}
      enCours={enCours}
      onAnnuler={onFerme}
      onConfirmer={valider}
    >
      <div className={s.pile}>
        <p className="texte-2">{ECRAN.regulariserAide}</p>
        <Selecteur id="regul-type" libelle={`${ECRAN.typeEtiquette} *`} value={type} onChange={(e) => setType(e.target.value as TypeAbsence | "")}>
          <option value="">{ECRAN.autreMotifChoisir}</option>
          {types.map((t) => <option key={t} value={t}>{LIBELLES_TYPES[t]}</option>)}
        </Selecteur>
        <Champ id="regul-debut" type="date" libelle={`${ECRAN.regulPremierJour} *`} value={debut} max={aujourdhui} onChange={(e) => { setDebut(e.target.value); if (!fin) setFin(""); }} />
        <Champ id="regul-fin" type="date" libelle={ECRAN.regulDernierJour} value={fin} min={debut || undefined} max={aujourdhui} onChange={(e) => setFin(e.target.value)} />
        <ZoneTexte
          id="regul-motif" libelle={`${ECRAN.regulMotif} *`} value={motif} onChange={(e) => setMotif(e.target.value)} maxLength={400}
          aria-invalid={erreur ? true : undefined} aide={`${motif.length} / 255 · ${ECRAN.regulMotifAide(prenom)}`}
        />
        {erreur && <Banniere statut="erreur"><p>{erreur}</p></Banniere>}
      </div>
    </FenetreConfirmation>
  );
}
