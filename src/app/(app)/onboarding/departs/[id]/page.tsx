/** D-333 : dossier de départ d'une personne, RH_ADMIN en vue RH seulement. Dossier inconnu ou droit absent : la même page « accès refusé ». */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import DepartDossier from "@/components/recrutement/DepartDossier";
import { EnTetePage, LienBouton } from "@/components/ui/base";
import s from "@/components/recrutement/recrutement.module.css";
import { dossierDepart } from "@/lib/recrutement/cycle";
import { dateFr } from "@/lib/recrutement/regles";
import { ouvrirRec, pageErreurRec } from "@/app/(app)/recrutement/garde";

export const metadata: Metadata = { title: "Départ" };

export default async function PageDepart({ params }: { params: Promise<{ id: string }> }) {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  const { id } = await params;
  try {
    const r = await dossierDepart(g.ctx, id);
    if (r.statut !== "ok") return <AccesRefuse />;
    const faites = r.depart.taches.filter((x) => x.faite).length;
    const enRetard = r.depart.statut === "en_cours" ? r.depart.taches.filter((x) => x.enRetard).length : 0;
    return (
      <div className={s.pile}>
        <EnTetePage retour={{ href: "/onboarding/departs", libelle: "Retour aux départs" }} ariane={[{ href: "/", libelle: "Accueil" }, { href: "/onboarding", libelle: "Onboarding/Offboarding" }, { href: "/onboarding/departs", libelle: "Départs" }, { libelle: r.depart.nom }]} titre={<>Offboarding : {r.depart.nom}</>} actions={r.depart.statut === "en_cours" ? <LienBouton href={`/recrutement/offres/nouvelle?poste_libere=${r.depart.id}`} variante="secondaire">Ouvrir une offre pour le poste qui se libère</LienBouton> : undefined} />
        <p className={s.meta}><strong>{r.depart.poste ?? "Poste non renseigné"}</strong> · départ le {dateFr(r.depart.dateDepart)} · {faites} étape{faites > 1 ? "s" : ""} sur {r.depart.taches.length}{enRetard > 0 ? ` · ${enRetard} en retard` : ""}</p>
        <DepartDossier depart={r.depart} />
      </div>
    );
  } catch { return pageErreurRec(); }
}
