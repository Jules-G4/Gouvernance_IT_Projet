"use client";
/**
 * Champ « Autre motif » (RG-GTA-187, retour de Marie-Lou du 14/12/2026 : « la liste déroulante OU écrire le motif, dans la même section »).
 * Un seul champ : on déroule la liste (groupée par famille) ou on tape quelques lettres pour la filtrer ; accents et casse ignorés.
 * Ne propose que les types déjà autorisés pour le contrat (RG-GTA-60) : le serveur contrôle de nouveau à l'envoi.
 */
import { useId, useMemo, useState } from "react";
import { Champ } from "@/components/ui/base";
import { ECRAN } from "@/lib/absences/ecrans";
import { LIBELLES_TYPES } from "@/lib/absences/messages";
import { motifsCorrespondants } from "@/lib/absences/recherche-motif";
import { FAMILLES_PARTICULIERES, type TypeAbsence } from "@/lib/absences/regles";
import s from "./absences.module.css";

type Entree = { type: "groupe"; libelle: string } | { type: "motif"; code: TypeAbsence };

/** Liste affichée : tous les motifs groupés par famille (champ vide) ou les motifs trouvés (saisie). Fonction pure, testée. */
export function entreesMotifs(saisie: string, autorises: readonly TypeAbsence[], avecMaladie = false): Entree[] {
  if (saisie.trim() !== "") return motifsCorrespondants(saisie, autorises).map((code) => ({ type: "motif", code }));
  // RG-GTA-197 : dans le panneau de demande, l'arrêt maladie est le premier choix du menu
  const maladie: Entree[] = avecMaladie && autorises.includes("Maladie") ? [{ type: "motif", code: "Maladie" }] : [];
  return [...maladie, ...FAMILLES_PARTICULIERES.flatMap((f) => {
    const dispo = f.types.filter((t) => autorises.includes(t));
    return dispo.length === 0 ? [] : [{ type: "groupe" as const, libelle: f.libelle }, ...dispo.map((code) => ({ type: "motif" as const, code }))];
  })];
}

export default function ChampMotif({ autorises, valeur, onChoisir, avecMaladie = false }: { avecMaladie?: boolean; autorises: readonly TypeAbsence[]; valeur: TypeAbsence | null; onChoisir: (t: TypeAbsence) => void }) {
  const id = useId();
  const [saisie, setSaisie] = useState("");
  const [ouvert, setOuvert] = useState(false);
  const [actif, setActif] = useState(-1);
  const entrees = useMemo(() => entreesMotifs(saisie, autorises, avecMaladie), [saisie, autorises, avecMaladie]);
  const motifs = entrees.flatMap((e, i) => (e.type === "motif" ? [i] : []));
  const texte = ouvert ? saisie : valeur ? LIBELLES_TYPES[valeur] : saisie;

  const choisir = (t: TypeAbsence) => { onChoisir(t); setSaisie(""); setOuvert(false); setActif(-1); };
  const deplacer = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { setOuvert(false); return; }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOuvert(true);
      if (motifs.length === 0) return;
      const p = motifs.indexOf(actif);
      setActif(motifs[(p + (e.key === "ArrowDown" ? 1 : -1) + motifs.length) % motifs.length]);
    } else if (e.key === "Enter") {
      e.preventDefault(); // Entrée ne soumet jamais le formulaire : seul le bouton de confirmation envoie
      if (!ouvert) return;
      const cible = entrees[actif] ?? (motifs.length === 1 ? entrees[motifs[0]] : undefined);
      if (cible?.type === "motif") { choisir(cible.code); }
    }
  };

  return (
    <div className={s.combo} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOuvert(false); }}>
      <Champ
        id={`${id}-motif`} type="text" libelle={ECRAN.motifAutre} autoComplete="off" value={texte} placeholder={ECRAN.autreMotifChoisir}
        role="combobox" aria-expanded={ouvert} aria-controls={`${id}-liste`} aria-autocomplete="list" aria-activedescendant={actif >= 0 ? `${id}-o${actif}` : undefined}
        onFocus={() => setOuvert(true)} onClick={() => setOuvert(true)} onKeyDown={deplacer}
        onChange={(e) => { setSaisie(e.target.value); setOuvert(true); setActif(-1); }}
      />
      {ouvert && (
        <ul id={`${id}-liste`} role="listbox" aria-label={ECRAN.motifAutre} className={s.comboListe}>
          {motifs.length === 0 && <li role="presentation" className={s.comboVide}>{ECRAN.motifAutreVide}</li>}
          {entrees.map((e, i) => e.type === "groupe" ? (
            <li key={`g${i}`} role="presentation" className={s.comboGroupe}>{e.libelle}</li>
          ) : (
            <li
              key={e.code} id={`${id}-o${i}`} role="option" aria-selected={e.code === valeur} className={`${s.comboOption} ${i === actif ? s.comboActif : ""}`}
              onMouseDown={(ev) => ev.preventDefault()} onClick={() => choisir(e.code)}
            >{LIBELLES_TYPES[e.code]}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
