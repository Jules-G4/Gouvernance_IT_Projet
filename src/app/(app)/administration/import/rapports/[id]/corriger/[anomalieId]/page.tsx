/**
 * C-33 Formulaire « Corriger un avertissement » (RH_ADMIN actif en vue RH). Tout est décidé sur le serveur avant
 * d'afficher un champ : rôle, vue, avertissement corrigeable, rapport de moins de 6 mois, autre fiche que la sienne.
 * La date de naissance n'est jamais dans la page : elle se révèle à la demande.
 */
import { rhAdminOuRefus } from "@/lib/refus";
import type { Metadata } from "next";
import Link from "next/link";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { Banniere, LienRetour } from "@/components/ui/base";
import { depotCorrections } from "@/lib/import/corrections-adaptateur";
import { avertissementToujoursVrai, CORRIGEABLES, jetonFiche, managersProposes, rapportCorrigeable } from "@/lib/import/corrections";
import { dateDuJourParis } from "@/lib/import/outils";
import { COR, RAISONS_COURTES } from "@/lib/libelles";
import { rhAdminActif } from "@/lib/session";
import { adminServeur, motDePasseDemo } from "@/lib/supabase/admin";
import FormulaireCorrection, { type DonneesFormulaire } from "./FormulaireCorrection";
import s from "@/components/pages/pages.module.css";

export const metadata: Metadata = { title: COR.titrePage };

export default async function PageCorriger({ params }: { params: Promise<{ id: string; anomalieId: string }> }) {
  const moi = await rhAdminOuRefus("import_correction");
  if (!moi) return <AccesRefuse />;
  const { id, anomalieId } = await params;
  const admin = adminServeur();
  const mdp = motDePasseDemo();
  const retour = `/administration/import/rapports/${encodeURIComponent(id)}`;
  const message = (m: string) => (<><LienRetour href={retour}>{COR.retourRapport}</LienRetour><h1>{COR.titrePage}</h1><Banniere statut="info">{m}</Banniere></>);
  if (!admin || !mdp || !/^\d{1,12}$/.test(anomalieId)) return <AccesRefuse />;
  const dep = depotCorrections(admin, mdp, { id: moi.id, libelle: "" });
  const a = await dep.anomalie(Number(anomalieId));
  if (!a || a.importId !== id || a.niveau !== "avertissement" || a.idCollaborateur === null || !CORRIGEABLES[a.code]) return <AccesRefuse />;
  const dateRef = dateDuJourParis();
  if (!rapportCorrigeable(a.dateImport, dateRef)) return message(COR.tropAncien);
  if (a.idCollaborateur === moi.id) return message(COR.propreFiche);
  const { fiches } = await dep.fiches();
  const f = fiches.get(a.idCollaborateur);
  if (!f) return message(COR.pasDeFiche);
  const traces = await dep.traces(a.id);
  if (traces.some((t) => t.type === "corrige")) return message(COR.dejaTraite(String(traces[0].auteurId), traces[0].creeLe.slice(0, 10)));
  if (!avertissementToujoursVrai(a.code, f)) return message(COR.perime);

  const mgr = f.id_manager !== null ? fiches.get(f.id_manager) : undefined;
  const donnees: DonneesFormulaire = {
    anomalieId: a.id,
    code: a.code,
    raison: RAISONS_COURTES[a.code] ?? a.code,
    idCollaborateur: f.id_collaborateur,
    typeContrat: f.type_contrat,
    service: f.code_service,
    manager: mgr ? `${mgr.nom} ${mgr.prenom}` : null,
    dateEmbauche: f.date_embauche,
    dateFin: f.date_fin_contrat,
    jeton: jetonFiche(f),
    confirmable: CORRIGEABLES[a.code].confirmable,
    managers: CORRIGEABLES[a.code].colonnes.includes("id_manager") ? managersProposes(f.id_collaborateur, fiches, dateRef) : [],
    retour,
  };
  return (
    <>
      <div className={s.entete}>
        <h1>{COR.titrePage}</h1>
      </div>
      <FormulaireCorrection d={donnees} />
    </>
  );
}
