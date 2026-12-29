"use client";
/**
 * Compétences souhaitées d'une offre (D-157, RG-REC-54) : pastilles retirables + champ de recherche avec propositions tirées du référentiel
 * (début de mot, sans casse ni accents) ; une compétence hors référentiel peut être ajoutée (« Ajouter … »).
 * Présentation seule : la valeur reste un texte « a, b, c » relu et contrôlé par le serveur (20 au plus, 50 caractères, RG-FIL-16).
 */
import { useId, useState, type KeyboardEvent } from "react";
import { Icone } from "@/components/ui/Icone";
import { Champ, MessageErreurChamp } from "@/components/ui/base";
import { REFERENTIEL_COMPETENCES } from "@/lib/recrutement/referentiel-competences";
import { normaliserTexte } from "@/lib/recrutement/mots";
import { clavierSuggestions, idOption, proprietesCombobox } from "./ListeSuggestions";
import f from "./filtres.module.css";

const MAX = 20;
const MAX_CAR = 50;
const MAX_PROPOSITIONS = 8;

/** Texte « a, b, c » → liste (même séparateur que le serveur). */
export const lireListe = (t: string) => t.split(",").map((x) => x.trim()).filter(Boolean);

/** Propositions : compétences du référentiel dont un mot commence par le texte, hors celles déjà choisies ; mots d'abord au début. */
export function propositions(texte: string, choisies: readonly string[]): string[] {
  const q = normaliserTexte(texte);
  if (!q) return [];
  const prises = new Set(choisies.map(normaliserTexte));
  return REFERENTIEL_COMPETENCES
    .filter((c) => !prises.has(normaliserTexte(c)) && normaliserTexte(c).split(" ").some((m) => m.startsWith(q)))
    .sort((a, b) => Number(!normaliserTexte(a).startsWith(q)) - Number(!normaliserTexte(b).startsWith(q)) || a.localeCompare(b, "fr"))
    .slice(0, MAX_PROPOSITIONS);
}

export default function ChoixCompetences({ id, valeur, onChange, erreur, libelle = "Compétences souhaitées", aide = "Au moins une compétence est nécessaire pour publier l'offre." }: { id: string; valeur: string; onChange: (v: string) => void; erreur?: string; libelle?: string; aide?: string }) {
  const choisies = lireListe(valeur);
  const [texte, setTexte] = useState("");
  const [ouverte, setOuverte] = useState(false);
  const [active, setActive] = useState(-1);
  const [message, setMessage] = useState<string | null>(null);
  const [referentielOuvert, setReferentielOuvert] = useState(false);
  const idListe = useId();
  const propos = propositions(texte, choisies);
  const saisie = texte.trim();
  const exacte = saisie !== "" && [...REFERENTIEL_COMPETENCES, ...choisies].some((c) => normaliserTexte(c) === normaliserTexte(saisie));
  // dernière ligne « Ajouter … » : compétence hors référentiel
  const options = [...propos, ...(saisie !== "" && !exacte ? [`Ajouter « ${saisie} »`] : [])];
  const ajouter = (c: string) => {
    const nom = c.trim();
    setMessage(null);
    if (!nom) return;
    if (nom.includes(",")) return setMessage("Une compétence ne contient pas de virgule.");
    if (nom.length > MAX_CAR) return setMessage(`Une compétence ne peut pas dépasser ${MAX_CAR} caractères.`);
    if (choisies.some((x) => normaliserTexte(x) === normaliserTexte(nom))) return setMessage("Cette compétence est déjà dans la liste.");
    if (choisies.length >= MAX) return setMessage(`Tu as déjà ${MAX} compétences : c'est le maximum.`);
    onChange([...choisies, nom].join(", "));
    setTexte(""); setActive(-1); setOuverte(false);
  };
  const choisir = (i: number) => ajouter(i < propos.length ? propos[i] : saisie);
  const retirer = (c: string) => onChange(choisies.filter((x) => x !== c).join(", "));
  const touche = (e: KeyboardEvent<HTMLInputElement>) => {
    if (clavierSuggestions(e, options.length, active, setActive, choisir, () => setOuverte(false))) return;
    if (e.key === "Enter") { e.preventDefault(); if (saisie) ajouter(propos[0] ?? saisie); }
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--jules-esp-2)" }}>
      <div style={{ position: "relative" }}>
        <Champ
          id={id} libelle={libelle} type="text" autoComplete="off" maxLength={MAX_CAR} value={texte} placeholder="Choisis une compétence ou écris-en une…"
          erreur={erreur} aide={aide}
          {...proprietesCombobox(idListe, ouverte && options.length > 0, active)}
          onChange={(e) => { setTexte(e.target.value); setOuverte(true); setActive(-1); setMessage(null); }}
          onFocus={() => setOuverte(true)} onBlur={() => setOuverte(false)} onKeyDown={touche}
        />
        {ouverte && options.length > 0 && (
          <ul id={idListe} role="listbox" aria-label="Compétences" className={f.suggestions} style={{ top: "auto", bottom: "auto", marginTop: "var(--jules-esp-1)" }}>
            {options.map((o, i) => (
              <li key={o} id={idOption(idListe, i)} role="option" aria-selected={i === active} className={f.suggestion} data-active={i === active ? "oui" : undefined}
                onMouseDown={(e) => { e.preventDefault(); choisir(i); }}>
                <span>{o}</span>
                {i < propos.length && <span className={f.suggestionGroupe}>Référentiel</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
      {/* D-671 (Elsa, 19/12) : « Pas d'idée de compétence ? » : le référentiel se parcourt en entier ; un clic ajoute la compétence à l'offre */}
      <div>
        <button type="button" className="lien-autonome" aria-expanded={referentielOuvert} aria-controls={`${id}-referentiel`} onClick={() => setReferentielOuvert((v) => !v)}>
          Pas d&apos;idée de compétence ? {referentielOuvert ? "Masquer le référentiel" : "Voir le référentiel"}
        </button>
        {referentielOuvert && (
          <ul id={`${id}-referentiel`} className={f.pastilles} aria-label="Référentiel de compétences" style={{ marginTop: "var(--jules-esp-2)" }}>
            {REFERENTIEL_COMPETENCES.map((c) => {
              const prise = choisies.some((x) => normaliserTexte(x) === normaliserTexte(c));
              return <li key={c}><button type="button" className={f.pastille} disabled={prise} aria-pressed={prise} onClick={() => ajouter(c)}>{prise ? "✓ " : "+ "}{c}</button></li>;
            })}
          </ul>
        )}
      </div>
      {message && <MessageErreurChamp id={`${id}-msg`}>{message}</MessageErreurChamp>}
      {choisies.length > 0 && (
        <ul className={f.pastilles} aria-label="Compétences choisies">
          {choisies.map((c) => (
            <li key={c}><button type="button" className={f.pastille} aria-label={`Retirer la compétence ${c}`} onClick={() => retirer(c)}>{c} <Icone nom="croix" taille={14} /></button></li>
          ))}
        </ul>
      )}
      <p className="legende">{choisies.length} / {MAX} compétences.</p>
    </div>
  );
}
