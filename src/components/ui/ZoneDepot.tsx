"use client";
/**
 * D-418 : zone de dépôt de fichier du design system (remplace le bouton natif « Choose file » sur le site public). Le champ natif reste dans la page
 * (masqué, atteignable au clavier : Tab puis Entrée ou Espace) ; on peut aussi glisser le fichier. Aucune règle de contrôle ici : le serveur refait tous les contrôles.
 */
import { useId, useState } from "react";
import { Icone } from "./Icone";
import { Bouton, MessageErreurChamp } from "./base";
import s from "./ui.module.css";

const taille = (o: number) => (o >= 1024 * 1024 ? `${(o / 1024 / 1024).toFixed(1).replace(".", ",")} Mo` : `${Math.max(1, Math.round(o / 1024))} Ko`);

interface Props {
  id: string; libelle: string; fichier: File | null; onChoisir: (f: File | null) => void;
  accept?: string; aide?: string; erreur?: string | null; obligatoire?: boolean; disabled?: boolean;
  /** Texte principal de la zone vide. */ invite?: string;
}

export default function ZoneDepot({ id, libelle, fichier, onChoisir, accept = "application/pdf", aide, erreur, obligatoire, disabled, invite = "Choisir un fichier PDF" }: Props) {
  const [survol, setSurvol] = useState(false);
  const idAide = `${id}-aide`;
  const idStatut = useId();
  const decrit = [erreur ? `${id}-erreur` : null, aide ? idAide : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className={s.zoneDepotGroupe}>
      <label htmlFor={id} className={s.libelle}>
        {libelle}{obligatoire && <> <span className={s.obligatoire} aria-hidden="true">*</span><span className="sr-only"> (obligatoire)</span></>}
      </label>
      <input id={id} name={id} type="file" accept={accept} className="sr-only" disabled={disabled} required={obligatoire} aria-required={obligatoire ? "true" : undefined}
        aria-invalid={erreur ? true : undefined} aria-describedby={decrit}
        onChange={(e) => { onChoisir(e.target.files?.[0] ?? null); e.target.value = ""; }} />
      {fichier ? (
        <div className={s.fichierCarte}>
          <span className={s.fichierIcone} aria-hidden="true"><Icone nom="fichier" taille={22} /></span>
          <span className={s.fichierTexte}><strong>{fichier.name}</strong><span>{taille(fichier.size)}</span></span>
          <Bouton type="button" variante="secondaire" compact onClick={() => onChoisir(null)} aria-label={`Retirer le fichier ${fichier.name}`}>Retirer</Bouton>
        </div>
      ) : (
        <label htmlFor={id} className={`${s.zoneDepot} ${survol ? s.zoneDepotSurvol : ""}`} aria-disabled={disabled ? true : undefined}
          onDragOver={(e) => { e.preventDefault(); if (!disabled) setSurvol(true); }} onDragLeave={() => setSurvol(false)}
          onDrop={(e) => { e.preventDefault(); setSurvol(false); const f = e.dataTransfer.files?.[0]; if (f && !disabled) onChoisir(f); }}>
          <Icone nom="telecharger" taille={24} />
          <span className={s.zoneDepotInvite}>{invite}</span>
          <span className={s.zoneDepotAide}>ou glissez-le ici</span>
        </label>
      )}
      <p className="sr-only" role="status" id={idStatut}>{fichier ? `Fichier choisi : ${fichier.name}, ${taille(fichier.size)}` : ""}</p>
      {aide && <p id={idAide} className={s.aide}>{aide}</p>}
      {erreur && <MessageErreurChamp id={`${id}-erreur`}>{erreur}</MessageErreurChamp>}
    </div>
  );
}
