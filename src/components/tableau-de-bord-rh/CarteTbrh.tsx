"use client";
/**
 * Une carte du tableau de bord RH (M-TBRH-02, 03, 70 à 73) : titre, repère de période, corps, lien « Voir le détail ».
 * La carte arrive déjà lue par le serveur ; « Réessayer » relit CETTE carte seule (action serveur, un appel par carte).
 * Une carte indisponible n'empêche jamais les autres de s'afficher.
 */
import { useId, useState, type ReactNode } from "react";
import { actionCarteTableauRh, type ReponseActionCarte } from "@/app/(app)/tableau-de-bord-rh/actions";
import { Badge, Bouton, Carte } from "@/components/ui/base";
import { Icone } from "@/components/ui/Icone";
import { TBRH } from "@/lib/libelles-tableau-rh";
import type { CarteTbrh } from "@/lib/tableau-de-bord-rh/services";
import { BaseVide, CorpsAbsences, CorpsEffectifs, CorpsEntretiens, CorpsOnboarding, CorpsRecrutement, CorpsRepartition, LienDetail, MessageVide } from "./corps";
import st from "./tbrh.module.css";

/** Repère de période affiché à droite du titre (flux : le mois ; stock : aujourd'hui). */
function periode(carte: CarteTbrh, rep: ReponseActionCarte): string {
  if (carte === "absences") return "mois" in rep && typeof rep.mois === "string" ? TBRH.periode.mois(rep.mois) : TBRH.periode.aujourdhui;
  return carte === "entretiens" ? TBRH.periode.enCours : TBRH.periode.aujourdhui;
}

function Corps({ carte, rep }: { carte: CarteTbrh; rep: ReponseActionCarte }) {
  if (rep.statut === "base_vide") return <BaseVide />;
  if (rep.statut === "limite") return <MessageVide>{TBRH.limite}</MessageVide>;
  if (rep.statut === "refuse" || rep.statut === "session") return <MessageVide>{TBRH.refus}</MessageVide>;
  if (rep.statut === "erreur") return null;
  switch (carte) {
    case "effectifs": return <CorpsEffectifs d={rep as never} />;
    case "repartition": return <CorpsRepartition d={rep as never} />;
    case "absences": return <CorpsAbsences d={rep as never} />;
    case "recrutement": return <CorpsRecrutement d={rep as never} />;
    case "entretiens": return <CorpsEntretiens d={rep as never} />;
    case "onboarding": return <CorpsOnboarding d={rep as never} />;
  }
}

export default function CarteTbrh({ carte, initial }: { carte: CarteTbrh; initial: ReponseActionCarte }) {
  const [rep, setRep] = useState<ReponseActionCarte>(initial);
  const [attente, setAttente] = useState(false);
  const id = useId();
  const titre = TBRH.cartes[carte];
  // « aucune » et « aucun » sont des réponses normales (rien à suivre) : le repère de période et le lien restent affichés
  const lisible = ["ok", "aucune", "aucun"].includes(rep.statut);

  async function reessayer() {
    setAttente(true);
    try {
      setRep(await actionCarteTableauRh(carte));
    } catch {
      setRep({ statut: "erreur" });
    } finally {
      setAttente(false);
    }
  }

  let corps: ReactNode;
  if (rep.statut === "erreur") {
    corps = (
      <div className={st.erreurCarte} role="alert">
        <p className={st.detail}><Icone nom="attention" taille={18} />{TBRH.indisponible}</p>
        <Bouton variante="discret" onClick={reessayer} disabled={attente} aria-label={`${TBRH.reessayer}, ${titre}`}>{TBRH.reessayer}</Bouton>
      </div>
    );
  } else corps = <Corps carte={carte} rep={rep} />;

  return (
    <Carte className={rep.statut === "ok" ? st.carte : `${st.carte} ${st.carteVide}`} aria-labelledby={id} data-carte={carte}>
      <div className={st.entete}>
        <h3 id={id}>{titre}</h3>
        {lisible && <Badge statut="neutre">{periode(carte, rep)}</Badge>}
      </div>
      {corps}
      {lisible && <LienDetail carte={carte} titre={titre} />}
    </Carte>
  );
}
