"use client";
/**
 * D-491 (RG-REC-161 à 164), D-562 : éditeur du parcours d'entretiens d'une offre (1 à 5 entretiens nommés), présenté comme le Kanban réel de l'offre :
 * mêmes colonnes (composant visuel `colonne` du Kanban), côte à côte ; les colonnes de base sont fixes, les colonnes d'entretien se renomment, se déplacent et se retirent directement.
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
  const fixe = (nom: string) => (
    <section className={`${s.colonne} ${s.colonneApercu}`} aria-label={`${nom} (étape fixe)`}>
      <h3>{nom}</h3>
      <p className={s.meta}>Étape fixe</p>
    </section>
  );
  return (
    <div>
      <p className="legende">Voici le tableau de candidatures de cette offre. Les colonnes grises sont fixes ; entre la présélection et l&apos;offre, tu renommes, déplaces ou retires tes colonnes d&apos;entretien ou de test (1 à {NB_ENTRETIENS_MAX}).</p>
      <div className={s.apercuKanban} role="group" aria-label="Aperçu du tableau de candidatures">
        {fixe("Nouveau")}{fixe("Présélectionné")}
        {etapes.map((e, i) => (
          <section key={i} className={`${s.colonne} ${s.colonneApercu} ${s.colonneEditable}`} aria-label={`Colonne d'entretien ${i + 1}`}>
            <Champ id={`parcours-${i}`} libelle={`Entretien ${i + 1}`} value={e} maxLength={LONGUEUR_ENTRETIEN_MAX} onChange={(ev) => maj(i, ev.target.value)} />
            <div className={s.actionsEtape}>
              <Bouton type="button" variante="discret" compact disabled={i === 0} onClick={() => deplacer(i, -1)} aria-label={`Avancer l'entretien ${i + 1}`}>←</Bouton>
              <Bouton type="button" variante="discret" compact disabled={i === etapes.length - 1} onClick={() => deplacer(i, 1)} aria-label={`Reculer l'entretien ${i + 1}`}>→</Bouton>
              <Bouton type="button" variante="discret" compact disabled={etapes.length <= 1} onClick={() => onChange(etapes.filter((_, k) => k !== i))} aria-label={`Retirer l'entretien ${i + 1}`}>Retirer</Bouton>
            </div>
          </section>
        ))}
        <div className={`${s.colonneApercu} ${s.etapeAjout}`}>
          <Bouton type="button" variante="secondaire" compact disabled={etapes.length >= NB_ENTRETIENS_MAX} onClick={() => onChange([...etapes, ""])}>+ Ajouter une étape</Bouton>
        </div>
        {fixe("Offre envoyée")}{fixe("Refusé")}
      </div>
      {erreur && <MessageErreurChamp id="parcours-erreur">{erreur}</MessageErreurChamp>}
      {typeContrat && (
        <Choix checked={memoriser} onChange={(e) => onMemoriser(e.target.checked)}>Enregistrer ce parcours comme celui des offres en {typeContrat}</Choix>
      )}
    </div>
  );
}
