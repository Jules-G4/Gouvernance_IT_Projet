/**
 * Offre : Kanban pour le RH_ADMIN et le manager rattaché (étape suivante) ; fiche en lecture seule, sans candidats, pour les autres (RG-REC-07).
 */
import { Icone } from "@/components/ui/Icone";
import type { Metadata } from "next";
import Link from "next/link";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { Badge, Carte } from "@/components/ui/base";
import s from "@/components/recrutement/recrutement.module.css";
import KanbanClient from "@/components/recrutement/KanbanClient";
import { kanbanDe } from "@/lib/recrutement/candidats";
import PostulerClient from "@/components/recrutement/PostulerClient";
import { etatPourOffre } from "@/lib/recrutement/interne";
import { ficheOffre } from "@/lib/recrutement/offres";
import { dateFr, LIBELLE_STATUT } from "@/lib/recrutement/regles";
import { ouvrirRec, pageErreurRec } from "../../garde";

export const metadata: Metadata = { title: "Offre d'emploi" };

export default async function PageOffre({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  const { id } = await params;
  const adresse = await searchParams;
  try {
    const r = await ficheOffre(g.ctx, id);
    // RH_ADMIN (vue RH) ou manager rattaché (vue manager) : Kanban ; le droit est relu en base depuis l'offre (rgpd §5.1)
    if (r.statut === "ok" && r.offre.kanban) {
      const k = await kanbanDe(g.ctx, id);
      if (k.statut === "ok") return <KanbanClient kanban={k.kanban} moi={g.ctx.moi.id} vue={g.ctx.vue} adresse={adresse} />;
    }
    if (r.statut !== "ok") return <AccesRefuse />;
    const o = r.offre;
    const etatPostuler = g.ctx.vue === "collaborateur" ? await etatPourOffre(g.ctx, id).catch(() => null) : null;
    return (
      <div className={s.pile}>
        <p><Link href="/recrutement" className="lien-autonome"><Icone nom="flecheRetour" taille={16} /> Retour aux offres</Link></p>
        <div className={s.entete}><h1>{o.intitule}</h1><Badge statut={o.statut === "publiee" ? "succes" : "neutre"}>{LIBELLE_STATUT[o.statut]}</Badge></div>
        <Carte>
          <p className={s.meta}>{[o.codeService, o.typeContrat, o.niveau].filter(Boolean).join(" · ")}</p>
          <p className={s.meta}>{o.datePublication ? `Publiée le ${dateFr(o.datePublication)}` : ""}{o.dateCloture ? ` · Clôture le ${dateFr(o.dateCloture)}` : ""}</p>
          {o.clotureDepassee && <Badge statut="attention">Clôture dépassée</Badge>}
          {etatPostuler && <PostulerClient offreId={o.id} intitule={o.intitule} etat={etatPostuler} />}
          <h2>Description du poste</h2><p>{o.description}</p>
          <h2>Profil recherché</h2><p>{o.profil}</p>
          <h2>Compétences souhaitées</h2>
          <ul className={s.pastilles}>{o.competences.map((c) => <li key={c}><Badge statut="neutre">{c}</Badge></li>)}</ul>
          {o.managerNom && <p className={s.meta}>Manager de l'offre : {o.managerNom}</p>}
        </Carte>
      </div>
    );
  } catch {
    return pageErreurRec();
  }
}
