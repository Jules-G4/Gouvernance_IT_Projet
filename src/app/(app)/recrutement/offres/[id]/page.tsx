/**
 * Offre : Kanban pour le RH_ADMIN et le manager rattaché (étape suivante) ; fiche en lecture seule, sans candidats, pour qui agit en vue collaborateur et peut postuler (RG-REC-07, D-266) ; refus pour un manager non rattaché en vue manager.
 */
import { questionsDeOffre } from "@/lib/recrutement/questions-offre-serveur";
import { Icone } from "@/components/ui/Icone";
import type { Metadata } from "next";
import Link from "next/link";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { Badge, Carte, LienRetour } from "@/components/ui/base";
import s from "@/components/recrutement/recrutement.module.css";
import EtatLinkedinOffre from "@/components/recrutement/EtatLinkedinOffre";
import KanbanClient from "@/components/recrutement/KanbanClient";
import { mailsProposables } from "@/lib/recrutement/mails-masse";
import { modeEnvoi } from "@/lib/recrutement/courriel";
import { lireCanauxOffre } from "@/lib/recrutement/canaux-offre";
import { lireCoutOffre } from "@/lib/recrutement/cout-offre";
import { kanbanDe } from "@/lib/recrutement/candidats";
import PostulerClient from "@/components/recrutement/PostulerClient";
import { etatPourOffre } from "@/lib/recrutement/interne";
import { demandeDeOffre } from "@/lib/recrutement/demandes";
import { ficheOffre } from "@/lib/recrutement/offres";
import { propositionsVivier } from "@/lib/recrutement/vivier-propositions";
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
      if (k.statut === "ok") {
        // D-221 : propositions du vivier (offre publiée que la personne RH gère) ; une panne de cette aide ne bloque jamais le tableau
        // D-390 : les trois lectures annexes partent ensemble (elles étaient enchaînées)
        const [p, demandeId, cout, questions, canaux, mails] = await Promise.all([
          k.kanban.ouverte && k.kanban.estRh ? propositionsVivier(g.ctx, id).catch(() => null) : Promise.resolve(null),
          demandeDeOffre(g.ctx, id).catch(() => null), // D-251
          k.kanban.estRh ? lireCoutOffre(id).catch(() => null) : Promise.resolve(null), // D-303 (RG-REC-130)
          questionsDeOffre(id).catch(() => []), // D-403 : filtre sur les réponses
          k.kanban.estRh ? lireCanauxOffre(id).catch(() => []) : Promise.resolve([] as string[]), // D-490 (RG-REC-160)
          // D-564 : les mails partent de l'offre (mêmes modèles et mêmes contrôles que l'envoi en masse) ; une panne ne bloque pas le tableau
          k.kanban.estRh && k.kanban.ouverte ? mailsProposables(g.ctx).then((m) => (m.statut === "ok" ? m.lignes.filter((l) => l.offreId === id) : [])).catch(() => []) : Promise.resolve([]),
        ]);
        return (
          <>
            {k.kanban.estRh && <EtatLinkedinOffre offreId={id} />}
            <KanbanClient cout={cout} canaux={canaux} mails={mails} modeMails={modeEnvoi()} questions={questions} demandeId={demandeId} kanban={k.kanban} moi={g.ctx.moi.id} vue={g.ctx.vue} adresse={adresse} propositions={p && p.statut === "ok" ? p.propositions : []} />
          </>
        );
      }
    }
    if (r.statut !== "ok") return <AccesRefuse />;
    const o = r.offre;
    const demandeId = await demandeDeOffre(g.ctx, id).catch(() => null); // D-251
    const etatPostuler = g.ctx.vue === "collaborateur" ? await etatPourOffre(g.ctx, id).catch(() => null) : null;
    // D-165 (retour d'Elsa PAYAN : « tout est collé, ce n'est pas UX ») : en-tête avec le bouton « Postuler » bien visible, une carte par rubrique, compétences en petites cases
    const infos = [o.codeService, o.typeContrat, o.niveau].filter(Boolean) as string[];
    return (
      <div className={s.offreSections}>
        <LienRetour href="/recrutement">Retour aux offres</LienRetour>
        <Carte className={s.offreHero}>
          <div className={s.offreHeroTexte}>
            <div className={s.entete}><h1>{o.intitule}</h1><Badge statut={o.statut === "publiee" ? "succes" : "neutre"}>{LIBELLE_STATUT[o.statut]}</Badge></div>
            {infos.length > 0 && <ul className={s.tagsOffre} aria-label="Informations de l'offre">{infos.map((x) => <li key={x}>{x}</li>)}</ul>}
            <p className={s.meta}>{o.datePublication ? `Publiée le ${dateFr(o.datePublication)}` : ""}{o.dateCloture ? ` · Clôture le ${dateFr(o.dateCloture)}` : ""}</p>
            {o.clotureDepassee && <div><Badge statut="attention">Clôture dépassée</Badge></div>}
            {o.managerNom && <p className={s.meta}>Manager de l&apos;offre : {o.managerNom}</p>}
          </div>
          {demandeId && <div className={s.offreHeroAction}><Link href={`/recrutement/demandes#demande-${demandeId}`}>Voir la demande</Link></div>}
          {etatPostuler && <div className={s.offreHeroAction}><PostulerClient offreId={o.id} intitule={o.intitule} etat={etatPostuler} /></div>}
        </Carte>
        {o.description && <Carte className={s.offreSection}><h2>Description du poste</h2><p className={s.texteOffreInterne}>{o.description}</p></Carte>}
        {o.profil && <Carte className={s.offreSection}><h2>Profil recherché</h2><p className={s.texteOffreInterne}>{o.profil}</p></Carte>}
        {o.competences.length > 0 && (
          <Carte className={s.offreSection}>
            <h2>Compétences souhaitées</h2>
            <ul className={s.tagsOffre}>{o.competences.map((c) => <li key={c}>{c}</li>)}</ul>
          </Carte>
        )}
      </div>
    );
  } catch {
    return pageErreurRec();
  }
}
