"use client";
/**
 * D-402 : choix de la personne qui part par RECHERCHE (nom, prénom, poste) à la place d'une liste déroulante de ~100 noms.
 * La recherche se fait dans la liste déjà transmise par le serveur (la RH voit déjà toutes ces personnes) ; le navigateur ne renvoie que l'identifiant,
 * recontrôlé côté serveur à l'ouverture du dossier (RG-OFF-01). Clavier : flèches, Entrée, Échap.
 */
import { useMemo, useState } from "react";
import { Bouton, Champ } from "@/components/ui/base";
import type { PersonneDepart } from "@/lib/recrutement/cycle";

const normaliser = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default function ChoixPersonneDepart({ id, personnes, valeur, onChoix, erreur }: { id: string; personnes: PersonneDepart[]; valeur: string; onChoix: (p: PersonneDepart | null) => void; erreur?: string }) {
  const [terme, setTerme] = useState("");
  const [actif, setActif] = useState(0);
  const choisie = personnes.find((p) => String(p.id) === valeur) ?? null;
  const resultats = useMemo(() => {
    const mots = normaliser(terme).split(/\s+/).filter(Boolean);
    if (mots.length === 0) return [];
    return personnes.filter((p) => { const l = normaliser(p.libelle); return mots.every((m) => l.includes(m)); }).slice(0, 8);
  }, [terme, personnes]);
  const choisir = (p: PersonneDepart) => { onChoix(p); setTerme(""); setActif(0); };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--jules-esp-2)" }}>
      {choisie ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--jules-esp-2)" }}>
          <p style={{ margin: 0 }}><strong>Personne qui part</strong> <span style={{ color: "var(--jules-texte-doux, inherit)" }}>(obligatoire)</span></p>
          <p style={{ margin: 0 }} data-testid="depart-personne-choisie">{choisie.libelle}</p>
          <div><Bouton type="button" variante="discret" compact onClick={() => onChoix(null)}>Changer de personne</Bouton></div>
        </div>
      ) : (
        <>
          <Champ id={id} libelle="Personne qui part" obligatoire={false} type="search" autoComplete="off" role="combobox" aria-expanded={resultats.length > 0} aria-controls={`${id}-liste`} aria-autocomplete="list"
            value={terme} onChange={(e) => { setTerme(e.target.value); setActif(0); }} erreur={erreur} aide="Cherche par nom, prénom ou poste."
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" && resultats.length) { e.preventDefault(); setActif((a) => Math.min(a + 1, resultats.length - 1)); }
              else if (e.key === "ArrowUp" && resultats.length) { e.preventDefault(); setActif((a) => Math.max(a - 1, 0)); }
              else if (e.key === "Enter" && resultats[actif]) { e.preventDefault(); choisir(resultats[actif]); }
              else if (e.key === "Escape") setTerme("");
            }} />
          {terme.trim() && resultats.length === 0 && <p className="legende" role="status">Personne ne correspond. Seules les personnes en poste sans dossier de départ en cours sont proposées.</p>}
          {resultats.length > 0 && (
            <ul id={`${id}-liste`} role="listbox" aria-label="Personnes trouvées" style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "var(--jules-esp-1)" }}>
              {resultats.map((p, i) => (
                <li key={p.id} role="option" aria-selected={i === actif}>
                  <Bouton type="button" variante={i === actif ? "principal" : "secondaire"} compact onClick={() => choisir(p)}>{p.libelle}</Bouton>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
