"use client";
/**
 * Choix d'une personne par recherche prédictive (D-520, remplace la liste déroulante pour managers, salarié remplacé, personne à régulariser…).
 * On tape « Ca » : sont proposées les personnes dont le nom ou le prénom commence par « Ca » (accents et majuscules ignorés).
 * Modèle « combobox » accessible : flèches haut/bas, Entrée pour choisir, Échap pour fermer ; la valeur reste l'identifiant (le serveur relit et contrôle).
 */
import { useId, useState, type KeyboardEvent } from "react";
import { Champ } from "@/components/ui/base";
import { normaliserTexte } from "@/lib/recrutement/mots";
import { clavierSuggestions, idOption, proprietesCombobox } from "@/components/recrutement/ListeSuggestions";
import f from "@/components/recrutement/filtres.module.css";

export type OptionPersonne = { id: string | number; libelle: string };
const MAX_PROPOSITIONS = 8;

/** Personnes dont un mot du libellé commence par le texte ; celles dont le libellé entier commence par le texte d'abord, puis ordre alphabétique. */
export function proposerPersonnes(options: readonly OptionPersonne[], texte: string): OptionPersonne[] {
  const q = normaliserTexte(texte);
  const tri = (a: OptionPersonne, b: OptionPersonne) => a.libelle.localeCompare(b.libelle, "fr");
  if (!q) return [...options].sort(tri).slice(0, MAX_PROPOSITIONS);
  return options
    .filter((o) => normaliserTexte(o.libelle).split(" ").some((m) => m.startsWith(q)) || normaliserTexte(o.libelle).startsWith(q))
    .sort((a, b) => Number(!normaliserTexte(a.libelle).startsWith(q)) - Number(!normaliserTexte(b.libelle).startsWith(q)) || tri(a, b))
    .slice(0, MAX_PROPOSITIONS);
}

export default function ChoixPersonne({ id, libelle, options, value, onChange, erreur, aide, obligatoire, placeholder = "Écris les premières lettres d'un nom…", disabled, apresSaisie }: {
  id: string; libelle: string; options: readonly OptionPersonne[]; value: string; onChange: (id: string) => void;
  erreur?: string | null; aide?: string; obligatoire?: boolean; placeholder?: string; disabled?: boolean;
  /** D-709 : ne rien proposer tant que rien n'est tapé (par défaut, la liste s'ouvre dès le clic). */
  apresSaisie?: boolean;
}) {
  const idListe = useId();
  const choisie = options.find((o) => String(o.id) === value);
  const [saisie, setSaisie] = useState<string | null>(null); // null : on affiche la personne choisie
  const [ouverte, setOuverte] = useState(false);
  const [active, setActive] = useState(-1);
  const texte = saisie ?? choisie?.libelle ?? "";
  const propos = proposerPersonnes(options, saisie ?? "");
  const afficher = ouverte && !disabled && (!apresSaisie || !!saisie?.trim());
  const choisir = (i: number) => { const o = propos[i]; if (!o) return; onChange(String(o.id)); setSaisie(null); setOuverte(false); setActive(-1); };
  const touche = (e: KeyboardEvent<HTMLInputElement>) => {
    // D-703 : Échap ferme d'abord la liste, pas la fenêtre qui contient le champ
    if (apresSaisie && e.key === "Escape" && afficher) { e.preventDefault(); e.nativeEvent.stopImmediatePropagation(); setOuverte(false); return; } // React écoute sur document, comme la fenêtre : "immediate" est nécessaire
    if (e.key === "ArrowDown" && !ouverte) { setOuverte(true); return; }
    if (clavierSuggestions(e, propos.length, active, setActive, choisir, () => setOuverte(false))) return;
    if (e.key === "Enter" && ouverte && propos.length === 1) { e.preventDefault(); choisir(0); }
  };
  return (
    <div style={{ position: "relative" }}>
      <Champ
        id={id} libelle={libelle} type="text" autoComplete="off" value={texte} placeholder={placeholder} obligatoire={obligatoire} disabled={disabled}
        erreur={erreur} aide={aide}
        {...proprietesCombobox(idListe, afficher && propos.length > 0, active)}
        onChange={(e) => { setSaisie(e.target.value); setOuverte(true); setActive(-1); if (value) onChange(""); }}
        onFocus={(e) => { setOuverte(true); e.currentTarget.select(); }}
        onBlur={() => { setOuverte(false); setSaisie(null); }}
        onKeyDown={touche}
      />
      {afficher && (
        propos.length > 0 ? (
          <ul id={idListe} role="listbox" aria-label={libelle} className={f.suggestions} style={{ top: "auto", bottom: "auto", marginTop: "var(--jules-esp-1)" }}>
            {propos.map((o, i) => (
              <li key={o.id} id={idOption(idListe, i)} role="option" aria-selected={i === active} className={f.suggestion} data-active={i === active ? "oui" : undefined}
                onMouseDown={(e) => { e.preventDefault(); choisir(i); }}>
                <span>{o.libelle}</span>
              </li>
            ))}
          </ul>
        ) : saisie ? <p className="legende" role="status">Aucune personne ne correspond.</p> : null
      )}
    </div>
  );
}
