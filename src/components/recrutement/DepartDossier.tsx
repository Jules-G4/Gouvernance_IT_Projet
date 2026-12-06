"use client";
/** D-333 (RG-OFF-02 à 04) : checklist d'un départ, clôture (toutes les étapes obligatoires faites) ou annulation. */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { actionCloreDepart, actionCocherDepart } from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, Carte } from "@/components/ui/base";
import { dateFr } from "@/lib/recrutement/regles";
import { libelleMotifDepart } from "@/lib/recrutement/cycle-regles";
import type { DepartDossier as Dossier } from "@/lib/recrutement/cycle";
import ListeTachesCycle from "./ListeTachesCycle";
import s from "./recrutement.module.css";

export default function DepartDossier({ depart }: { depart: Dossier }) {
  const routeur = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const restantes = depart.taches.filter((t) => t.obligatoire && !t.faite).length;
  async function clore(statut: "termine" | "annule") {
    setOccupe(true); setMessage(null);
    try {
      const r = await actionCloreDepart(depart.id, statut);
      if (r.statut === "ok") routeur.refresh(); else setMessage("message" in r && typeof r.message === "string" ? r.message : "Oups, ça n'a pas marché. Réessaie.");
    } catch { setMessage("Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie."); }
    finally { setOccupe(false); }
  }
  return (
    <Carte as="section" aria-labelledby="t-depart" className={s.pile}>
      <h2 id="t-depart">{depart.nom}</h2>
      <p className={s.meta}>{depart.poste ? `${depart.poste} · ` : ""}départ le {dateFr(depart.dateDepart)} · {libelleMotifDepart(depart.motif)} <Badge statut={depart.statut === "en_cours" ? "attention" : depart.statut === "termine" ? "succes" : "neutre"} icone={null}>{depart.statut === "en_cours" ? "En cours" : depart.statut === "termine" ? "Terminé" : "Annulé"}</Badge></p>
      {message && <Banniere statut="erreur"><p>{message}</p></Banniere>}
      <ListeTachesCycle etiquette="Étapes du départ" lecture={depart.statut !== "en_cours"} taches={depart.taches} cocher={(code, fait) => actionCocherDepart(depart.id, code, fait)} />
      {depart.statut === "en_cours" && (
        <div className={s.actions}>
          <Bouton type="button" enCours={occupe} disabled={restantes > 0} onClick={() => clore("termine")}>{restantes > 0 ? `Terminer le départ (${restantes} étape${restantes > 1 ? "s" : ""} à faire)` : "Terminer le départ"}</Bouton>
          <Bouton type="button" variante="secondaire" enCours={occupe} onClick={() => clore("annule")}>Annuler le départ</Bouton>
        </div>
      )}
    </Carte>
  );
}
