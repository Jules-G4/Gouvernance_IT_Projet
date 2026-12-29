"use client";
/**
 * Champ « Aller à une date » au format français JJ/MM/AAAA, quel que soit le navigateur (RG-GTA-200, retour de Marie-Lou :
 * « corrige "Aller à une date" pour garder le format français même sur un navigateur en anglais »). Un <input type="date"> suit la langue du navigateur ;
 * ici on écrit la date en texte et on la valide à Entrée ou à la sortie du champ. Affichage seulement : une date hors limites ou invalide est ignorée.
 */
import { useRef, useState } from "react";
import { Icone } from "@/components/ui/Icone";
import { DATE_MAX, DATE_MIN, type DateIso } from "@/lib/absences/calendrier";
import { ECRAN } from "@/lib/absences/ecrans";

/** « 2027-01-06 » → « 06/01/2027 ». */
export const enFrancais = (d: string) => (/^\d{4}-\d{2}-\d{2}$/.test(d) ? `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}` : "");

/** « 6/1/2027 » ou « 06/01/2027 » → « 2027-01-06 » ; chaîne vide si la date n'existe pas ou sort des dates gérées. */
export function enIso(saisie: string): DateIso | "" {
  const m = /^\s*(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})\s*$/.exec(saisie);
  if (!m) return "";
  const [j, mo, a] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const d = new Date(Date.UTC(a, mo - 1, j));
  if (d.getUTCFullYear() !== a || d.getUTCMonth() !== mo - 1 || d.getUTCDate() !== j) return "";
  const iso = `${a}-${String(mo).padStart(2, "0")}-${String(j).padStart(2, "0")}` as DateIso;
  return iso < DATE_MIN || iso > DATE_MAX ? "" : iso;
}

export default function ChampDateFr({ valeur, onDate }: { valeur: string; onDate: (d: DateIso | "") => void }) {
  const [saisie, setSaisie] = useState<string | null>(null);
  const [erreur, setErreur] = useState(false);
  const natif = useRef<HTMLInputElement>(null);
  const affiche = saisie ?? enFrancais(valeur);
  // RG-GTA-219 : une date tapée est validée à Entrée ou à la sortie du champ ; invalide ou hors limites (ex. 2016) : message et retour à la date affichée
  const valider = () => {
    if (saisie === null) return;
    const iso = enIso(saisie);
    if (iso) { setErreur(false); onDate(iso); } else setErreur(saisie.trim() !== "");
    setSaisie(null);
  };
  const ouvrirSelecteur = () => {
    const n = natif.current;
    if (!n) return;
    try { n.showPicker(); } catch { n.focus(); n.click(); }
  };
  return (
    <>
      <input
        type="text" inputMode="numeric" autoComplete="off" lang="fr" placeholder="JJ/MM/AAAA" maxLength={10} aria-label={ECRAN.allerADate}
        aria-invalid={erreur || undefined} value={affiche} onChange={(e) => { setErreur(false); setSaisie(e.target.value); }} onBlur={valider}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); valider(); } }}
      />
      <button type="button" aria-label={ECRAN.ouvrirSelecteurDate} onClick={ouvrirSelecteur} style={{ border: 0, background: "transparent", color: "inherit", cursor: "pointer", display: "inline-flex", padding: 0 }}>
        <Icone nom="calendrier" />
      </button>
      {/* Sélecteur du navigateur (affichage localisé par le navigateur) ; la valeur reste en AAAA-MM-JJ et passe par la même validation */}
      <input ref={natif} type="date" tabIndex={-1} aria-hidden="true" min={DATE_MIN} max={DATE_MAX} value={/^\d{4}-\d{2}-\d{2}$/.test(valeur) ? valeur : ""}
        onChange={(e) => { const v = e.target.value; if (v >= DATE_MIN && v <= DATE_MAX) { setErreur(false); onDate(v as DateIso); } }}
        style={{ position: "absolute", width: 1, height: 1, opacity: 0, pointerEvents: "none" }} />
      {erreur && <span role="alert" className="texte-2" style={{ position: "absolute", top: "100%", left: 0, whiteSpace: "nowrap" }}>{ECRAN.dateHorsLimites}</span>}
    </>
  );
}
