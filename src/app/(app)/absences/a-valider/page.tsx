/**
 * A-07 « Demandes à valider » (« à traiter » pour un RH_ADMIN). Liste calculée par le serveur : demandes dont la personne est le valideur
 * ou le délégataire, jamais les siennes, jamais une Maladie pour un manager. Un COLLABORATEUR reçoit « Oups, cette page n'est pas pour toi. ».
 * RG-GTA-221 : file unique avec les feuilles de temps et les signalements de l'équipe directe (ou des personnes sans manager pour le RH).
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { ECRAN } from "@/lib/absences/ecrans";
import { arretsAVerifierListe, demandesAValider } from "@/lib/absences/services";
import { ouvrirAbsences, pageErreur } from "../garde";
import OngletsAbsences, { delegationVisible } from "../OngletsAbsences";
import FileATraiterClient from "@/components/temps-absences/FileATraiterClient";
import Link from "next/link";
import OngletsTempsAbsences from "@/components/temps-absences/OngletsTempsAbsences";
import { contexteFeuille, contexteSignalement } from "@/lib/temps-travail/adaptateurs";
import { TA } from "@/lib/libelles-temps-travail";
import { feuillesAValider } from "@/lib/temps-travail/feuille-services";
import { contexteRec } from "@/lib/recrutement/contexte";
import { resumeAccueilEntretiens } from "@/lib/entretiens/tableaux";
import { signalementsRecus } from "@/lib/temps-travail/signalements";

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
  const cf = await contexteFeuille();
  const cs = await contexteSignalement();
  const feuilles = cf.etat === "actif" ? await feuillesAValider(cf.ctx).catch(() => null) : null;
  const recus = cs.etat === "actif" ? await signalementsRecus(cs.ctx).catch(() => null) : null;
  const listeFeuilles = feuilles && feuilles.statut === "ok" ? feuilles.feuilles : [];
  const listeSignalements = recus && recus.statut === "ok" ? recus.lignes.filter((l) => l.statut === "nouveau") : [];
  const listeArrets = arrets ?? []; // RG-GTA-227 : les justificatifs d'arrêt à vérifier sont dans la file unique
  // RG-GTA-265 : les entretiens à conduire rejoignent le même fil (un nombre, jamais un nom ni un contenu) ; illisibles, ils n'empêchent pas le reste
  const cr = await contexteRec().catch(() => null);
  const ent = cr && cr.etat === "actif" ? await resumeAccueilEntretiens(cr.ctx).catch(() => null) : null;
  const entretiens = ent && ent.aTraiter > 0 ? { n: ent.aTraiter, enRetard: ent.enRetard } : null;
  const total = r.cartes.length + listeFeuilles.length + listeSignalements.length + listeArrets.length;
  const entierRh = g.ctx.moi.profil === "RH_ADMIN" && g.ctx.vue === "rh";
  return (
    <>
      {entierRh
        ? <OngletsTempsAbsences actif="valider" aValider={total} />
        : <OngletsAbsences actif="valider" role={g.ctx.moi.profil} vue={g.ctx.vue} aValider={total} delegation={delegationVisible(g.ctx)} />}
      {!entierRh && <h1>{ECRAN.titreAValider}</h1>}
      {entierRh && <p style={{ textAlign: "right", margin: 0 }}><Link href="/absences/historique">{TA.historique}</Link></p>}{/* RG-GTA-240 : « Historique des demandes » remonté au-dessus de la liste */}
      <FileATraiterClient cartes={r.cartes} feuilles={listeFeuilles} signalements={listeSignalements} arrets={listeArrets} entretiens={entretiens} remplacements={r.remplacements} repli={r.repli} />
    </>
  );
}
