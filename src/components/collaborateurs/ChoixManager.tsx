"use client";
/**
 * D-390 : choix du manager par recherche (nom, prénom, service) à la place de la saisie d'un identifiant. Réutilise la recherche serveur existante
 * (même périmètre et mêmes contrôles) ; le navigateur ne renvoie que l'identifiant choisi, que le serveur recontrôle à l'enregistrement.
 */
import { useEffect, useState } from "react";
import { actionRechercher } from "@/app/(app)/collaborateurs/actions";
import { Bouton, Champ } from "@/components/ui/base";
import type { ResultatRecherche } from "@/lib/collaborateurs/acces";

export default function ChoixManager({ id, valeur, nomActuel, onChange, erreur }: { id: string; valeur: string; nomActuel: string | null; onChange: (id: string) => void; erreur?: string }) {
  const [terme, setTerme] = useState("");
  const [choix, setChoix] = useState<string | null>(valeur ? nomActuel : null);
  const [resultats, setResultats] = useState<ResultatRecherche[]>([]);
  const [info, setInfo] = useState<string | null>(null);
  useEffect(() => {
    if (terme.trim().length < 2) { setResultats([]); setInfo(null); return; }
    const t = setTimeout(async () => {
      const r = await actionRechercher(terme.trim());
      if (r.statut === "ok") { setResultats(r.resultats.filter((x) => !x.inactif).slice(0, 6)); setInfo(r.resultats.length === 0 ? "Personne ne correspond." : null); }
      else { setResultats([]); setInfo("La recherche n'a pas abouti."); }
    }, 250);
    return () => clearTimeout(t);
  }, [terme]);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--jules-esp-2)" }}>
      <Champ id={id} libelle="Manager" type="search" autoComplete="off" value={terme} onChange={(e) => setTerme(e.target.value)} erreur={erreur}
        aide={choix ? `Manager actuel : ${choix}. Cherche un nom ou un service pour le changer.` : "Cherche par nom, prénom ou service. Laisse vide si la personne n'a pas de manager."} />
      {info && <p className="legende" role="status">{info}</p>}
      {resultats.length > 0 && (
        <ul role="listbox" aria-label="Résultats" style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "var(--jules-esp-1)" }}>
          {resultats.map((r) => (
            <li key={r.id}>
              <Bouton type="button" variante="secondaire" compact onClick={() => { onChange(String(r.id)); setChoix(`${r.prenom} ${r.nom} · ${r.service}`); setTerme(""); setResultats([]); }}>
                {r.prenom} {r.nom} · {r.poste} · {r.service}
              </Bouton>
            </li>
          ))}
        </ul>
      )}
      {valeur && <Bouton type="button" variante="discret" compact onClick={() => { onChange(""); setChoix(null); }}>Retirer le manager</Bouton>}
    </div>
  );
}
