/**
 * « Mon pipeline » (RG-REC-117, D-278) : point d'entrée quotidien du RH. Toutes les candidatures actives des offres qu'il gère,
 * tous postes confondus, triées par prochaine action. RH_ADMIN en vue RH seulement (contrôle serveur dans monPipeline).
 * Un clic sur le nom ouvre la fiche du candidat dans le tableau de son offre.
 */
import type { Metadata } from "next";
import Link from "next/link";
import AccesRefuse from "@/components/pages/AccesRefuse";
import OngletsRecrutement from "@/components/recrutement/OngletsRecrutement";
import { aDroit } from "@/lib/recrutement/filtre-candidatures";
import { Badge, EnTetePage, Tableau } from "@/components/ui/base";
import { nbDemandesEnAttente } from "@/lib/recrutement/demandes";
import { monPipeline } from "@/lib/recrutement/pipeline";
import { actionAFaire, compterActions, LIBELLE_ACTION } from "@/lib/recrutement/pipeline-regles";
import { dateFr, mentionEtape } from "@/lib/recrutement/regles";
import s from "@/components/recrutement/recrutement.module.css";
import { ouvrirRec, pageErreurRec } from "../garde";

export const metadata: Metadata = { title: "Offres par candidature" };

export default async function PagePipeline() {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  let r;
  try {
    r = await monPipeline(g.ctx);
  } catch {
    return pageErreurRec();
  }
  if (r.statut !== "ok") return <AccesRefuse />;
  const nbDem = await nbDemandesEnAttente(g.ctx).catch(() => 0);
  const compteurs = compterActions(r.lignes);
  const aFaire = r.lignes.filter((l) => actionAFaire(l.action)).length;
  return (
    <div className={s.pile}>
      <OngletsRecrutement actif="pipeline" recherche={aDroit(g.ctx)} rh demandes={nbDem} candidats />
      <EnTetePage
        titre="Offres par candidature"
        sousTitre={r.lignes.length === 0 ? "Aucune candidature en cours sur tes offres publiées." : `${aFaire} candidature${aFaire > 1 ? "s" : ""} attend${aFaire > 1 ? "ent" : ""} une action de ta part, sur ${r.lignes.length} en cours dans tes offres.`}
      />
      {compteurs.length > 0 && (
        <ul className={s.compteursPipeline} aria-label="Répartition par prochaine action">
          {compteurs.map((c) => <li key={c.action}><Badge statut={actionAFaire(c.action) ? "attention" : "neutre"} icone={null}>{LIBELLE_ACTION[c.action]} · {c.nombre}</Badge></li>)}
        </ul>
      )}
      <Tableau
        legende="Mes candidatures en cours, triées par prochaine action"
        vide={{ titre: "Rien à traiter pour l'instant.", texte: "Les candidatures de tes offres publiées apparaîtront ici, avec ce qu'il reste à faire." }}
        colonnes={[{ cle: "action", titre: "Prochaine action" }, { cle: "nom", titre: "Candidat" }, { cle: "offre", titre: "Offre" }, { cle: "etape", titre: "Étape" }, { cle: "depuis", titre: "Dans l'étape" }]}
        lignes={r.lignes.map((l) => {
          const m = mentionEtape(l.colonne, l.joursEtape);
          return {
            cle: l.id,
            cellules: {
              action: <Badge statut={actionAFaire(l.action) ? "attention" : "neutre"} icone={null}>{LIBELLE_ACTION[l.action]}{l.entretien && (l.action === "debriefer" || l.action === "entretien_a_venir") ? ` (${dateFr(l.entretien)})` : ""}</Badge>,
              nom: <Link href={`/recrutement/offres/${l.offreId}?fiche=${l.id}`}>{l.prenom} {l.nom}</Link>,
              offre: <Link href={`/recrutement/offres/${l.offreId}`}>{l.offre}</Link>,
              etape: l.colonne,
              depuis: <span className={m?.attention ? s.etapeAttention : undefined}>{l.joursEtape} j</span>,
            },
            textes: { action: LIBELLE_ACTION[l.action], nom: `${l.prenom} ${l.nom}`, offre: l.offre, etape: l.colonne, depuis: String(l.joursEtape) },
            tris: { depuis: l.joursEtape },
          };
        })}
      />
    </div>
  );
}
