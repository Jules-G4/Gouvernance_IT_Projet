/** SC-01 : liste publique des offres ouvertes (RG-CAR-01). Sans connexion. Champs publics seulement (RG-CAR-03). */
import RechercheOffres from "@/components/carriere/RechercheOffres";
import { Banniere, Bouton } from "@/components/ui/base";
import { MSG_CAR } from "@/lib/carriere/messages";
import { titrePage } from "@/lib/carriere/titre";
import { lireOffres } from "@/lib/carriere/lecture-page";
import s from "@/components/carriere/carriere.module.css";

export function generateMetadata() { return { title: titrePage("Nos offres d'emploi") }; }

export default async function PageOffres({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const r = await lireOffres();
  if (!r.ok) {
    return (
      <>
        <h1>{MSG_CAR.TITRE_LISTE}</h1>
        <Banniere statut="erreur"><p>{MSG_CAR.ERREUR_CHARGEMENT}</p></Banniere>
        <div className={s.actionsForm}><a href="/carrieres"><Bouton>{MSG_CAR.RECHARGER}</Bouton></a></div>
      </>
    );
  }
  const p = await searchParams;
  const un = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");
  // Filtres lus dans l'adresse : jamais crus, comparés aux valeurs réellement présentes dans les offres ouvertes
  const services = new Set(r.offres.map((o) => o.service).filter(Boolean));
  const contrats = new Set(r.offres.map((o) => o.contrat).filter(Boolean));
  const service = services.has(un(p.service)) ? un(p.service) : "";
  const contrat = contrats.has(un(p.contrat)) ? un(p.contrat) : "";
  return <RechercheOffres offres={r.offres} serviceInitial={service} contratInitial={contrat} />;
}
