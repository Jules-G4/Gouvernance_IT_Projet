"use client";
/** D-303, RG-REC-136 : liste des créneaux proposés, un choix, une confirmation. */
import { useActionState } from "react";
import { Banniere, Bouton, Choix, GroupeChoix } from "@/components/ui/base";
import { choisir, type EtatChoix } from "./actions";

export default function ChoixCreneau({ jeton, creneaux }: { jeton: string; creneaux: { iso: string; libelle: string }[] }) {
  const [etat, action, enCours] = useActionState(choisir.bind(null, jeton), { erreur: null, confirme: null } as EtatChoix);
  if (etat.confirme) return <Banniere statut="succes">C&apos;est noté : entretien le {etat.confirme}. Tu recevras les détails du service RH.</Banniere>;
  return (
    <form action={action} style={{ display: "grid", gap: "var(--jules-esp-4)" }}>
      {etat.erreur && <Banniere statut="erreur">{etat.erreur}</Banniere>}
      <GroupeChoix legende="Créneaux proposés">
        {creneaux.map((c, i) => (
          <Choix key={c.iso} type="radio" name="creneau" value={c.iso} defaultChecked={i === 0} required>
            {c.libelle.charAt(0).toUpperCase() + c.libelle.slice(1)}
          </Choix>
        ))}
      </GroupeChoix>
      <Bouton type="submit" enCours={enCours}>Confirmer ce créneau</Bouton>
    </form>
  );
}
