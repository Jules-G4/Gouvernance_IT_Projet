"use client";
/** Liste d'entretiens (à réaliser, équipe, les miens) : un clic ouvre l'entretien dans un panneau latéral (pas de nouvelle page). */
import RappelerSignature from "./RappelerSignature";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { Badge, Bouton, Carte, Champ, EtatVide, Tableau, type ColonneTableau } from "@/components/ui/base";
import { Puces } from "@/components/ui/interactifs";
import type { LigneListe } from "@/lib/entretiens/entretien";
import { dateFr } from "@/lib/entretiens/regles";
import { filtrerEntretiens, phraseResultats } from "@/lib/entretiens/filtre";
import s from "./entretiens.module.css";
import PanneauEntretien from "./PanneauEntretien";
import PlateauEntretien from "./PlateauEntretien";
import { plateauEntretien } from "@/lib/entretiens/plateau";
import PagePlanification from "./PagePlanification";
import PastilleStatut from "./PastilleStatut";
import MenuActionsPortail from "./MenuActionsPortail";
import { LIBELLE_PLANIFICATION } from "@/lib/entretiens/creneaux";
import { carteAction, carteCreneauEvalue, carteCreneauRefuse } from "@/lib/entretiens/carte-action";

export default function ListeEntretiens({ lignes, vide, montrerEvaluateur = false, montrerEvalue = true }: { lignes: LigneListe[]; vide: string; montrerEvaluateur?: boolean; montrerEvalue?: boolean }) {
  // Lien d'une notification (?ouvrir=<id>) : ouvre directement l'entretien ; le droit est relu côté serveur à l'ouverture.
  const router = useRouter();
  const [ouvert, setOuvert] = useState<string | null>(null);
  useEffect(() => {
    const demande = new URLSearchParams(window.location.search).get("ouvrir");
    if (demande && lignes.some((l) => l.id === demande)) setOuvert(demande);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [programme, setProgramme] = useState<{ id: string; nom: string } | null>(null);
  const [recherche, setRecherche] = useState("");
  // « Mes entretiens » (personne évaluée) : En cours / Terminés ; les entretiens signés ne se mélangent plus à ceux à remplir.
  const separer = !montrerEvalue;
  const termine = (l: LigneListe) => l.statut === "signe" || l.statut === "annule" || l.statut === "non_realise_depart";
  const nbTermines = lignes.filter(termine).length;
  const [partie, setPartie] = useState<"en_cours" | "termines">(() => (lignes.some((l) => !termine(l)) ? "en_cours" : "termines"));
  const id = useId();
  if (!lignes.length) return <EtatVide titre={vide} />;
  const colonnes: ColonneTableau[] = [
    ...(montrerEvalue ? [{ cle: "evalue", titre: "Personne évaluée" }] : []),
    ...(montrerEvaluateur ? [{ cle: "evaluateur", titre: "Évaluateur" }] : []),
    { cle: "campagne", titre: "Campagne" }, { cle: "statut", titre: "Statut" }, ...(lignes.some((l) => l.planification) ? [{ cle: "planification", titre: "Planification" }] : []), { cle: "etape", titre: "Prochaine étape" }, ...(lignes.some((l) => l.pistes?.length) ? [{ cle: "pistes", titre: montrerEvalue ? "Pistes retenues" : "Mes pistes retenues" }] : []), ...(lignes.some((l) => l.dateEntretien) ? [{ cle: "date", titre: "Date de l'entretien" }] : []), { cle: "ouvrir", titre: "Actions" },
  ];
  const avecRecherche = montrerEvalue && lignes.length >= 2;
  const base = separer ? lignes.filter((l) => (partie === "termines") === termine(l)) : lignes;
  const visibles = avecRecherche ? filtrerEntretiens(base, recherche) : base;
  const filtre = avecRecherche && recherche.trim() !== "";
  const carte = !montrerEvalue ? carteAction(lignes) : null;
  const carteCreneau = montrerEvalue ? carteCreneauRefuse(lignes.filter((l) => l.evaluateurEstMoi)) : carteCreneauEvalue(lignes);
  // D-672 : plateau de l'entretien en cours de la personne évaluée (étapes existantes seulement ; jamais en vue gestion, RG-ENT-28)
  const enCours = !montrerEvalue ? lignes.find((l) => !termine(l)) : undefined;
  return (
    <>
      {enCours && (
        <PlateauEntretien
          titre="Mon parcours" sousTitre={enCours.campagne}
          cases={plateauEntretien({ role: "evalue", annuel: enCours.annuel === true, statut: enCours.statut, dateEntretien: enCours.dateEntretien ?? null, preparationFaite: enCours.preparationFaite === true, vu: enCours.vu === true, repris: enCours.signal === "reprise", autre: enCours.evaluateur, aujourdhui: new Date().toISOString().slice(0, 10) })}
        />
      )}
      {carte && (
        <Carte accent as="article" aria-label="À faire maintenant">
          <h3>{carte.titre}</h3>
          <p>{carte.phrase}</p>
          {carte.dateLimite && <p className="legende">À faire avant le {dateFr(carte.dateLimite)}{carte.enRetard ? " · en retard" : ""}</p>}
          <Bouton compact onClick={() => setOuvert(carte.id)}>{carte.bouton}</Bouton>
        </Carte>
      )}
      {carteCreneau && (
        <Carte accent as="article" aria-label={carteCreneau.titre}>
          <h3>{carteCreneau.titre}</h3>
          <p>{carteCreneau.phrase}</p>
          <Bouton compact onClick={() => setOuvert(carteCreneau.id)}>{carteCreneau.bouton}</Bouton>
        </Carte>
      )}
      {avecRecherche && (
        <>
          <Champ
            id={`${id}-recherche`} type="search" libelle="Chercher une personne" value={recherche} onChange={(e) => setRecherche(e.target.value)}
            placeholder="Début d'un nom, d'un matricule, d'un service…" autoComplete="off" maxLength={50}
          />
          <p className="legende" role="status" aria-live="polite">{phraseResultats(visibles.length, lignes.length, recherche)}</p>
        </>
      )}
      {separer && (
        <Puces
          etiquette="Filtrer mes entretiens" valeur={partie} onChange={setPartie}
          options={[
            { valeur: "en_cours", libelle: `En cours (${lignes.length - nbTermines})` },
            { valeur: "termines", libelle: `Terminés (${nbTermines})` },
          ]}
        />
      )}
      {separer && visibles.length === 0 && !filtre ? (
        <EtatVide titre={partie === "en_cours" ? "Aucun entretien en cours." : "Aucun entretien terminé pour l'instant."} />
      ) : filtre && visibles.length === 0 ? (
        <EtatVide titre="Aucun résultat." action={<Bouton variante="secondaire" compact onClick={() => setRecherche("")}>Effacer la recherche</Bouton>}>Essaie le début d&apos;un nom, d&apos;un prénom, d&apos;un matricule ou d&apos;un service.</EtatVide>
      ) : <div className={s.defilant}><Tableau
        legende="Entretiens"
        colonnes={colonnes}
        lignes={visibles.map((l) => ({
          cle: l.id,
          cellules: {
            evalue: l.service ? <>{l.evalue} <span className={s.meta}>({l.service})</span></> : l.evalue,
            evaluateur: l.evaluateur,
            campagne: <>{l.campagne} <span className={s.meta}>({l.type})</span></>,
            statut: (
              <>
                {/* D-698 : une seule pastille par ligne, la plus urgente (le retard prime sur le statut) */}
                {l.enRetard ? <Badge statut="erreur" icone="attention">En retard</Badge> : <PastilleStatut statut={l.statut} libelle={l.statutLibelle} />}
                {l.notification && <p className="legende">{l.notification}</p>}
              </>
            ),
            planification: l.planification ? (
              <>
                <Badge statut={l.planification === "planifie" ? "succes" : l.planification === "refuse" ? "attention" : l.planification === "a_proposer" ? "neutre" : "info"}>{LIBELLE_PLANIFICATION[l.planification]}</Badge>
                {l.dateEntretien && <p className="legende">{dateFr(l.dateEntretien.slice(0, 10))} à {l.dateEntretien.slice(11).replace(":", " h ")}</p>}
              </>
            ) : "—",
            etape: l.prochaineEtape ? (
              <>
                {l.prochaineEtape}
                {l.joursSansAction !== null && <p className="legende">{`Sans action depuis ${l.joursSansAction} jours`}</p>}
              </>
            ) : "—",
            pistes: l.pistes?.length ? l.pistes.join(", ") : "—",
            date: l.dateEntretien ? `${dateFr(l.dateEntretien.slice(0, 10))} à ${l.dateEntretien.slice(11).replace(":", " h ")}` : "—",
            ouvrir: (() => {
              const peutProgrammer = l.evaluateurEstMoi && (l.statut === "brouillon" || l.statut === "en_cours");
              const peutRappeler = l.evaluateurEstMoi && l.attenteVu;
              const ouvrir = () => setOuvert(l.id);
              // D-698 : une action principale + un menu « ⋯ » ; sans action principale, « Ouvrir » est le seul bouton (neutre)
              return (
                <span className={s.actionsLigne}>
                  {peutProgrammer && <Bouton compact onClick={() => setProgramme({ id: l.id, nom: l.evalue })} aria-label={`Programmer l'entretien de ${l.evalue}`}>Programmer</Bouton>}
                  {peutRappeler && <RappelerSignature id={l.id} nom={l.evalue} dejaRappele={l.rappeleAujourdhui === true} />}
                  {peutProgrammer || peutRappeler
                    ? <MenuActionsPortail libelle={`Autres actions pour l'entretien de ${l.evalue}`} entrees={[{ libelle: "Ouvrir l'entretien", onSelect: ouvrir }]} />
                    : <Bouton variante="secondaire" compact onClick={ouvrir} aria-label={`Ouvrir l'entretien de ${l.evalue}`}>Ouvrir</Bouton>}
                </span>
              );
            })(),
          },
        }))}
      /></div>}
      {programme && <PagePlanification entretienId={programme.id} evalueNom={programme.nom} onFermer={() => setProgramme(null)} apres={() => router.refresh()} />}
      {ouvert && <PanneauEntretien id={ouvert} nomPrevu={lignes.find((l) => l.id === ouvert)?.evalue} onFermer={() => setOuvert(null)} />}
    </>
  );
}
