/**
 * Liste nominative des candidatures qui passeront en « Refusé » à la clôture de l'offre (RG-REC-15), dans la fenêtre de confirmation.
 * Prénom, nom et étape seulement. Le composant n'est monté que pour le RH (seul à pouvoir annuler ou intégrer).
 */
import { MAX_AFFICHEES, type CandidatureAClore } from "@/lib/recrutement/cloture";
import s from "./recrutement.module.css";

export default function ListeAClore({ lignes }: { lignes: CandidatureAClore[] | null }) {
  // ANO-P2-03 : liste non obtenue (null) : message clair, au lieu d'un dialogue sans explication
  if (lignes === null) return <p role="alert">La liste n'a pas pu être chargée.</p>;
  if (!lignes.length) return null;
  const visibles = lignes.slice(0, MAX_AFFICHEES);
  const reste = lignes.length - visibles.length;
  return (
    <div>
      <p><strong>{lignes.length === 1 ? "Candidature qui passera en « Refusé »" : `${lignes.length} candidatures qui passeront en « Refusé »`} (motif : poste pourvu ou offre annulée) :</strong></p>
      <ul className={s.liste} aria-label="Candidatures concernées">
        {visibles.map((c, i) => <li key={`${c.nom}-${c.prenom}-${i}`}>{c.prenom} {c.nom} <span className="legende">({c.colonne})</span></li>)}
      </ul>
      {reste > 0 && <p className="legende">… et {reste} autre{reste > 1 ? "s" : ""}.</p>}
    </div>
  );
}
