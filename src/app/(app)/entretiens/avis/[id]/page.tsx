/**
 * Vue limitée de la personne sollicitée pour un avis (RG-ENT-99, matrice 11.15). Le serveur relit tout : demande à son nom, vue de gestion,
 * entretien non signé. Refus neutre sinon (même réponse pour « n'existe pas » et « interdit »).
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import ReponseAvis from "@/components/entretiens/ReponseAvis";
import { EnTetePage } from "@/components/ui/base";
import { vueAvis } from "@/lib/entretiens/avis";
import { contexteRec } from "@/lib/recrutement/contexte";

export const metadata: Metadata = { title: "Avis sur un entretien" };

export default async function PageAvis({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await contexteRec();
  if (c.etat !== "actif") return <AccesRefuse />;
  const r = await vueAvis(c.ctx, id).catch(() => null);
  if (!r || r.statut !== "ok") return <AccesRefuse />;
  return (
    <>
      <EnTetePage retour={{ href: "/", libelle: "Retour à l'accueil" }} titre={`Avis sur l'entretien de ${r.vue.evalue}`} sousTitre={`${r.vue.campagne} · demandé par ${r.vue.demandeur}`} />
      <ReponseAvis vue={r.vue} />
    </>
  );
}
