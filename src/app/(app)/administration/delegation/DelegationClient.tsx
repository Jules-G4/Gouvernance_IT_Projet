"use client";
/** A-13 : créer et révoquer une délégation. Le délégant n'est jamais envoyé : c'est la personne connectée. */
import { texteEchecAction } from "@/lib/erreurs-base";
import { BASE_PAS_A_JOUR } from "@/lib/libelles";
import { useRouter } from "next/navigation";
import { useState } from "react";
import s from "@/components/absences/absences.module.css";
import { Badge, Banniere, Bouton, Carte } from "@/components/ui/base";
import { FenetreConfirmation, Toast } from "@/components/ui/interactifs";
import { ECRAN } from "@/lib/absences/ecrans";
import type { EcranDelegation, LigneDelegation } from "@/lib/absences/services";
import { actionCreerDelegation, actionRevoquerDelegation } from "../../absences/actions";
import ui from "@/components/ui/ui.module.css";

const ETATS: Record<LigneDelegation["etat"], { statut: "info" | "neutre" | "attention"; libelle: string }> = {
  en_cours: { statut: "attention", libelle: ECRAN.enCours }, a_venir: { statut: "neutre", libelle: ECRAN.aVenirBadge },
  terminee: { statut: "neutre", libelle: ECRAN.terminee }, revoquee: { statut: "neutre", libelle: ECRAN.revoquee },
};

export default function DelegationClient({ d }: { d: EcranDelegation }) {
  const routeur = useRouter();
  const [delegataire, setDelegataire] = useState("");
  const [debut, setDebut] = useState("");
  const [fin, setFin] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [revoquer, setRevoquer] = useState(false);
  const [enCours, setEnCours] = useState(false);

  const creer = async (e: React.FormEvent) => {
    e.preventDefault();
    setErreur(null);
    setEnCours(true);
    try {
      const r = await actionCreerDelegation(delegataire, debut, fin);
      if (r.statut === "ok") { setToast(r.message); setDelegataire(""); setDebut(""); setFin(""); routeur.refresh(); }
      else if (r.statut === "echec") setErreur(r.message);
      else setErreur(texteEchecAction(r, ECRAN.erreurGenerale, BASE_PAS_A_JOUR));
    } catch {
      setErreur(ECRAN.erreurGenerale);
    } finally {
      setEnCours(false);
    }
  };

  const confirmerRevocation = async () => {
    if (!d.actuelle) return;
    setEnCours(true);
    try {
      const r = await actionRevoquerDelegation(d.actuelle.id);
      setToast(r.statut === "ok" ? r.message : texteEchecAction(r, ECRAN.erreurGenerale, BASE_PAS_A_JOUR));
      routeur.refresh();
    } finally {
      setEnCours(false);
      setRevoquer(false);
    }
  };

  const nom = (l: LigneDelegation) => `${l.delegataire.prenom} ${l.delegataire.nom}`;
  const a = d.actuelle;
  return (
    <div className={s.pile}>
      <h1>{ECRAN.titreDelegation}</h1>
      <p>{ECRAN.delegationIntro(d.services.join(", "))}</p>

      {a ? (
        <Carte>
          <div className={s.pile}>
            <div className={s.statutLigne}>
              <Badge statut={ETATS[a.etat].statut}>{ETATS[a.etat].libelle}</Badge>
              <span>{ECRAN.traiteTesDemandes(nom(a), a.debut, a.fin)}</span>
            </div>
            <div className={s.actions}><Bouton variante="secondaire" onClick={() => setRevoquer(true)} pleineLargeurMobile>{ECRAN.revoquer}</Bouton></div>
            <p className={s.meta}>{ECRAN.uneSeuleDelegation}</p>
          </div>
        </Carte>
      ) : (
        <form className={s.formulaire} onSubmit={creer} noValidate>
          <div className="champ">
            <label htmlFor="delegataire" className={ui.libelle}>{ECRAN.delegataire} *</label>
            <select id="delegataire" className={ui.saisie} value={delegataire} onChange={(e) => setDelegataire(e.target.value)} aria-describedby="aide-delegataire">
              <option value="">{ECRAN.choisisPersonne}</option>
              {d.candidats.map((c) => <option key={c.id} value={c.id}>{c.prenom} {c.nom} ({c.id})</option>)}
            </select>
            <p id="aide-delegataire" className={ui.aide}>{ECRAN.aideDelegataire}</p>
          </div>
          <div className={s.rangee}>
            <div className="champ">
              <label htmlFor="du" className={ui.libelle}>{ECRAN.du} *</label>
              <input id="du" type="date" className={ui.saisie} value={debut} min="2026-01-01" max="2027-12-31" onChange={(e) => setDebut(e.target.value)} />
            </div>
            <div className="champ">
              <label htmlFor="au" className={ui.libelle}>{ECRAN.au} *</label>
              <input id="au" type="date" className={ui.saisie} value={fin} min="2026-01-01" max="2027-12-31" onChange={(e) => setFin(e.target.value)} />
            </div>
          </div>
          <p className={s.meta}>{ECRAN.aideDates}</p>
          {erreur && <Banniere statut="erreur"><p>{erreur}</p></Banniere>}
          <div><Bouton type="submit" disabled={enCours} pleineLargeurMobile>{ECRAN.creerDelegation}</Bouton></div>
        </form>
      )}

      {d.historique.length > 0 && (
        <section className={s.pile} aria-labelledby="titre-histo-delegation">
          <h2 id="titre-histo-delegation">{ECRAN.historiqueDelegations}</h2>
          <ul className={s.liste}>
            {d.historique.map((l) => (
              <li key={l.id} className={s.statutLigne}>
                <Badge statut={ETATS[l.etat].statut}>{ETATS[l.etat].libelle}</Badge>
                <span>{ECRAN.traiteTesDemandes(nom(l), l.debut, l.fin)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {revoquer && a && (
        <FenetreConfirmation titre={ECRAN.revoquerTitre(nom(a))} libelleConfirmer={ECRAN.revoquer} libelleAnnuler={ECRAN.garderDelegation} enCours={enCours} onAnnuler={() => setRevoquer(false)} onConfirmer={confirmerRevocation}>
          <p>{ECRAN.revoquerTexte}</p>
        </FenetreConfirmation>
      )}
      {toast && <Toast onFermer={() => setToast(null)}>{toast}</Toast>}
    </div>
  );
}
