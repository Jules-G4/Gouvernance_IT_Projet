"use client";
/**
 * D-332, D-333 : liste de tâches cochables (matériel / accès IT d'une arrivée, ou départ). Le navigateur n'envoie que le code de la tâche et son état ;
 * le serveur relit droits, dossier et liste. Réutilisée par les deux blocs (même présentation que le parrain).
 */
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Badge, Banniere } from "@/components/ui/base";
import { dateFr } from "@/lib/recrutement/regles";
import type { TacheVueCycle } from "@/lib/recrutement/cycle-regles";
import s from "./recrutement.module.css";

export default function ListeTachesCycle({ taches, cocher, lecture, etiquette }: { taches: TacheVueCycle[]; cocher: (code: string, fait: boolean) => Promise<{ statut: string; message?: string }>; lecture?: boolean; etiquette: string }) {
  const routeur = useRouter();
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();
  return (
    <div className={s.pile}>
      {erreur && <Banniere statut="erreur"><p>{erreur}</p></Banniere>}
      <ul className={s.taches} aria-label={etiquette}>
        {taches.map((t) => (
          <li key={t.code} className={s.tache}>
            <label>
              <input type="checkbox" checked={t.faite} disabled={lecture || enCours} onChange={(e) => { const fait = e.target.checked; setErreur(null); demarrer(async () => {
                const r = await cocher(t.code, fait);
                if (r.statut === "ok") routeur.refresh(); else setErreur(r.message ?? "Oups, ça n'a pas marché. Réessaie.");
              }); }} />{" "}
              {t.libelle}{t.reference ? ` (art. ${t.reference})` : ""}
            </label>{" "}
            <span className={s.meta}>· {t.faite ? "fait" : `pour le ${dateFr(t.echeance)}`}{!t.obligatoire ? " · facultatif" : ""}</span>
            {t.enRetard && <> <Badge statut="erreur" icone={null}>En retard</Badge></>}
          </li>
        ))}
      </ul>
    </div>
  );
}
