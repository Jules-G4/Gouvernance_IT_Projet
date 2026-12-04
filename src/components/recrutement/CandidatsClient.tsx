"use client";
/**
 * D-237 (M4, R39) : recherche de candidats dans toutes les offres du périmètre. Le navigateur n'envoie que les mots ; le serveur contrôle
 * la saisie (RG-FIL-02), calcule le périmètre et renvoie nom, offre et étape (jamais d'e-mail ni de téléphone).
 */
import Link from "next/link";
import { useState } from "react";
import { actionRechercheCandidatures } from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, Carte, Champ, EtatVide } from "@/components/ui/base";
import type { LigneCandidature } from "@/lib/recrutement/filtre-candidatures";
import { dateFr } from "@/lib/recrutement/regles";
import s from "./recrutement.module.css";

export default function CandidatsClient() {
  const [mots, setMots] = useState("");
  const [lignes, setLignes] = useState<LigneCandidature[] | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);

  async function chercher() {
    setOccupe(true); setErreur(null);
    try {
      const r = await actionRechercheCandidatures({ mots: mots.split(/\s+/).filter(Boolean) });
      if (r.statut === "session") { window.location.assign("/connexion"); return; }
      if (r.statut === "ok") setLignes(r.liste.lignes);
      else if (r.statut === "echec") { setLignes(null); setErreur(r.message); }
      else { setLignes(null); setErreur("Oups, cette recherche n'est pas pour toi."); }
    } catch { setLignes(null); setErreur("Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie."); }
    setOccupe(false);
  }

  return (
    <Carte as="section" aria-labelledby="h-candidats" className={s.pile}>
      <h2 id="h-candidats">Rechercher un candidat</h2>
      <form onSubmit={(e) => { e.preventDefault(); void chercher(); }} className={s.ligneProposition}>
        <Champ id="recherche-candidats" libelle="Nom, prénom ou compétence" value={mots} onChange={(e) => setMots(e.target.value)} aide="Toutes les offres sont cherchées à la fois." />
        <Bouton type="submit" enCours={occupe}>Rechercher</Bouton>
      </form>
      {erreur && <Banniere statut="erreur"><p>{erreur}</p></Banniere>}
      {lignes && lignes.length === 0 && <EtatVide titre="Aucune candidature ne correspond." />}
      {lignes && lignes.length > 0 && (
        <ul className={s.listePropositions} aria-label="Résultats de la recherche">
          {lignes.map((l) => (
            <li key={l.id} className={s.ligneProposition}>
              <span className={s.cellulePrincipale}>
                <strong>{l.prenom} {l.nom}</strong>
                <span className={s.meta}>{l.offre} · candidature du {dateFr(l.dateCandidature)}</span>
              </span>
              <Badge statut="neutre" icone={null}>{l.etape}</Badge>
              <Link href={`/recrutement/offres/${l.offreId}`}>Ouvrir l&apos;offre</Link>
            </li>
          ))}
        </ul>
      )}
    </Carte>
  );
}
