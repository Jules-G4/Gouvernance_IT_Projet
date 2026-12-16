/**
 * Entretiens de parcours dus (RG-ENT-27, E-06) : bloc replié de l'onglet Campagnes, RH seulement. Serveur : aucune logique, la liste vient du service.
 * Libellés dans ce fichier (module C) ; le tri par échéance est fait par le service.
 */
import Link from "next/link";
import { Badge } from "@/components/ui/base";
import { VUE } from "@/lib/libelles";
import type { LigneParcoursDu } from "@/lib/entretiens/parcours-dus";
import { dateFr } from "@/lib/entretiens/regles";
import s from "./entretiens.module.css";

export const LIBELLE_MOTIF_PARCOURS = {
  premiere_annee: "1re année d'ancienneté",
  quatre_ans: "Dernier parcours il y a plus de 4 ans",
  jamais_fait: "Aucun parcours depuis l'embauche (plus de 4 ans)",
} as const;
/** D-500 (option A) : sa propre ligne se dit elle-même : pastille « Toi » et renvoi à la vue Collaborateur (RG-ENT-28). */
export const AIDE_MON_PARCOURS = `Ton entretien se remplit en ${VUE.noms.collaborateur.toLowerCase()} (menu « ${VUE.etiquette} »).`;
export const MESSAGE_AUCUN_PARCOURS_DU = "Personne n'a d'entretien de parcours à prévoir pour le moment.";

/** `moiId` : identité relue côté serveur ; sa propre ligne reste comptée mais sans lien, son entretien se remplit en vue Collaborateur (RG-ENT-28, comme RG-ENT-29). */
export default function ParcoursDus({ lignes, moiId }: { lignes: LigneParcoursDu[]; moiId?: number }) {
  const retard = lignes.filter((l) => l.enRetard).length;
  return (
    <details className={`${s.parcoursDus} ${retard ? s.parcoursDusRetard : ""}`}>
      <summary>
        <span className={s.parcoursTitre}>Entretiens de parcours à prévoir</span>
        <span className={s.parcoursCompteur}>{lignes.length}</span>
        {retard > 0 && <span className={s.parcoursRetard}>{`${retard} en retard`}</span>}
      </summary>
      {lignes.length === 0 ? <p className={s.meta}>{MESSAGE_AUCUN_PARCOURS_DU}</p> : (
        <>
          <p className={s.meta}>Pour les lancer, crée une campagne « Parcours professionnel » ci-dessous.</p>
          <table className={s.tableParcours}>
            <thead><tr><th scope="col">Collaborateur</th><th scope="col">Service</th><th scope="col">Pourquoi</th><th scope="col">Dernier parcours</th><th scope="col">Échéance</th></tr></thead>
            <tbody>
              {lignes.map((l) => (
                <tr key={l.id}>
                  <td>{l.id === moiId ? <><strong>{l.nom}</strong> <Badge statut="info">Toi</Badge><span className={s.aideMoiParcours}>{AIDE_MON_PARCOURS}</span></> : <Link href={`/collaborateurs/${l.id}`}>{l.nom}</Link>}</td>
                  <td>{l.service}</td>
                  <td><span className={s.motifParcours}>{LIBELLE_MOTIF_PARCOURS[l.motif]}</span></td>
                  <td>{l.dernierParcours ? dateFr(l.dernierParcours) : "Aucun"}</td>
                  <td>{dateFr(l.echeance)}{l.enRetard && <span className={s.parcoursRetard}>En retard</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </details>
  );
}
