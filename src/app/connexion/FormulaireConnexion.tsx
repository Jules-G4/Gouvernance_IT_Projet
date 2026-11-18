"use client";
import { useActionState, useEffect, useRef } from "react";
import { Bouton, Champ, Banniere } from "@/components/ui/base";
import { ChampMotDePasse } from "@/components/ui/interactifs";
import { CONNEXION } from "@/lib/libelles";
import { seConnecter, type EtatConnexion } from "./actions";
import s from "./connexion.module.css";

const INITIAL: EtatConnexion = { email: "", erreurGlobale: null, erreurEmail: null, erreurMotDePasse: null };

export default function FormulaireConnexion() {
  const [etat, action, enCours] = useActionState(seConnecter, INITIAL);
  const refEmail = useRef<HTMLInputElement>(null);
  const refMdp = useRef<HTMLInputElement>(null);

  // Focus sur le premier champ en erreur ; le mot de passe est vidé après une erreur.
  useEffect(() => {
    if (etat.erreurEmail) refEmail.current?.focus();
    else if (etat.erreurMotDePasse || etat.erreurGlobale) refMdp.current?.focus();
  }, [etat]);

  return (
    <form action={action} noValidate style={{ display: "flex", flexDirection: "column", gap: "var(--jules-esp-5)" }}>
      <Champ
        ref={refEmail}
        id="email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="username"
        libelle={CONNEXION.libelleEmail}
        placeholder={CONNEXION.exempleEmail}
        defaultValue={etat.email}
        key={`email-${etat.email}`}
        erreur={etat.erreurEmail}
        autoFocus
      />
      <ChampMotDePasse
        ref={refMdp}
        id="motDePasse"
        name="motDePasse"
        autoComplete="current-password"
        libelle={CONNEXION.libelleMotDePasse}
        erreur={etat.erreurMotDePasse}
        libelles={CONNEXION}
        key={`mdp-${etat.erreurGlobale}-${etat.erreurMotDePasse}-${etat.erreurEmail}`}
      />
      {/* Texte simple, sans lien (D-026 QR-04, D-027 Q-UX-08) */}
      <p className={s.oubli}>{CONNEXION.motDePasseOublie}</p>
      {etat.erreurGlobale && <Banniere statut="erreur">{etat.erreurGlobale}</Banniere>}
      <Bouton type="submit" pleineLargeur disabled={enCours}>
        {enCours ? CONNEXION.boutonEnCours : CONNEXION.bouton}
      </Bouton>
    </form>
  );
}
