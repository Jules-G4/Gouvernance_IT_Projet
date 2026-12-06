"use client";
/** D-341 (Jules J2) : liste des demandes envoyées à la RH depuis Jules. La RH répond elle-même (e-mail), puis prend en charge ou marque traitée. */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { traiterDemandeRhAction } from "@/app/(app)/assistant/demandes/actions";
import { Badge, Banniere, Bouton, Carte, EtatVide } from "@/components/ui/base";
import type { DemandeRhVue } from "@/lib/assistant/demandes-rh";
import { JULES_DEMANDE_RH as T } from "@/lib/libelles-jules";
import { dateHeure } from "@/lib/format";

const STATUT = { envoyee: "attention", prise_en_charge: "info", traitee: "succes" } as const;

export default function DemandesRhClient({ lignes }: { lignes: DemandeRhVue[] }) {
  const routeur = useRouter();
  const [erreur, setErreur] = useState<string | null>(null);
  const [occupe, setOccupe] = useState<string | null>(null);
  async function traiter(id: string, statut: "prise_en_charge" | "traitee") {
    setOccupe(id); setErreur(null);
    const r = await traiterDemandeRhAction(id, statut).catch(() => ({ statut: "echec" as const, message: T.erreur }));
    setOccupe(null);
    if (r.statut === "ok") routeur.refresh();
    else setErreur(r.statut === "echec" ? r.message : T.erreur);
  }
  if (lignes.length === 0) return <EtatVide titre={T.vide}>{T.videTexte}</EtatVide>;
  return (
    <div style={{ display: "grid", gap: "var(--jules-esp-3)" }}>
      {erreur && <Banniere statut="erreur" role="alert"><p>{erreur}</p></Banniere>}
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "var(--jules-esp-3)" }}>
        {lignes.map((l) => (
          <li key={l.id}>
            <Carte as="div">
              <p><strong>{l.auteur}</strong> · {T.categories[l.categorie]} · {dateHeure(l.le)} <Badge statut={STATUT[l.statut]}>{T.statuts[l.statut]}</Badge></p>
              <p style={{ whiteSpace: "pre-wrap" }}>{l.message}</p>
              {l.page && <p>{T.depuis} {l.page}</p>}
              {l.traitePar && <p>{T.statuts[l.statut]} {T.par} {l.traitePar}</p>}
              {l.statut !== "traitee" && (
                <div style={{ display: "flex", gap: "var(--jules-esp-2)", flexWrap: "wrap" }}>
                  {l.email && <a className="lien-autonome" href={`mailto:${l.email}?subject=${encodeURIComponent("Ta demande à la RH")}`}>{T.repondre}</a>}
                  {l.statut === "envoyee" && <Bouton compact variante="secondaire" disabled={occupe === l.id} onClick={() => void traiter(l.id, "prise_en_charge")}>{T.prendre}</Bouton>}
                  <Bouton compact disabled={occupe === l.id} onClick={() => void traiter(l.id, "traitee")}>{T.traiter}</Bouton>
                </div>
              )}
            </Carte>
          </li>
        ))}
      </ul>
    </div>
  );
}
