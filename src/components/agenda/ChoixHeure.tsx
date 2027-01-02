"use client";
/**
 * Champ d'heure d'une réunion (RG-CAL-06, D-721) : on TAPE l'heure d'abord (« 9h », « 930 », « 09:15 ») ; la flèche déroule les quarts d'heure.
 * La liste ne s'ouvre jamais toute seule. Flèches haut/bas, Entrée pour choisir, Échap ferme la liste sans fermer la fenêtre.
 */
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { clavierSuggestions, idOption, proprietesCombobox } from "@/components/recrutement/ListeSuggestions";
import f from "@/components/recrutement/filtres.module.css";
import { Bouton } from "@/components/ui/base";
import { Icone } from "@/components/ui/Icone";
import u from "@/components/ui/ui.module.css";
import { lireHeure, QUARTS } from "@/lib/agenda/heure";

export default function ChoixHeure({ id, libelle, value, onChange }: { id: string; libelle: string; value: string; onChange: (v: string) => void }) {
  const idListe = useId();
  const [saisie, setSaisie] = useState<string | null>(null); // null : on affiche l'heure retenue
  const [ouverte, setOuverte] = useState(false);
  const [active, setActive] = useState(-1);
  const champ = useRef<HTMLInputElement>(null);
  const invalide = saisie === null && !lireHeure(value);

  const ouvrir = () => {
    const h = lireHeure(value);
    setActive(h ? QUARTS.indexOf(h) : QUARTS.indexOf("09:00"));
    setOuverte(true);
  };
  // la liste s'ouvre sur l'heure en cours, pas à minuit
  useEffect(() => { if (ouverte && active >= 0) document.getElementById(idOption(idListe, active))?.scrollIntoView({ block: "nearest" }); }, [ouverte, active, idListe]);

  const choisir = (i: number) => { const h = QUARTS[i]; if (!h) return; onChange(h); setSaisie(null); setOuverte(false); };
  const valider = () => { setSaisie(null); setOuverte(false); };
  const touche = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape" && ouverte) { e.preventDefault(); e.nativeEvent.stopImmediatePropagation(); setOuverte(false); return; }
    if (e.key === "ArrowDown" && !ouverte) { e.preventDefault(); ouvrir(); return; }
    if (ouverte && clavierSuggestions(e, QUARTS.length, active, setActive, choisir, () => setOuverte(false))) return;
    if (e.key === "Enter") { e.preventDefault(); valider(); }
  };

  return (
    <div className={u.champ} style={{ position: "relative" }} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) valider(); }}>
      <label htmlFor={id} className={u.libelle}>{libelle}</label>
      <div className={u.saisieAvecBouton}>
        <input
          ref={champ} id={id} className={u.saisie} type="text" autoComplete="off" size={5} maxLength={7} placeholder="HH:MM"
          value={saisie ?? value} aria-invalid={invalide || undefined} aria-describedby={invalide ? `${id}-erreur` : undefined}
          {...proprietesCombobox(idListe, ouverte, active)}
          onChange={(e) => { const t = e.target.value; setSaisie(t); setOuverte(false); onChange(lireHeure(t) ?? t); }}
          onFocus={(e) => e.currentTarget.select()}
          onBlur={() => setSaisie(null)} // « 9h » s'affiche « 09:00 » dès qu'on quitte le champ
          onKeyDown={touche}
        />
        <Bouton variante="secondaire" compact tabIndex={-1} aria-label={`Dérouler les heures : ${libelle}`} aria-expanded={ouverte}
          onClick={() => { champ.current?.focus(); if (ouverte) setOuverte(false); else ouvrir(); }}>
          <Icone nom="chevronBas" />
        </Bouton>
      </div>
      {invalide && <p id={`${id}-erreur`} className={u.erreurChamp}>Par quarts d&apos;heure, ex. 9h ou 9h15.</p>}
      {ouverte && (
        <ul id={idListe} role="listbox" aria-label={libelle} className={f.suggestions} style={{ maxHeight: "14rem" }}>
          {QUARTS.map((h, i) => (
            <li key={h} id={idOption(idListe, i)} role="option" aria-selected={i === active} className={f.suggestion} data-active={i === active ? "oui" : undefined}
              onMouseDown={(e) => { e.preventDefault(); choisir(i); }}>
              <span>{h}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
