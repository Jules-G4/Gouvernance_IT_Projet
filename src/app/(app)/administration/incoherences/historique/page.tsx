/**
 * E-10 Historique des rejets (RG-GTA-33), lecture seule (INC-08). RH_ADMIN actif uniquement.
 * Pas de nom ni de prénom ; salaires et dates de naissance toujours masqués (matrice 3.8).
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import OngletsIncoherences from "@/components/pages/OngletsIncoherences";
import { LIBELLES_COLONNES, type NomColonne } from "@/lib/import/constantes";
import { compterIncoherences, historiqueRejets } from "@/lib/donnees-import";
import { dateHeure } from "@/lib/format";
import { ACCES_REFUSE, HISTORIQUE_REJETS } from "@/lib/libelles";
import { valeurAffichee } from "@/lib/masquage";
import { libelleAuteur, rhAdminActif } from "@/lib/session";
import HistoriqueRejetsClient, { type RejetAffiche } from "./HistoriqueRejetsClient";
import s from "@/components/pages/pages.module.css";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await rhAdminActif()) ? HISTORIQUE_REJETS.titreOnglet : ACCES_REFUSE.titreOnglet };
}

export default async function HistoriqueRejets() {
  if (!(await rhAdminActif())) return <AccesRefuse />;
  const [rejets, n] = await Promise.all([historiqueRejets(), compterIncoherences()]);
  const lignes: RejetAffiche[] = rejets.map((r) => {
    const details = Array.isArray(r.details) ? r.details : [];
    const corrections = new Map((r.corrections ?? []).map((c) => [c.colonne, c.apres]));
    return {
      cle: String(r.id),
      decision: dateHeure(r.decide_le),
      import: r.imports ? `${dateHeure(r.imports.debute_le)} · ${r.imports.nom_fichier}` : "—",
      ligne: r.ligne,
      id: r.id_collaborateur,
      colonnes: details.map((d) => (d.colonne ? `${LIBELLES_COLONNES[d.colonne as NomColonne] ?? d.colonne} (${d.colonne})` : "—")).join(" ; "),
      valeurs: details
        .map((d) => {
          const v = valeurAffichee(d.colonne ?? null, d.valeur ?? null) ?? "(vide)";
          const apres = d.colonne && corrections.has(d.colonne) ? valeurAffichee(d.colonne, corrections.get(d.colonne) ?? null) : null;
          return apres !== null && apres !== undefined ? `${v} → ${apres}` : v;
        })
        .join(" ; "),
      raisons: details.map((d) => d.raison ?? "").join(" "),
      type: r.type,
      auteur: r.type === "rejet_automatique" ? HISTORIQUE_REJETS.importPar(libelleAuteur(r.auteur_libelle, r.auteur_id)) : libelleAuteur(r.auteur_libelle, r.auteur_id),
      motif: r.motif,
      commentaire: r.type === "rejet_manuel" || r.type === "validee_apres_correction" ? r.commentaire ?? "" : null,
    };
  });
  return (
    <>
      <div className={s.entete}>
        <p className={`${s.filAriane} ${s.masqueMobile}`}>{HISTORIQUE_REJETS.filAriane}</p>
        <h1>{HISTORIQUE_REJETS.titre}</h1>
        <p className={s.intro}>{HISTORIQUE_REJETS.intro}</p>
      </div>
      <OngletsIncoherences actif="historique" n={n} />
      <HistoriqueRejetsClient lignes={lignes} />
    </>
  );
}
