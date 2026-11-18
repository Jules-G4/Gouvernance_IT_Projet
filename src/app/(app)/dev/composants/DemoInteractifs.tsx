"use client";
import { useState } from "react";
import { JulesAvatar } from "@/components/jules/Jules";
import { Bouton, Carte } from "@/components/ui/base";
import { FenetreConfirmation, Puces, Toast, ZoneDepot } from "@/components/ui/interactifs";
import { ALT_JULES, IMPORT } from "@/lib/libelles";
import s from "@/components/pages/pages.module.css";

export default function DemoInteractifs() {
  const [puce, setPuce] = useState("tout");
  const [toast, setToast] = useState(false);
  const [fenetre, setFenetre] = useState(false);
  return (
    <Carte>
      <div className={s.pile}>
        <h2>Interactifs (C-03, C-11, C-13, C-19)</h2>
        <Puces etiquette="Filtre d'exemple" options={[{ valeur: "tout", libelle: "Tout" }, { valeur: "a", libelle: "Rejets" }, { valeur: "b", libelle: "Avertissements" }]} valeur={puce} onChange={setPuce} />
        <div className={s.ligneActions}>
          <Bouton variante="secondaire" onClick={() => setToast(true)}>Afficher un toast</Bouton>
          <Bouton variante="secondaire" onClick={() => setFenetre(true)}>Ouvrir une fenêtre</Bouton>
        </div>
        <ZoneDepot libelleZone={IMPORT.zoneDepot} libelleOu={IMPORT.ou} libelleBouton={IMPORT.choisir} contraintes={IMPORT.contraintes} accept=".csv" onFichier={() => setToast(true)} />
        {toast && (
          <Toast onFermer={() => setToast(false)} avatar={<JulesAvatar alt={ALT_JULES.joie} taille={36} />}>
            C&apos;est envoyé ! (exemple)
          </Toast>
        )}
        {fenetre && (
          <FenetreConfirmation titre="Confirmer (exemple) ?" libelleConfirmer="Confirmer" libelleAnnuler="Annuler" onConfirmer={() => setFenetre(false)} onAnnuler={() => setFenetre(false)}>
            <p>Le focus est placé sur « Annuler » ; Échap ferme la fenêtre.</p>
          </FenetreConfirmation>
        )}
      </div>
    </Carte>
  );
}
