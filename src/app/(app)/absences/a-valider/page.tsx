/**
 * A-07 « Demandes à valider » (« à traiter » pour un RH_ADMIN). Liste calculée par le serveur : demandes dont la personne est le valideur
 * ou le délégataire, jamais les siennes, jamais une Maladie pour un manager. Un COLLABORATEUR reçoit « Oups, cette page n'est pas pour toi. ».
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { ECRAN } from "@/lib/absences/ecrans";
import { arretsAVerifierListe, demandesAValider } from "@/lib/absences/services";
import { ouvrirAbsences, pageErreur } from "../garde";
import OngletsAbsences, { delegationVisible } from "../OngletsAbsences";
import ListeATraiter from "@/components/ui/ListeATraiter";
import { dateHeure } from "@/lib/format";
import AValiderClient from "./AValiderClient";

export const metadata: Metadata = { title: ECRAN.titreOngletAValider };

export default async function PageAValider() {
  const g = await ouvrirAbsences();
  if (!("ctx" in g)) return g.page;
  let r;
  try {
    r = await demandesAValider(g.ctx);
  } catch (e) {
    return pageErreur(e);
  }
  if (r.statut !== "ok") return <AccesRefuse />;
  const arrets = await arretsAVerifierListe(g.ctx).catch(() => null);
  return (
    <>
      <OngletsAbsences actif="valider" role={g.ctx.moi.profil} vue={g.ctx.vue} aValider={r.cartes.length} delegation={delegationVisible(g.ctx)} />
      {/* D-390 : file RH des justificatifs d'arrêt (l'alerte de l'accueil mène ici) */}
      {arrets && arrets.length > 0 && (
        <ListeATraiter
          id="titre-arrets" repliable ouvert titre="Justificatifs d'arrêt à vérifier" total={arrets.length}
          lignes={arrets.map((a) => ({
            cle: a.id, etiquette: { libelle: "Arrêt", statut: a.depose ? "information" : "attention" }, titre: a.personne,
            detail: `${a.envoyeeLe ? `Demande envoyée le ${dateHeure(a.envoyeeLe)} · ` : ""}${a.depose ? "justificatif déposé, à vérifier" : "aucun justificatif déposé"}`,
            href: `/absences/demande/${a.id}`, action: a.depose ? "Vérifier" : "Suivre",
          }))}
        />
      )}
      <AValiderClient cartes={r.cartes} remplacements={r.remplacements} repli={r.repli} rh={g.ctx.moi.profil === "RH_ADMIN"} />
    </>
  );
}
