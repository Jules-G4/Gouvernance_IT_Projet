/**
 * Liste des onboardings : une ligne par candidat intégré, avancement de la checklist et statut. Mêmes droits que la fiche d'onboarding
 * (RH_ADMIN en vue RH ; manager en vue manager pour ses offres) ; le serveur relit le droit pour chaque offre. Autres : page « refusée ».
 */
import type { Metadata } from "next";
import Link from "next/link";
import AccesRefuse from "@/components/pages/AccesRefuse";
import OngletsRecrutement from "@/components/recrutement/OngletsRecrutement";
import s from "@/components/recrutement/recrutement.module.css";
import { Badge, EtatVide, Tableau } from "@/components/ui/base";
import { listeOnboardings } from "@/lib/recrutement/onboarding";
import { dateFr } from "@/lib/recrutement/regles";
import { aDroit } from "@/lib/recrutement/filtre-candidatures";
import { ouvrirRec, pageErreurRec } from "../garde";

export const metadata: Metadata = { title: "Onboarding" };

export default async function PageListeOnboardings() {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  let r;
  try {
    r = await listeOnboardings(g.ctx);
  } catch {
    return pageErreurRec();
  }
  if (r.statut !== "ok") return <AccesRefuse />;
  return (
    <div className={s.pile}>
      <OngletsRecrutement actif="onboarding" rh={g.ctx.estRh} candidats={aDroit(g.ctx)} />
      <h1>Onboarding</h1>
      {r.lignes.length === 0 ? <EtatVide titre="Aucun candidat intégré pour l'instant." /> : (
        <Tableau
          legende="Candidats intégrés et avancement de leur checklist"
          colonnes={[{ cle: "nom", titre: "Candidat intégré" }, { cle: "poste", titre: "Poste" }, { cle: "arrivee", titre: "Arrivée" }, { cle: "avancement", titre: "Checklist" }, { cle: "statut", titre: "Statut" }]}
          lignes={r.lignes.map((l) => ({
            cle: l.id,
            cellules: {
              nom: <Link href={`/recrutement/onboarding/${l.id}`}>{l.prenom} {l.nom}</Link>,
              poste: l.poste,
              arrivee: dateFr(l.arrivee),
              avancement: `${l.faites}/${l.total} · ${l.pourcent} %`,
              statut: <Badge statut={l.statut === "collaborateur_cree" ? "succes" : l.statut === "arrivee_a_venir" ? "neutre" : "attention"}>{l.statutLibelle}</Badge>,
            },
          }))}
        />
      )}
    </div>
  );
}
