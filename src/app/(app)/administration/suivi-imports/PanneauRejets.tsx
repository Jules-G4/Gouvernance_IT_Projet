/**
 * Onglet « Historique des rejets » (RG-GTA-33), lecture seule (INC-08). Le contrôle RH_ADMIN actif est fait par la page.
 * Pas de nom ni de prénom ; salaires et dates de naissance toujours masqués (matrice 3.8).
 */
import { LIBELLES_COLONNES, type NomColonne } from "@/lib/import/constantes";
import { historiqueCorrections, historiqueRejets } from "@/lib/donnees-import";
import { COR } from "@/lib/libelles";
import { dateHeure } from "@/lib/format";
import { HISTORIQUE_REJETS } from "@/lib/libelles";
import { valeurAffichee } from "@/lib/masquage";
import { libelleAuteur } from "@/lib/session";
import HistoriqueRejetsClient, { type RejetAffiche } from "./HistoriqueRejetsClient";
import s from "@/components/pages/pages.module.css";

export default async function PanneauRejets() {
  const rejets = await historiqueRejets();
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
  // C-38 : corrections et vérifications d'avertissements dans la même page (RG-GTA-91 point 3) ; jamais de nom ni de prénom
  const corrections = await historiqueCorrections().catch(() => []);
  for (const c of corrections) {
    const ch = c.changements ?? [];
    lignes.push({
      cle: `cor-${c.anomalie_id}-${c.type}`,
      decision: dateHeure(c.cree_le),
      import: c.imports ? `${dateHeure(c.imports.debute_le)} · ${c.imports.nom_fichier}` : "—",
      ligne: null,
      id: c.id_collaborateur,
      colonnes: ch.map((x) => `${LIBELLES_COLONNES[x.colonne as NomColonne] ?? x.colonne} (${x.colonne})`).join(" ; ") || "—",
      valeurs: ch.map((x) => `${x.avant ?? "(vide)"} → ${x.apres ?? "(vide)"}`).join(" ; ") || "—",
      raisons: c.type === "corrige" ? COR.traceTypes.corrige : COR.traceTypes.verifie,
      type: c.type === "corrige" ? "avertissement_corrige" : "avertissement_verifie",
      auteur: String(c.auteur_id),
      motif: c.type === "corrige" ? c.motif ?? "—" : null,
      commentaire: c.commentaire ?? "",
    });
  }
  return (
    <>
      <p className={s.intro}>{HISTORIQUE_REJETS.intro}</p>
      <HistoriqueRejetsClient lignes={lignes} />
    </>
  );
}
