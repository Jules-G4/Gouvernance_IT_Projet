/**
 * R-15 / R-16 : fiche collaborateur (« Profil », sans onglets, D-057). Le périmètre est recontrôlé à CHAQUE
 * ouverture, quelle que soit l'origine du clic (recherche, liste, adresse tapée à la main). Fiche hors périmètre,
 * inexistante ou inactive (pour un manager) : EXACTEMENT la même page « Oups, cette page n'est pas pour toi. ».
 */
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { JulesState } from "@/components/jules/Jules";
import { contexteServeur } from "@/lib/collaborateurs/adaptateurs";
import { lireFiche } from "@/lib/collaborateurs/services";
import { ALT_JULES, ERREUR, FICHE } from "@/lib/libelles";
import FicheClient from "./FicheClient";

export const metadata: Metadata = { title: FICHE.titreOnglet }; // jamais le nom de la personne dans le titre (RJ-10)

export default async function PageFiche({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await contexteServeur();
  if (c.etat === "anonyme") redirect("/connexion");
  if (c.etat === "inactif") redirect("/deconnexion?motif=inactif");
  if (c.etat === "erreur") return <JulesState etat="erreur" titre={ERREUR.titre} texte={FICHE.erreur} alt={ALT_JULES.oups} niveauTitre={1} />;
  let r;
  try {
    r = await lireFiche(c.ctx, id);
  } catch {
    return <JulesState etat="erreur" titre={ERREUR.titre} texte={FICHE.erreur} alt={ALT_JULES.oups} niveauTitre={1} />;
  }
  if (r.statut === "vue_changee") redirect("/");
  if (r.statut !== "ok") return <AccesRefuse />;
  return <FicheClient fiche={r.fiche} soi={r.fiche.id === c.ctx.moi.id} />;
}
