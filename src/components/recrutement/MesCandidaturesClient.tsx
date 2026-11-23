"use client";
/**
 * « Mes candidatures » (RI-03) : l'état est toujours dit en mot ET en icône ; le retrait passe toujours par une confirmation qui rappelle la conservation (RG-INT-10, 12).
 * Aucun motif, aucune note, aucun nombre de candidats, aucun classement : le serveur n'envoie rien de tout cela.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { actionRetirerCandidature } from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, Carte, EtatVide, LienBouton, type Statut } from "@/components/ui/base";
import { FenetreConfirmation, Toast } from "@/components/ui/interactifs";
import type { NomIcone } from "@/components/ui/Icone";
import type { EtatInterne, LigneMaCandidature } from "@/lib/recrutement/interne";
import { texteCode } from "@/lib/recrutement/messages";
import { dateFr } from "@/lib/recrutement/regles";
import s from "./recrutement.module.css";

export const BADGE_ETAT: Record<EtatInterne, { statut: Statut; icone: NomIcone }> = {
  "Reçue": { statut: "information", icone: "info" }, "En cours": { statut: "attention", icone: "historique" }, "Retenue": { statut: "succes", icone: "coche" },
  "Non retenue": { statut: "neutre", icone: "croix" }, "Retirée": { statut: "inactif", icone: "cercle" },
};

/** Date de conservation d'un retrait fait aujourd'hui : même jour, 2 ans plus tard (la confirmation l'annonce avant d'agir). */
const dans2Ans = (iso: string) => { const [a, m, j] = iso.split("-").map(Number); const d = new Date(Date.UTC(a + 2, m, 0)).getUTCDate(); return `${a + 2}-${String(m).padStart(2, "0")}-${String(Math.min(j, d)).padStart(2, "0")}`; };

export default function MesCandidaturesClient({ lignes, aujourdhui }: { lignes: LigneMaCandidature[]; aujourdhui?: string }) {
  const routeur = useRouter();
  const [retrait, setRetrait] = useState<LigneMaCandidature | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const jour = aujourdhui ?? new Date().toISOString().slice(0, 10);

  async function confirmer() {
    if (!retrait || occupe) return;
    setOccupe(true); setErreur(null);
    try {
      const r = await actionRetirerCandidature(retrait.id);
      if (r.statut === "ok") { setRetrait(null); setToast("Ta candidature est retirée."); routeur.refresh(); }
      else setErreur("message" in r && typeof r.message === "string" ? r.message : texteCode("INT_RETRAIT_IMPOSSIBLE"));
    } catch { setErreur(texteCode("INT_ENVOI")); } finally { setOccupe(false); }
  }

  return (
    <div className={s.pile}>
      <div className={s.entete}><h1>Mes candidatures</h1><div className={s.actions}><LienBouton href="/recrutement" variante="secondaire">Voir les offres ouvertes</LienBouton></div></div>
      {toast && <Toast type="succes" onFermer={() => setToast(null)}>{toast}</Toast>}
      {lignes.length === 0 ? (
        <EtatVide icone="info" titre="Tu n'as encore postulé à aucune offre."><Link href="/recrutement">Voir les offres ouvertes</Link></EtatVide>
      ) : (
        <ul className={s.cartesOffres}>
          {lignes.map((l) => (
            <li key={l.id}>
              <Carte as="article" className={s.offre}>
                <h2>{l.offre}</h2>
                <p className={s.meta}>Envoyée le {dateFr(l.envoyeeLe)}</p>
                <div className={s.badges}><Badge statut={BADGE_ETAT[l.etat].statut} icone={BADGE_ETAT[l.etat].icone}>{l.etat}</Badge></div>
                {l.conserveeJusqua && <p className="legende">Conservée jusqu&apos;au {dateFr(l.conserveeJusqua)} par le service RH.</p>}
                {l.peutRetirer && <div className={s.actions}><Bouton variante="secondaire" compact onClick={() => { setErreur(null); setRetrait(l); }}>Retirer</Bouton></div>}
              </Carte>
            </li>
          ))}
        </ul>
      )}
      <Banniere statut="info"><p>Pour avoir un retour sur une candidature, parles-en au service RH.</p></Banniere>
      {retrait && (
        <FenetreConfirmation
          titre="Retirer ta candidature ?" libelleConfirmer={occupe ? "Retrait…" : "Oui, retirer"} libelleAnnuler="Garder ma candidature" danger enCours={occupe}
          onAnnuler={() => setRetrait(null)} onConfirmer={confirmer}
        >
          <div className={s.pile}>
            <p>Elle sera conservée jusqu&apos;au {dateFr(dans2Ans(jour))} par le service RH. Tu ne pourras plus postuler à cette offre. Si un entretien est prévu, il sera annulé.</p>
            {erreur && <Banniere statut="erreur"><p role="alert">{erreur}</p></Banniere>}
          </div>
        </FenetreConfirmation>
      )}
    </div>
  );
}
