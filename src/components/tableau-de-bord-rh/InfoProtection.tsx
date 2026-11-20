"use client";
/** Bouton « i » de 44 px (M-TBRH-21) : le texte s'ouvre et se ferme au clavier comme à la souris ; il est aussi lu par les lecteurs d'écran. */
import { useId, useState } from "react";
import { Icone } from "@/components/ui/Icone";
import { TBRH } from "@/lib/libelles-tableau-rh";
import st from "./tbrh.module.css";

export default function InfoProtection() {
  const [ouvert, setOuvert] = useState(false);
  const id = useId();
  return (
    <div>
      <button type="button" className={st.infoBouton} aria-expanded={ouvert} aria-controls={id} aria-label={TBRH.infoProtection} onClick={() => setOuvert((o) => !o)}>
        <Icone nom="info" />
      </button>
      <p id={id} className={st.infoTexte} hidden={!ouvert}>{TBRH.protection}</p>
    </div>
  );
}
