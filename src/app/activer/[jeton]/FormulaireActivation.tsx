"use client";
/** Formulaire d'activation de l'accès : code reçu par e-mail + choix du mot de passe (RG-REC-110). */
import Link from "next/link";
import { useActionState } from "react";
import { Banniere, Bouton, Champ, LienBouton } from "@/components/ui/base";
import { ChampMotDePasse } from "@/components/ui/interactifs";
import { CONNEXION } from "@/lib/libelles";
import { ACTIVATION } from "@/lib/libelles-arrivee";
import { activer, type EtatActivation } from "./actions";

export default function FormulaireActivation({ jeton }: { jeton: string }) {
  const [etat, action, enCours] = useActionState(activer.bind(null, jeton), { erreur: null, identifiant: null } as EtatActivation);
  if (etat.identifiant) {
    return (
      <div style={{ display: "grid", gap: "var(--jules-esp-4)" }}>
        <Banniere statut="succes">{ACTIVATION.ok(etat.identifiant)}</Banniere>
        <LienBouton href="/connexion">{ACTIVATION.seConnecter}</LienBouton>
      </div>
    );
  }
  return (
    <form action={action} noValidate style={{ display: "grid", gap: "var(--jules-esp-4)" }}>
      {etat.erreur && <Banniere statut="erreur">{etat.erreur}</Banniere>}
      <Champ id="code" name="code" libelle={ACTIVATION.code} inputMode="numeric" autoComplete="one-time-code" maxLength={6} obligatoire />
      <ChampMotDePasse id="motDePasse" name="motDePasse" libelle={ACTIVATION.motDePasse} autoComplete="new-password" libelles={CONNEXION} />
      <ChampMotDePasse id="confirmation" name="confirmation" libelle={ACTIVATION.confirmation} autoComplete="new-password" libelles={CONNEXION} />
      <Bouton type="submit" enCours={enCours}>{ACTIVATION.bouton}</Bouton>
      <Link href="/connexion" className="legende">{ACTIVATION.seConnecter}</Link>
    </form>
  );
}
