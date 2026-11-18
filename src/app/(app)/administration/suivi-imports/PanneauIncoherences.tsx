/**
 * Onglet « Incohérences à traiter » (RG-GTA-31). Le contrôle RH_ADMIN actif est fait par la page (INC-01).
 * Minimisation (matrice 3.7) : salaire et date de naissance jamais affichés dans la liste ;
 * seules les informations affichées sont envoyées au navigateur.
 */
import { cookies } from "next/headers";
import { Banniere } from "@/components/ui/base";
import { COOKIE_MESSAGE } from "@/lib/session-constantes";
import { LIBELLES_COLONNES, type NomColonne } from "@/lib/import/constantes";
import { listeIncoherences } from "@/lib/donnees-import";
import { dateHeure, nombreFrancais } from "@/lib/format";
import { INCOHERENCES } from "@/lib/libelles";
import { valeurAffichee } from "@/lib/masquage";
import ListeIncoherencesClient, { type IncoherenceAffichee } from "./ListeIncoherencesClient";
import s from "@/components/pages/pages.module.css";

export default async function PanneauIncoherences({ moiId }: { moiId: number }) {
  const lignes = await listeIncoherences();
  let flash: { ok: boolean; message: string } | null = null;
  try {
    const brut = (await cookies()).get(COOKIE_MESSAGE)?.value;
    flash = brut ? JSON.parse(brut) : null;
  } catch {
    flash = null;
  }
  const affichees: IncoherenceAffichee[] = lignes.map((l) => {
    const enCause = l.anomalies.filter((a) => a.niveau === "incoherence");
    return {
      id: l.id,
      importCle: l.import_id,
      importLibelle: l.imports ? `${dateHeure(l.imports.debute_le)} · ${l.imports.nom_fichier}` : "—",
      importDate: l.imports ? dateHeure(l.imports.debute_le) : "—",
      ligne: l.ligne,
      idCollaborateur: l.id_collaborateur,
      nom: l.nom,
      prenom: l.prenom,
      poste: l.valeurs.intitule_poste ?? "",
      email: l.valeurs.email ?? "",
      existant: l.existant,
      nbAnomalies: enCause.length,
      colonnes: enCause.map((a) => a.colonne ?? ""),
      colonnesLibelle: enCause.map((a) => (a.colonne ? `${LIBELLES_COLONNES[a.colonne as NomColonne] ?? a.colonne} (${a.colonne})` : "—")).join(" ; "),
      raisons: enCause.map((a) => a.raison).join(" "),
      valeurs: enCause.map((a) => valeurAffichee(a.colonne, a.valeur) ?? "").join(" ; "),
      proposition: l.proposition_taux !== null ? INCOHERENCES.proposition(l.valeurs.taux_temps_travail, nombreFrancais(Number(l.proposition_taux))) : null,
      propre: l.id_collaborateur === moiId,
    };
  });
  const propres = affichees.filter((a) => a.propre).length;
  return (
    <>
      <p className={s.intro}>{INCOHERENCES.intro}</p>
      {/* Message après une décision (§6.9) : texte affiché comme du texte, jamais interprété */}
      {flash && <Banniere statut={flash.ok ? "succes" : "erreur"}>{String(flash.message).slice(0, 600)}</Banniere>}
      <ListeIncoherencesClient lignes={affichees} resume={affichees.length > 0 ? INCOHERENCES.resume(affichees.length, propres) : null} />
    </>
  );
}
