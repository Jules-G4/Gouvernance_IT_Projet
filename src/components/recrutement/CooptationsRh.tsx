"use client";
/** D-322 : liste des recommandations à traiter (RH). Créer la candidature (source Cooptation) ou classer sans suite ; dans les deux cas, les données de la personne sont supprimées. */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { actionTraiterCooptation } from "@/app/(app)/recrutement/actions";
import { Banniere, Bouton, Carte, EtatVide } from "@/components/ui/base";
import type { CooptationVue } from "@/lib/recrutement/cooptation";
import { texteCode } from "@/lib/recrutement/messages";
import { dateHeure } from "@/lib/format";
import s from "./recrutement.module.css";

export default function CooptationsRh({ lignes }: { lignes: CooptationVue[] }) {
  const routeur = useRouter();
  const [erreur, setErreur] = useState<string | null>(null);
  const [occupe, setOccupe] = useState<string | null>(null);
  async function traiter(id: string, issue: "candidature" | "sans_suite") {
    setOccupe(id); setErreur(null);
    const r = (await actionTraiterCooptation(id, issue)) as { statut: string; code?: string; champs?: Record<string, string> };
    setOccupe(null);
    if (r.statut === "ok") routeur.refresh();
    else setErreur(r.champs?.email ?? (r.code ? texteCode(r.code) : texteCode("REC_ERREUR")));
  }
  if (lignes.length === 0) return <EtatVide titre="Aucune recommandation à traiter">Quand un collaborateur recommande quelqu&apos;un, la recommandation arrive ici.</EtatVide>;
  return (
    <div className={s.pile}>
      <p className="legende">Contacte d&apos;abord la personne pour l&apos;informer de la recommandation, puis crée sa candidature. Les données sont supprimées dès le traitement, et au bout de 60 jours.</p>
      {erreur && <Banniere statut="erreur" role="alert"><p>{erreur}</p></Banniere>}
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "var(--jules-esp-3)" }}>
        {lignes.map((l) => (
          <li key={l.id}>
            <Carte>
              <div className={s.pile}>
                <p><strong>{l.prenom} {l.nom}</strong> · {l.email}</p>
                <p className="legende">Pour « {l.offre} » · recommandé par {l.coopteur} le {dateHeure(l.le)}</p>
                {l.message && <p>« {l.message} »</p>}
                <div style={{ display: "flex", gap: "var(--jules-esp-2)", flexWrap: "wrap" }}>
                  <Bouton compact enCours={occupe === l.id} onClick={() => traiter(l.id, "candidature")}>Créer la candidature</Bouton>
                  <Bouton variante="secondaire" compact enCours={occupe === l.id} onClick={() => traiter(l.id, "sans_suite")}>Classer sans suite</Bouton>
                </div>
              </div>
            </Carte>
          </li>
        ))}
      </ul>
    </div>
  );
}
