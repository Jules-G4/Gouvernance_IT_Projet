"use client";
/**
 * D-491 (RG-REC-161 à 164) : éditeur du parcours d'entretiens d'une offre (1 à 5 entretiens nommés). Les colonnes du Kanban restent fixes.
 * Utilisé dans le formulaire de l'offre (contrôlé) et dans la vue de l'offre (avec enregistrement). Aucune règle ici : validation dans parcours-regles, serveur revérifie.
 */
import { Bouton, Champ, Choix, MessageErreurChamp } from "@/components/ui/base";
import { LONGUEUR_ENTRETIEN_MAX, NB_ENTRETIENS_MAX } from "@/lib/recrutement/parcours-regles";
import s from "./recrutement.module.css";

interface Props {
  etapes: string[];
  onChange: (e: string[]) => void;
  memoriser: boolean;
  onMemoriser: (v: boolean) => void;
  typeContrat: string;
  erreur?: string;
}

export default function EditeurParcours({ etapes, onChange, memoriser, onMemoriser, typeContrat, erreur }: Props) {
  const maj = (i: number, v: string) => onChange(etapes.map((x, k) => (k === i ? v : x)));
  const deplacer = (i: number, d: -1 | 1) => { const j = i + d; if (j < 0 || j >= etapes.length) return; const c = [...etapes]; [c[i], c[j]] = [c[j], c[i]]; onChange(c); };
  return (
    <div>
      <p className="legende">Colonnes de base fixes (non supprimables) : Nouveau, Présélectionné, Entretien planifié, Offre envoyée (puis Intégré et Refusé). Entre la présélection et l&apos;offre, tu ajoutes, renommes, ordonnes ou retires tes propres colonnes d&apos;entretien ou de test (1 à {NB_ENTRETIENS_MAX}).</p>
      <ol className={s.listeParcours}>
        {etapes.map((e, i) => (
          <li key={i} className={s.ligneParcours}>
            <Champ id={`parcours-${i}`} libelle={`Colonne ${i + 1}`} value={e} maxLength={LONGUEUR_ENTRETIEN_MAX} onChange={(ev) => maj(i, ev.target.value)} />
            <Bouton type="button" variante="discret" compact disabled={i === 0} onClick={() => deplacer(i, -1)} aria-label={`Monter l'entretien ${i + 1}`}>↑</Bouton>
            <Bouton type="button" variante="discret" compact disabled={i === etapes.length - 1} onClick={() => deplacer(i, 1)} aria-label={`Descendre l'entretien ${i + 1}`}>↓</Bouton>
            <Bouton type="button" variante="discret" compact disabled={etapes.length <= 1} onClick={() => onChange(etapes.filter((_, k) => k !== i))} aria-label={`Retirer l'entretien ${i + 1}`}>Retirer</Bouton>
          </li>
        ))}
      </ol>
      {erreur && <MessageErreurChamp id="parcours-erreur">{erreur}</MessageErreurChamp>}
      <div className={s.actions}>
        <Bouton type="button" variante="secondaire" compact disabled={etapes.length >= NB_ENTRETIENS_MAX} onClick={() => onChange([...etapes, ""])}>Ajouter une colonne</Bouton>
      </div>
      {typeContrat && (
        <Choix checked={memoriser} onChange={(e) => onMemoriser(e.target.checked)}>Enregistrer ce parcours comme celui des offres en {typeContrat}</Choix>
      )}
    </div>
  );
}
