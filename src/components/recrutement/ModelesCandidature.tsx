"use client";
/**
 * Modèles à copier pour le candidat : proposition (RH, carte « Offre envoyée ») et convocation (par entretien planifié).
 * Même principe que le refus : aucun envoi, le texte est copié puis collé dans la messagerie.
 */
import { useState } from "react";
import { Banniere, Bouton, Repliable, ZoneTexte } from "@/components/ui/base";
import type { FicheVue } from "@/lib/recrutement/fiche";
import { MENTION_NON_ENVOYE, MENTION_RELIRE } from "@/lib/recrutement/modeles-refus";
import { modeleConvocation, modeleProposition, type ModeleTexte } from "@/lib/recrutement/modeles-proposition";
import s from "./recrutement.module.css";

const parisDate = (iso: string) => new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(iso));
const parisHeure = (iso: string) => new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

export default function ModelesCandidature({ fiche, poste }: { fiche: FicheVue; poste: string }) {
  const [copie, setCopie] = useState<string | null>(null);
  const [echec, setEchec] = useState(false);
  const modeles: ModeleTexte[] = [];
  if (fiche.rh && fiche.colonne === "Offre envoyée") modeles.push(modeleProposition({ prenom: fiche.prenom, nom: fiche.nom, poste }));
  for (const e of fiche.entretiens.filter((x) => x.statut === "planifie")) {
    modeles.push(modeleConvocation({ prenom: fiche.prenom, nom: fiche.nom, poste, date: parisDate(e.debut), heure: parisHeure(e.debut), duree: e.dureeMinutes, type: e.type }));
  }
  if (modeles.length === 0) return null;
  async function copier(id: string, texte: string) {
    setEchec(false);
    try { await navigator.clipboard.writeText(texte); setCopie(id); } catch { setCopie(null); setEchec(true); }
  }
  return (
    <section aria-labelledby="h-modeles-candidat">
      <h3 id="h-modeles-candidat">Messages à copier</h3>
      <p><strong>{MENTION_RELIRE}</strong> <span className="legende">{MENTION_NON_ENVOYE}</span></p>
      <div className={s.pile}>
        {modeles.map((m) => (
          <Repliable key={m.id} resume={m.libelle}>
            <div className={s.pile}>
              <ZoneTexte id={`modele-${m.id}`} libelle={`Texte du modèle « ${m.libelle} »`} libelleMasque readOnly rows={10} value={m.texte} />
              <div><Bouton variante="secondaire" compact onClick={() => copier(m.id, m.texte)} aria-label={`Copier le modèle « ${m.libelle} »`}>{copie === m.id ? "Copié" : "Copier"}</Bouton></div>
            </div>
          </Repliable>
        ))}
      </div>
      <div role="status" aria-live="polite">
        {copie && <p className="legende">Texte copié. {MENTION_RELIRE}</p>}
        {echec && <Banniere statut="attention"><p>La copie n&apos;a pas fonctionné. Sélectionne le texte, puis copie-le avec Ctrl+C.</p></Banniere>}
      </div>
    </section>
  );
}
