"use client";
/**
 * D-683 (RG-ONB-PAR-10 à 13) : « Parcours appliqué » et « Tâches proposées par Jules » de la fiche d'onboarding (RH seulement). Chaque proposition cite l'extrait qui la justifie ;
 * rien n'est ajouté sans le clic « Ajouter » (le serveur recalcule la proposition à partir de son code). Les tâches ajoutées se cochent ici.
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { actionAjouterTacheProposee, actionCocherTacheAjoutee } from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, Carte, Choix } from "@/components/ui/base";
import type { PropositionsVue } from "@/lib/recrutement/parcours-onboarding";
import { dateFr } from "@/lib/recrutement/regles";
import s from "./recrutement.module.css";

export default function PropositionsTaches({ onboardingId, vue }: { onboardingId: string; vue: PropositionsVue }) {
  const routeur = useRouter();
  const [occupe, setOccupe] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  async function lancer(cle: string, f: () => Promise<{ statut: string; message?: string }>) {
    setOccupe(cle); setErreur(null);
    try { const r = await f(); if (r.statut === "ok") routeur.refresh(); else setErreur(r.message ?? "Oups, ça n'a pas marché : rien n'a été modifié."); } catch { setErreur("Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie."); }
    setOccupe(null);
  }
  return (
    <Carte>
      <section className={s.pile} aria-labelledby="t-parcours">
        <div style={{ display: "flex", justifyContent: "space-between", gap: "var(--jules-esp-3)", flexWrap: "wrap", alignItems: "center" }}>
          <h2 id="t-parcours">Parcours appliqué</h2><Badge statut="neutre">Modèle</Badge>
        </div>
        <p>« {vue.famille} » · {vue.nbTachesTypes} tâches types, en plus des 6 tâches communes. Famille déduite de l&apos;intitulé du poste et de la fiche de poste.</p>
        {erreur && <Banniere statut="erreur"><p>{erreur}</p></Banniere>}
        {vue.ajoutees.length > 0 && (
          <ul className={s.taches} aria-label="Tâches du parcours ajoutées">
            {vue.ajoutees.map((t) => (
              <li key={t.code} className={s.tache}>
                <Choix checked={t.cochee} disabled={occupe === t.code} onChange={(e) => lancer(t.code, () => actionCocherTacheAjoutee(onboardingId, t.code, e.target.checked))}>{t.libelle}</Choix>
                <span className={s.meta}>Pour le {dateFr(t.echeance)} · Responsable : {t.responsable}</span>
              </li>
            ))}
          </ul>
        )}
        {vue.propositions.length > 0 && (
          <>
            <h3>{vue.propositions.length} tâche{vue.propositions.length > 1 ? "s" : ""} proposée{vue.propositions.length > 1 ? "s" : ""} par Jules <Badge statut="attention">À valider</Badge></h3>
            <p className="legende">Extraites de la fiche de poste et du métier. Rien n&apos;est ajouté sans ton accord.</p>
            <ul className={s.listePropositions}>
              {vue.propositions.map((p) => (
                <li key={p.code} className={s.ligneProposition}>
                  <span className={s.cellulePrincipale}><strong>{p.libelle}</strong><span className={s.meta}>« {p.extrait} » · pour le {dateFr(p.echeance)} · {p.responsable}</span></span>
                  <Bouton variante="secondaire" compact enCours={occupe === p.code} onClick={() => lancer(p.code, () => actionAjouterTacheProposee(onboardingId, p.code))}>Ajouter</Bouton>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </Carte>
  );
}
