"use client";
/**
 * D-218 : réponse à une question « choix multiples » : une case par réponse possible. La valeur est le texte des réponses cochées, séparées par un saut de ligne
 * (même format que les autres réponses : le serveur revérifie que chaque réponse fait partie des choix de l'offre).
 */
import { Choix } from "@/components/ui/base";
import { SEPARATEUR_CHOIX } from "@/lib/recrutement/questions-offre";
import s from "./recrutement.module.css";

export default function ReponseChoixMultiple({ id, libelle, obligatoire, options, valeur, onChange, erreur }: {
  id: string; libelle: string; obligatoire: boolean; options: string[]; valeur: string; onChange: (v: string) => void; erreur?: string;
}) {
  const choisies = valeur === "" ? [] : valeur.split(SEPARATEUR_CHOIX);
  const basculer = (o: string) => onChange(options.filter((x) => (x === o ? !choisies.includes(o) : choisies.includes(x))).join(SEPARATEUR_CHOIX));
  return (
    <fieldset className={s.choixMultiple} aria-describedby={erreur ? `${id}-erreur` : undefined}>
      <legend>{libelle}{obligatoire ? <span aria-hidden="true"> *</span> : null}</legend>
      <p className="legende">Tu peux cocher plusieurs réponses.</p>
      {options.map((o) => <Choix key={o} checked={choisies.includes(o)} onChange={() => basculer(o)}>{o}</Choix>)}
      {erreur && <p id={`${id}-erreur`} className="erreur-champ" role="alert">{erreur}</p>}
    </fieldset>
  );
}
