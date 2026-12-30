"use client";
/**
 * Champ d'heure au format 24 h « HH:MM », quel que soit la langue du navigateur (RG-GTA-243, retour de Marie-Lou : « 09:00 AM » dans un navigateur en anglais).
 * Un <input type="time"> suit la langue du navigateur ; ici on écrit l'heure en texte, on la complète à la sortie du champ (« 9 » → 09:00, « 930 » → 09:30)
 * et on ne transmet que des heures valides ou vides. Affichage seulement : le serveur revalide les plages.
 */
import { useEffect, useState } from "react";

const VALIDE = /^([01]\d|2[0-3]):[0-5]\d$/;

/** « 9 » → 09:00 ; « 930 » → 09:30 ; « 9:5 » → 09:05 ; « 24:00 » → null. Exporté pour les tests. */
export function normaliserHeure(saisie: string): string | null {
  const s = saisie.trim().replace(/[hH.]/, ":");
  const m = /^(\d{1,2})(?::(\d{1,2}))?$/.exec(s) ?? /^(\d{1,2})(\d{2})$/.exec(s);
  if (!m) return null;
  const h = Number(m[1]); const mn = m[2] === undefined ? 0 : Number(m[2]);
  if (h > 23 || mn > 59) return null;
  return `${String(h).padStart(2, "0")}:${String(mn).padStart(2, "0")}`;
}

export default function ChampHeure24({ value, onChange, "aria-label": ariaLabel }: { value: string; onChange: (v: string) => void; "aria-label": string }) {
  const [texte, setTexte] = useState(value);
  const [invalide, setInvalide] = useState(false);
  useEffect(() => { if (value !== texte && (VALIDE.test(value) || value === "")) setTexte(value); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [value]);
  const saisir = (x: string) => {
    setTexte(x);
    if (x === "") { setInvalide(false); onChange(""); } else if (VALIDE.test(x)) { setInvalide(false); onChange(x); }
  };
  const sortir = () => {
    if (texte === "") return;
    const n = normaliserHeure(texte);
    if (n) { setTexte(n); setInvalide(false); onChange(n); } else setInvalide(true);
  };
  return (
    <input type="text" inputMode="numeric" autoComplete="off" placeholder="HH:MM" maxLength={5} size={5} value={texte} aria-label={ariaLabel} aria-invalid={invalide || undefined}
      onChange={(e) => saisir(e.target.value)} onBlur={sortir} onKeyDown={(e) => { if (e.key === "Enter") sortir(); }} />
  );
}
