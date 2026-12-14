"use client";
/**
 * Créneaux d'entretien (E-05, RG-ENT-62) : l'évaluateur propose 1 à 5 créneaux, la personne évaluée en choisit un, l'entretien est « planifié » et
 * l'invitation .ics se télécharge. Affichage seulement : contrôles et droits côté serveur (creneaux-service.ts).
 */
import { useState } from "react";
import { actionChoisirCreneau, actionProposerCreneaux } from "@/app/(app)/entretiens/actions";
import { Badge, Bouton, Champ, Selecteur } from "@/components/ui/base";
import { DUREES_CRENEAU, MAX_CRENEAUX, type CreneauSaisie, type CreneauVue } from "@/lib/entretiens/creneaux";
import { dateFr } from "@/lib/entretiens/regles";
import c from "./entretiens.module.css";

interface Props { entretienId: string; creneaux: CreneauVue[]; role: "evalue" | "evaluateur" | "lecture"; ouvert: boolean; apres: () => Promise<void> | void }
const VIDE: CreneauSaisie = { jour: "", heure: "09:00", duree: 60 };
const libelle = (x: { jour: string; heure: string }) => `${dateFr(x.jour)} à ${x.heure.replace(":", " h ")}`;

export default function CreneauxEntretien({ entretienId, creneaux, role, ouvert, apres }: Props) {
  const [saisie, setSaisie] = useState<CreneauSaisie[]>([{ ...VIDE }]);
  const [message, setMessage] = useState("");
  const choisi = creneaux.find((x) => x.statut === "choisi");
  async function agir(f: () => Promise<{ statut: string; message?: string }>) {
    setMessage("");
    try { const r = await f(); if (r.statut === "ok") await apres(); else setMessage(r.message ?? "Oups, ça n'a pas marché. Réessaie dans un instant."); }
    catch { setMessage("Oups, ça n'a pas marché. Réessaie dans un instant."); }
  }
  if (role === "lecture") return null;
  if (!ouvert && !choisi) return null;
  const peutProposer = role === "evaluateur" && ouvert;
  if (!peutProposer && creneaux.length === 0) return <p className="legende">Ton manager va te proposer des créneaux pour cet entretien.</p>;
  return (
    <section className={c.creneaux} aria-labelledby="titre-creneaux">
      <h4 id="titre-creneaux">Date de l&apos;entretien</h4>
      {choisi && (
        <p>
          <Badge statut="succes">Planifié</Badge> {libelle(choisi)} ({choisi.dureeMin} min){" "}
          <a className={c.lienPersonne} href={`/entretiens/${entretienId}/ics`} download>Ajouter à mon agenda</a>
        </p>
      )}
      {role === "evalue" && ouvert && creneaux.length > 0 && (
        <ul className={c.cartesPistes} aria-label="Créneaux proposés">
          {creneaux.map((x) => (
            <li key={`${x.jour}${x.heure}`} className={`${c.cartePiste} ${x.statut === "choisi" ? c.pisteRetenue : ""}`}>
              <strong>{libelle(x)}</strong><span className="legende">{x.dureeMin} min</span>
              {x.statut !== "choisi" && <Bouton variante="secondaire" compact onClick={() => agir(() => actionChoisirCreneau(entretienId, x.jour, x.heure))}>{choisi ? "Choisir celui-ci à la place" : "Choisir ce créneau"}</Bouton>}
            </li>
          ))}
        </ul>
      )}
      {peutProposer && (
        <div className={c.pile}>
          <p className="legende">{choisi ? "Tu peux proposer de nouveaux créneaux : ils remplacent le créneau choisi." : "Propose jusqu'à 5 créneaux : la personne en choisira un."}</p>
          {saisie.map((x, i) => (
            <div key={i} className={c.ligneCreneau}>
              <Champ id={`cr-jour-${i}`} libelle={`Jour ${i + 1}`} type="date" aide="" value={x.jour} onChange={(e) => setSaisie((p) => p.map((y, k) => (k === i ? { ...y, jour: e.target.value } : y)))} />
              <Champ id={`cr-heure-${i}`} libelle="Heure" type="time" value={x.heure} onChange={(e) => setSaisie((p) => p.map((y, k) => (k === i ? { ...y, heure: e.target.value } : y)))} />
              <Selecteur id={`cr-duree-${i}`} libelle="Durée" value={String(x.duree)} onChange={(e) => setSaisie((p) => p.map((y, k) => (k === i ? { ...y, duree: Number(e.target.value) } : y)))}>
                {DUREES_CRENEAU.map((d) => <option key={d} value={d}>{d} min</option>)}
              </Selecteur>
              {saisie.length > 1 && <Bouton variante="discret" compact onClick={() => setSaisie((p) => p.filter((_, k) => k !== i))}>Retirer</Bouton>}
            </div>
          ))}
          <span className={c.actionsProposition}>
            {saisie.length < MAX_CRENEAUX && <Bouton variante="discret" compact onClick={() => setSaisie((p) => [...p, { ...VIDE }])}>Ajouter un créneau</Bouton>}
            <Bouton compact disabled={saisie.some((x) => !x.jour || !x.heure)} onClick={() => agir(async () => { const r = await actionProposerCreneaux(entretienId, saisie); if (r.statut === "ok") setSaisie([{ ...VIDE }]); return r; })}>Proposer ces créneaux</Bouton>
          </span>
        </div>
      )}
      {message && <p role="alert" className="erreur">{message}</p>}
    </section>
  );
}
