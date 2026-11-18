/**
 * E-07 Incohérences à traiter — liste (RG-GTA-31). RH_ADMIN actif uniquement (INC-01).
 * Minimisation (matrice 3.7) : salaire et date de naissance jamais affichés dans la liste ;
 * seules les informations affichées sont envoyées au navigateur.
 */
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { COOKIE_MESSAGE } from "@/lib/session-constantes";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { Banniere } from "@/components/ui/base";
import OngletsIncoherences from "@/components/pages/OngletsIncoherences";
import { LIBELLES_COLONNES, type NomColonne } from "@/lib/import/constantes";
import { listeIncoherences } from "@/lib/donnees-import";
import { dateHeure, nombreFrancais } from "@/lib/format";
import { ACCES_REFUSE, INCOHERENCES } from "@/lib/libelles";
import { valeurAffichee } from "@/lib/masquage";
import { rhAdminActif } from "@/lib/session";
import ListeIncoherencesClient, { type IncoherenceAffichee } from "./ListeIncoherencesClient";
import s from "@/components/pages/pages.module.css";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await rhAdminActif()) ? INCOHERENCES.titreOnglet : ACCES_REFUSE.titreOnglet };
}

export default async function Incoherences() {
  const moi = await rhAdminActif();
  if (!moi) return <AccesRefuse />;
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
      propre: l.id_collaborateur === moi.id,
    };
  });
  const propres = affichees.filter((a) => a.propre).length;
  return (
    <>
      <div className={s.entete}>
        <p className={`${s.filAriane} ${s.masqueMobile}`}>{INCOHERENCES.filAriane}</p>
        <h1>{INCOHERENCES.titre}</h1>
        <p className={s.intro}>{INCOHERENCES.intro}</p>
      </div>
      {/* Message après une décision (§6.9) : texte affiché comme du texte, jamais interprété */}
      {flash && <Banniere statut={flash.ok ? "succes" : "erreur"}>{String(flash.message).slice(0, 600)}</Banniere>}
      <OngletsIncoherences actif="liste" n={affichees.length} />
      <ListeIncoherencesClient lignes={affichees} resume={affichees.length > 0 ? INCOHERENCES.resume(affichees.length, propres) : null} />
    </>
  );
}
