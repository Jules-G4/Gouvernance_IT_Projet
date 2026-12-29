/**
 * « Entretiens » : UNE entrée de menu, des onglets selon le rôle et la vue active (relus sur le serveur).
 * RH : Campagnes · À réaliser · Talents. Manager : Mon équipe (filtre « À faire ») · Talents. Collaborateur : Mes entretiens (RG-ENT-28 : seulement en vue Collaborateur).
 * Chaque onglet recontrôle le droit côté serveur avant toute lecture ; une adresse modifiée à la main donne la page « refusée » habituelle.
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { Banniere, EnTetePage, EtatVide, LienBouton } from "@/components/ui/base";
import CampagnesClient from "@/components/entretiens/CampagnesClient";
import FormulaireEditeur from "@/components/entretiens/FormulaireEditeur";
import FormulairesClient from "@/components/entretiens/FormulairesClient";
import ExportEquipe from "@/components/entretiens/ExportEquipe";
import ExportObjectifs from "@/components/entretiens/ExportObjectifs";
import ListeEntretiens from "@/components/entretiens/ListeEntretiens";
import ObjectifsBloc from "@/components/entretiens/ObjectifsBloc";
import ObjectifsEquipe from "@/components/entretiens/ObjectifsEquipe";
import ParcoursDus from "@/components/entretiens/ParcoursDus";
import OngletIndisponible from "@/components/entretiens/OngletIndisponible";
import OngletsEntretiens, { type OngletId } from "@/components/entretiens/OngletsEntretiens";
import TalentsClient from "@/components/entretiens/TalentsClient";
import EquiteEvaluations from "@/components/entretiens/EquiteEvaluations";
import { vueEquite } from "@/lib/entretiens/equite-service";
import { listeCampagnes } from "@/lib/entretiens/campagnes";
import { modelesCampagne } from "@/lib/entretiens/modeles-campagne";
import { ongletsDisponibles } from "@/lib/entretiens/onglets";
import { vueDeGestion, tracerRefus } from "@/lib/entretiens/contexte";
import { compteursEntretiens, listeEntretiens } from "@/lib/entretiens/entretien";
import { blocEntretiensFiche, syntheseObjectifs } from "@/lib/entretiens/objectifs";
import { LIBELLE_OBJECTIF, dateFr } from "@/lib/entretiens/regles";
import { relancesRecues } from "@/lib/entretiens/relances";
import { listeModeles, ouvrirModele } from "@/lib/entretiens/formulaires";
import { listeParcoursDus } from "@/lib/entretiens/parcours-dus";
import { grille9box } from "@/lib/entretiens/talents";
import { vueDeparts } from "@/lib/entretiens/departs-service";
import { vueSuccession } from "@/lib/entretiens/succession-service";
import { vuePilotage } from "@/lib/entretiens/pilotage-service";
import { entretiensADebloquer } from "@/lib/entretiens/piloter";
import PilotageEntretiens from "@/components/entretiens/PilotageEntretiens";
import SuccessionClient from "@/components/entretiens/SuccessionClient";
import { ouvrirRec, pageErreurRec } from "../recrutement/garde";
import s from "@/components/entretiens/entretiens.module.css";

export const metadata: Metadata = { title: "Entretiens et performance" };

export default async function PageEntretiens({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  const ctx = g.ctx;
  const params = await searchParams;
  const dispo = ongletsDisponibles(ctx);
  let brut = Array.isArray(params.onglet) ? params.onglet[0] : params.onglet;
  const filtreBrut = Array.isArray(params.filtre) ? params.filtre[0] : params.filtre;
  // D-439 : en vue manager, l'ancien lien « À réaliser » ouvre « Mon équipe » filtré sur « À faire »
  const managerSansARealiser = !dispo.includes("a_realiser" as OngletId) && dispo.includes("equipe");
  const aFaire = (managerSansARealiser && brut === "a_realiser") || (brut === "equipe" && filtreBrut === "a_faire");
  if (managerSansARealiser && brut === "a_realiser") brut = "equipe";
  if (brut && !(dispo as string[]).includes(brut)) {
    // RG-ENT-28 : « Mes entretiens » n'existe pas en vue de gestion ; message clair, refus tracé, aucune donnée lue
    const propre = brut === "mes" && vueDeGestion(ctx);
    await tracerRefus(ctx, propre ? "onglet_propre_vue_gestion" : "onglet_inconnu", null);
    return <><OngletsEntretiens actif={dispo[0]} disponibles={dispo} /><EnTetePage titre="Entretiens et performance" /><OngletIndisponible propre={propre} /></>;
  }
  const onglet = (brut as OngletId | undefined) ?? dispo[0];
  try {
    // D-458 : nombre d'entretiens à conduire par la RH (onglet masqué à zéro)
    const aConduire = dispo.includes("a_realiser" as OngletId) ? (await compteursEntretiens(ctx)).aTraiter : undefined;
    let contenu;
    if (onglet === "campagnes") {
      const r = await listeCampagnes(ctx);
      if (r.statut !== "ok") return <AccesRefuse />;
      const du = await listeParcoursDus(ctx);
      contenu = <CampagnesClient campagnes={r.campagnes} modeles={modelesCampagne(ctx.dateRef)} alerte={du.statut === "ok" ? <ParcoursDus lignes={du.lignes} moiId={ctx.moi.id} /> : undefined} />;
    } else if (onglet === "formulaires") {
      const mid = Array.isArray(params.modele) ? params.modele[0] : params.modele;
      if (mid === "nouveau") contenu = <FormulaireEditeur modele={null} />;
      else if (mid) {
        const r = await ouvrirModele(ctx, mid);
        if (r.statut !== "ok") return <AccesRefuse />;
        contenu = <FormulaireEditeur key={r.modele.id} modele={r.modele} />;
      } else {
        const r = await listeModeles(ctx);
        if (r.statut !== "ok") return <AccesRefuse />;
        contenu = <FormulairesClient modeles={r.modeles} />;
      }
    } else if (onglet === "talents") {
      const service = Array.isArray(params.service) ? params.service[0] : params.service;
      const un = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
      const r = await grille9box(ctx, service, undefined, { manager: un(params.manager), campagne: un(params.campagne) });
      if (r.statut !== "ok") return <AccesRefuse />;
      const filtresT = { manager: un(params.manager), campagne: un(params.campagne) };
      const dp = un(params.sous) === "departs" ? await vueDeparts(ctx, service, filtresT) : null;
      contenu = <TalentsClient grille={r.grille} sous={un(params.sous)} departs={dp && dp.statut === "ok" ? dp.vue : undefined} />;
    } else if (onglet === "pilotage") {
      const r = await vuePilotage(ctx);
      if (r.statut !== "ok") return <AccesRefuse />;
      const objectifsRh = await syntheseObjectifs(ctx, "tous").catch(() => null);
      const eq = await vueEquite(ctx);
      contenu = <><PilotageEntretiens vue={r.vue} aDebloquer={await entretiensADebloquer(ctx).catch(() => [])} nbObjectifs={objectifsRh?.total ?? 0} />{eq.statut === "ok" && <EquiteEvaluations equite={eq.equite} />}</>;
    } else if (onglet === "succession") {
      const r = await vueSuccession(ctx);
      if (r.statut !== "ok") return <AccesRefuse />;
      contenu = <SuccessionClient vue={r.vue} />;
    } else if (onglet === "a_realiser") {
      const r = await listeEntretiens(ctx, "a_realiser");
      if (r.statut !== "ok") return <AccesRefuse />;
      const n = await compteursEntretiens(ctx);
      const relances = await relancesRecues(ctx);
      contenu = (
        <div className={s.pile}>
          <h2>Mes évaluations à conduire</h2>
          {relances.map((x) => (
            <Banniere key={x.campagne} statut="attention" titre={`Le service RH te relance : ${x.nombre} entretien${x.nombre > 1 ? "s" : ""} en retard`}>
              <p>Campagne « {x.campagne} » : la date de clôture est dépassée. Relance du {dateFr(x.jour)}.</p>
            </Banniere>
          ))}
          {n.aTraiter > 0 && <Banniere statut={n.enRetard > 0 ? "attention" : "info"} titre={`Entretiens à traiter : ${n.aTraiter}`}>{n.enRetard > 0 && <p>{n.enRetard} en retard (date de clôture dépassée).</p>}</Banniere>}
          {/* J08 : « À réaliser » = ce qui demande une action ; les entretiens signés sont séparés, repliés */}
          <ListeEntretiens lignes={r.lignes.filter((l) => l.statut !== "signe")} vide="Aucune évaluation à conduire pour l'instant." />
          {r.lignes.some((l) => l.statut === "signe") && (
            <details>
              <summary>Déjà signés ({r.lignes.filter((l) => l.statut === "signe").length})</summary>
              <ListeEntretiens lignes={r.lignes.filter((l) => l.statut === "signe")} vide="" />
            </details>
          )}
        </div>
      );
    } else if (onglet === "equipe") {
      const r = await listeEntretiens(ctx, aFaire ? "a_realiser" : "equipe");
      if (r.statut !== "ok") return <AccesRefuse />;
      const syn = await syntheseObjectifs(ctx);
      const n = await compteursEntretiens(ctx);
      const relances = aFaire ? await relancesRecues(ctx) : [];
      contenu = (
        <div className={s.pile}>
          <h2>Entretiens de mon équipe</h2>
          <nav aria-label="Filtre des entretiens" className={s.filtreEquipe}>
            <a href="/entretiens?onglet=equipe" aria-current={aFaire ? undefined : "page"}>Toute mon équipe</a>
            <a href="/entretiens?onglet=equipe&filtre=a_faire" aria-current={aFaire ? "page" : undefined}>À faire{n.aTraiter > 0 ? ` (${n.aTraiter})` : ""}</a>
          </nav>
          {relances.map((x) => (
            <Banniere key={x.campagne} statut="attention" titre={`Le service RH te relance : ${x.nombre} entretien${x.nombre > 1 ? "s" : ""} en retard`}>
              <p>Campagne « {x.campagne} » : la date de clôture est dépassée. Relance du {dateFr(x.jour)}.</p>
            </Banniere>
          ))}
          {aFaire
            ? (
              <>
                {/* « À faire » = ce qui demande une action (même règle que le compteur) ; les signés sont repliés */}
                <ListeEntretiens lignes={r.lignes.filter((l) => l.statut !== "signe")} vide="Aucun entretien à faire pour l'instant." />
                {r.lignes.some((l) => l.statut === "signe") && (
                  <details>
                    <summary>Déjà signés ({r.lignes.filter((l) => l.statut === "signe").length})</summary>
                    <ListeEntretiens lignes={r.lignes.filter((l) => l.statut === "signe")} vide="" />
                  </details>
                )}
              </>
            )
            : <ListeEntretiens lignes={r.lignes} vide="Aucun entretien dans ton équipe pour l'instant." montrerEvaluateur />}
          {n.aTraiter > 0 && <LienBouton href="/entretiens/preparation" variante="secondaire" compact download>Préparer mes entretiens (PDF)</LienBouton>}
          <ExportEquipe lignes={r.lignes} />
          <ExportObjectifs nb={syn?.total ?? 0} />
          <ObjectifsEquipe syn={syn} />
        </div>
      );
    } else {
      const r = await listeEntretiens(ctx, "mes");
      if (r.statut !== "ok") return <AccesRefuse />;
      const bloc = await blocEntretiensFiche(ctx, ctx.moi.id);
      contenu = (
        <div className={s.pile}>
          <h2>Mes entretiens</h2>
          <ListeEntretiens lignes={r.lignes} vide="Aucun entretien ne te concerne pour l'instant." montrerEvaluateur montrerEvalue={false} />
          {bloc && <ObjectifsBloc bloc={bloc} titre="Mes objectifs" />}
        </div>
      );
    }
    // D-698 : comme Recrutement, les onglets d'abord, puis UN bandeau titre (celui de Campagnes porte le bouton « Nouvelle campagne » dans CampagnesClient)
    return <><OngletsEntretiens actif={onglet} disponibles={dispo} aConduire={aConduire} />{onglet !== "campagnes" && <EnTetePage titre="Entretiens et performance" />}{contenu}</>;
  } catch {
    return pageErreurRec();
  }
}
