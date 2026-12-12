/**
 * D-333 : départs (offboarding), RH_ADMIN en vue RH seulement (le motif d'un départ est une donnée sensible). Autres : accès refusé, tracé.
 * Même structure que la liste Onboarding (page.tsx) : bloc « À faire » repliable, recherche + statut + Filtrer, puis tableau (composants communs).
 */
import type { Metadata } from "next";
import Link from "next/link";
import { classeBouton } from "@/components/ui/bouton-classes";
import AccesRefuse from "@/components/pages/AccesRefuse";
import CycleVie from "@/components/recrutement/CycleVie";
import DepartsClient from "@/components/recrutement/DepartsClient";
import ListeATraiter from "@/components/ui/ListeATraiter";
import { Badge, EnTetePage, EtatVide, Tableau } from "@/components/ui/base";
import s from "@/components/recrutement/recrutement.module.css";
import { listeDeparts } from "@/lib/recrutement/cycle";
import { libelleMotifDepart } from "@/lib/recrutement/cycle-regles";
import { filtrerDeparts, lireFiltreDeparts } from "@/lib/recrutement/departs-liste";
import { dateFr } from "@/lib/recrutement/regles";
import { ouvrirRec, pageErreurRec } from "@/app/(app)/recrutement/garde";

export const metadata: Metadata = { title: "Onboarding/Offboarding" };
const LIB = { en_cours: "En cours", termine: "Terminé", annule: "Annulé" } as const;

export default async function PageDeparts({ searchParams }: { searchParams: Promise<{ q?: string; statut?: string }> }) {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  const filtre = lireFiltreDeparts(await searchParams);
  try {
    const r = await listeDeparts(g.ctx);
    if (r.statut !== "ok") return <AccesRefuse />;
    const enCours = r.departs.filter((d) => d.statut === "en_cours");
    const retard = enCours.filter((d) => d.enRetard > 0);
    const auto = enCours.filter((d) => d.auto && d.enRetard === 0);
    const nbATraiter = retard.length + auto.length;
    const lignes = filtrerDeparts(r.departs, filtre);
    return (
      <div className={s.pile}>
        <EnTetePage ariane={[{ href: "/", libelle: "Accueil" }, { href: "/onboarding", libelle: "Onboarding/Offboarding" }, { libelle: "Départs" }]} titre="Onboarding/Offboarding" sousTitre="Les arrivées, de l'acceptation de l'offre à la fin de la période d'essai, et les départs, de l'ouverture du dossier aux documents de sortie." />
        <CycleVie actif="departs" departsEnCours={enCours.length}>
          <ListeATraiter
            id="titre-a-traiter-departs" repliable ouvert total={nbATraiter} statutTotal={retard.length > 0 ? "erreur" : "attention"}
            lignes={[
              ...retard.map((d) => ({ cle: `r-${d.id}`, etiquette: { libelle: "En retard", statut: "erreur" as const }, titre: d.nom, detail: `Départ le ${dateFr(d.dateDepart)} · ${d.enRetard} étape${d.enRetard > 1 ? "s" : ""} en retard`, href: `/onboarding/departs/${d.id}`, action: "Ouvrir" })),
              ...auto.map((d) => ({ cle: `a-${d.id}`, etiquette: { libelle: "Ouvert automatiquement", statut: "information" as const }, titre: d.nom, detail: `Départ le ${dateFr(d.dateDepart)} · fin de CDD ou d'alternance : à vérifier`, href: `/onboarding/departs/${d.id}`, action: "Ouvrir" })),
            ]}
          />
          <DepartsClient personnes={r.personnes}>
            {r.departs.length > 0 && (
              <form method="get" className={s.filtreListe} role="search" aria-label="Filtrer les départs">
                <label className={s.rechercheLibelle} htmlFor="dep-q">Rechercher une personne ou un poste</label>
                <input id="dep-q" name="q" type="search" defaultValue={filtre.q} placeholder="Nom ou poste" className={`${s.rechercheChamp} ${s.filtreListeChamp}`} />
                <label className={s.rechercheLibelle} htmlFor="dep-statut">Statut</label>
                <select id="dep-statut" name="statut" defaultValue={filtre.statut} className={s.rechercheChamp}>
                  <option value="">Tous les statuts</option>
                  <option value="en_cours">En cours</option>
                  <option value="termine">Terminé</option>
                  <option value="annule">Annulé</option>
                </select>
                <button type="submit" className={classeBouton({ variante: "secondaire" })}>Filtrer</button>
                {(filtre.q || filtre.statut) && <Link href="/onboarding/departs">Effacer le filtre</Link>}
              </form>
            )}
          </DepartsClient>
          {r.departs.length === 0 ? (
            <EtatVide titre="Aucun départ pour l'instant.">Pour en ouvrir un, utilisez le bouton « Ouvrir un départ ».</EtatVide>
          ) : lignes.length === 0 ? (
            <EtatVide titre="Aucun résultat pour ce filtre.">Essayez un autre nom ou « Tous les statuts ».</EtatVide>
          ) : (
            <Tableau
              legende="Départs et avancement de leur checklist"
              colonnes={[{ cle: "nom", titre: "Personne" }, { cle: "poste", titre: "Poste" }, { cle: "depart", titre: "Départ" }, { cle: "avancement", titre: "Checklist" }, { cle: "prochaine", titre: "Prochaine tâche" }, { cle: "statut", titre: "Statut" }]}
              lignes={lignes.map((d) => ({
                cle: String(d.id),
                cellules: {
                  nom: <Link href={`/onboarding/departs/${d.id}`}>{d.nom}</Link>,
                  poste: d.poste ?? <span className="vide">Non renseigné</span>,
                  depart: <span>{dateFr(d.dateDepart)}<br /><span className={s.meta}>{libelleMotifDepart(d.motif)}</span></span>,
                  avancement: <span><progress value={d.faites} max={d.total} aria-label={`Checklist de départ de ${d.nom}`} /> {d.faites}/{d.total}{d.enRetard > 0 && <> <Badge statut="erreur">{d.enRetard} en retard</Badge></>}</span>,
                  prochaine: d.prochaine ? <span>{d.prochaine.libelle}<br /><span className={s.meta}>pour le {dateFr(d.prochaine.echeance)}</span></span> : <span className="vide">Aucune</span>,
                  statut: <span><Badge statut={d.statut === "termine" ? "succes" : d.statut === "annule" ? "neutre" : "attention"}>{LIB[d.statut]}</Badge>{d.auto && d.statut === "en_cours" && <> <Badge statut="neutre">Automatique</Badge></>}</span>,
                },
              }))}
            />
          )}
        </CycleVie>
      </div>
    );
  } catch { return pageErreurRec(); }
}
