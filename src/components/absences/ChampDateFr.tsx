"use client";
/**
 * Champ « Aller à une date » au format français JJ/MM/AAAA, quel que soit le navigateur (RG-GTA-200, retour de Marie-Lou :
 * « corrige "Aller à une date" pour garder le format français même sur un navigateur en anglais »). Un <input type="date"> suit la langue du navigateur ;
 * ici on écrit la date en texte et on la valide à Entrée ou à la sortie du champ. Affichage seulement : une date hors limites ou invalide est ignorée.
 */
import { useState } from "react";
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

const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const JOURS = ["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."];
const iso = (a: number, m: number, j: number) => `${a}-${String(m + 1).padStart(2, "0")}-${String(j).padStart(2, "0")}` as DateIso;

/** RG-GTA-233 : sélecteur de date TOUJOURS en français (mois, jours, semaine du lundi), quel que soit le navigateur. */
function SelecteurFr({ valeur, onChoix, onFermer }: { valeur: string; onChoix: (d: DateIso) => void; onFermer: () => void }) {
  const base = /^\d{4}-\d{2}-\d{2}$/.test(valeur) ? valeur : DATE_MIN;
  const [vue, setVue] = useState({ a: Number(base.slice(0, 4)), m: Number(base.slice(5, 7)) - 1 });
  const premier = (new Date(Date.UTC(vue.a, vue.m, 1)).getUTCDay() + 6) % 7;
  const nb = new Date(Date.UTC(vue.a, vue.m + 1, 0)).getUTCDate();
  const cases: (number | null)[] = [...Array(premier).fill(null), ...Array.from({ length: nb }, (_, i) => i + 1)];
  const aller = (d: number) => { const x = new Date(Date.UTC(vue.a, vue.m + d, 1)); setVue({ a: x.getUTCFullYear(), m: x.getUTCMonth() }); };
  const [aMin, mMin, aMax, mMax] = [Number(DATE_MIN.slice(0, 4)), Number(DATE_MIN.slice(5, 7)) - 1, Number(DATE_MAX.slice(0, 4)), Number(DATE_MAX.slice(5, 7)) - 1];
  const precedentOk = vue.a * 12 + vue.m > aMin * 12 + mMin;
  const suivantOk = vue.a * 12 + vue.m < aMax * 12 + mMax;
  return (
    <div role="dialog" aria-label={ECRAN.ouvrirSelecteurDate} lang="fr" onKeyDown={(e) => { if (e.key === "Escape") onFermer(); }}
      style={{ position: "absolute", top: "100%", left: 0, zIndex: 20, marginTop: 4, padding: 12, background: "var(--jules-blanc)", border: "1px solid var(--jules-bordure-champ)", borderRadius: 12, boxShadow: "0 4px 16px var(--jules-feuille-ombre)", color: "var(--jules-brun)", minWidth: 260 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
        <button type="button" aria-label="Mois précédent" disabled={!precedentOk} onClick={() => aller(-1)} style={{ minWidth: 44, minHeight: 44, border: 0, background: "none", cursor: "pointer", font: "inherit" }}>‹</button>
        <strong>{MOIS[vue.m]} {vue.a}</strong>
        <button type="button" aria-label="Mois suivant" disabled={!suivantOk} onClick={() => aller(1)} style={{ minWidth: 44, minHeight: 44, border: 0, background: "none", cursor: "pointer", font: "inherit" }}>›</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 2, textAlign: "center" }}>
        {JOURS.map((j) => <span key={j} style={{ fontSize: ".8rem", color: "var(--jules-texte-2)" }}>{j}</span>)}
        {cases.map((n, i) => {
          if (n === null) return <span key={`v${i}`} />;
          const d = iso(vue.a, vue.m, n);
          const hors = d < DATE_MIN || d > DATE_MAX;
          const choisi = d === valeur;
          return (
            <button key={d} type="button" disabled={hors} aria-pressed={choisi} onClick={() => onChoix(d)}
              style={{ minHeight: 36, border: 0, borderRadius: 8, font: "inherit", cursor: hors ? "default" : "pointer", background: choisi ? "var(--jules-action)" : "transparent", color: choisi ? "var(--jules-blanc)" : "inherit", opacity: hors ? 0.35 : 1 }}>{n}</button>
          );
        })}
      </div>
    </div>
  );
}

export default function ChampDateFr({ valeur, onDate }: { valeur: string; onDate: (d: DateIso | "") => void }) {
  const [saisie, setSaisie] = useState<string | null>(null);
  const [erreur, setErreur] = useState(false);
  const [ouvert, setOuvert] = useState(false);
  const affiche = saisie ?? enFrancais(valeur);
  // RG-GTA-219 et 233 : la date est appliquée dès qu'elle est complète et valide (le message d'erreur disparaît aussitôt), à Entrée ou à la sortie du champ ;
  // invalide ou hors limites (ex. 2016) : message « Date invalide », retour à la date affichée.
  const valider = () => {
    if (saisie === null) return;
    const d = enIso(saisie);
    if (d) { setErreur(false); onDate(d); } else setErreur(saisie.trim() !== "");
    setSaisie(null);
  };
  const changer = (v: string) => {
    setSaisie(v);
    const d = enIso(v);
    if (d) { setErreur(false); onDate(d); } else setErreur(false);
  };
  return (
    <>
      <input
        type="text" inputMode="numeric" autoComplete="off" lang="fr" placeholder="JJ/MM/AAAA" maxLength={10} aria-label={ECRAN.allerADate}
        aria-invalid={erreur || undefined} value={affiche} onChange={(e) => changer(e.target.value)} onBlur={valider}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); valider(); } }}
      />
      <button type="button" aria-label={ECRAN.ouvrirSelecteurDate} aria-expanded={ouvert} onClick={() => setOuvert((o) => !o)} style={{ border: 0, background: "transparent", color: "inherit", cursor: "pointer", display: "inline-flex", padding: 0 }}>
        <Icone nom="calendrier" />
      </button>
      {ouvert && <SelecteurFr valeur={valeur} onChoix={(d) => { setErreur(false); setSaisie(null); setOuvert(false); onDate(d); }} onFermer={() => setOuvert(false)} />}
      {erreur && <span role="alert" className="texte-2" style={{ position: "absolute", top: "100%", left: 0, width: "max-content", maxWidth: "min(22rem, 80vw)", whiteSpace: "normal", marginTop: 4 }}>{ECRAN.dateHorsLimites}</span>}
    </>
  );
}
