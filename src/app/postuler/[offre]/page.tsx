/**
 * Page publique d'une offre publiée (RG-REC-57). Sans compte. Le détail de l'offre est lu côté serveur ; une offre non publiée ou close n'affiche pas de formulaire.
 */
import { notFound } from "next/navigation";
import { admin } from "@/lib/recrutement/contexte";
import { dateDuJourParis } from "@/lib/import/outils";
import FormulaireCandidature from "./FormulaireCandidature";
import s from "./postuler.module.css";

export const dynamic = "force-dynamic";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function PagePostuler({ params }: { params: Promise<{ offre: string }> }) {
  const { offre } = await params;
  if (!UUID.test(offre)) notFound();
  const { data } = await admin()
    .from("offres_emploi")
    .select("intitule, description, profil_recherche, type_contrat, code_service, statut, date_cloture")
    .eq("id", offre)
    .maybeSingle();
  if (!data) notFound();
  const { data: questions } = await admin().from("questions_preselection").select("id, libelle").eq("offre_id", offre).order("ordre", { ascending: true });
  const ouverte = data.statut === "publiee" && (!data.date_cloture || data.date_cloture >= dateDuJourParis());
  return (
    <main className={s.page}>
      <header className={s.entete}>
        <p className={s.etiquette}>Offre d'emploi</p>
        <h1>{data.intitule}</h1>
        <p className={s.meta}>{[data.type_contrat, data.code_service].filter(Boolean).join(" · ")}</p>
      </header>
      {data.description && <section className={s.bloc}><h2>Le poste</h2><p>{data.description}</p></section>}
      {data.profil_recherche && <section className={s.bloc}><h2>Le profil recherché</h2><p>{data.profil_recherche}</p></section>}
      {ouverte ? (
        <section className={s.bloc} aria-labelledby="titre-candidature">
          <h2 id="titre-candidature">Candidater</h2>
          <FormulaireCandidature offreId={offre} questions={questions ?? []} />
        </section>
      ) : (
        <section className={s.bloc}><p>Cette offre n'accepte plus de candidatures.</p></section>
      )}
    </main>
  );
}
