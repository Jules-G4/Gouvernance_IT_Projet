"use client";
/** Bouton « i » de 44 px (M-PIN-11, 21, 22, 31) : la définition s'ouvre et se ferme au clavier (Entrée, Espace, Échap) comme à la souris. */
import { useId, useState } from "react";
import { Icone } from "@/components/ui/Icone";
import { PIN } from "@/lib/libelles-people-insights";
import st from "./pin.module.css";

export default function Definition({ titre, texte }: { titre: string; texte: string }) {
  const [ouvert, setOuvert] = useState(false);
  const id = useId();
  return (
    <>
      <button
        type="button" className={st.infoBouton} aria-expanded={ouvert} aria-controls={id} aria-label={PIN.infoPour(titre)}
        onClick={() => setOuvert((o) => !o)} onKeyDown={(e) => { if (e.key === "Escape") setOuvert(false); }}
      >
        <Icone nom="info" />
      </button>
      <p id={id} className={st.infoTexte} hidden={!ouvert}>{texte}</p>
    </>
  );
}
