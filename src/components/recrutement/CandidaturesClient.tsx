"use client";
/**
 * FIL-02 : tableau « Candidatures » (RG-FIL-08). Ni e-mail, ni téléphone, ni compétence dans le tableau ; aucune exportation ; aucun score ni rang.
 * Une ligne entière s'ouvre sur la fiche (panneau) avec ses contrôles habituels. Sous 1024 px : cartes empilées.
 */
import { useCallback, useRef, useState } from "react";
import { actionRechercheCandidatures } from "@/app/(app)/recrutement/actions";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { Badge, Tableau, type ColonneTableau } from "@/components/ui/base";
import type { DemandeFiltre } from "@/lib/recrutement/filtre-codes";
import { etatDepuisDemande } from "@/lib/recrutement/filtre-codes";
import { UNITE_CANDIDATURE, LIBELLES_FILTRES } from "@/lib/recrutement/filtre-libelles";
import type { LigneCandidature, ListeCandidatures } from "@/lib/recrutement/filtre-candidatures";
import { COLONNES, dateFr, SOURCES } from "@/lib/recrutement/regles";
import FiltresRecherche, { type OptionFiltre } from "./FiltresRecherche";
import PanneauCandidat from "./PanneauCandidat";
import s from "./vivier.module.css";

const ETAPES: OptionFiltre[] = COLONNES.map((c) => ({ valeur: c, libelle: c }));
const SOURCES_OPTIONS: OptionFiltre[] = SOURCES.map((c) => ({ valeur: c, libelle: c }));
const TRIS: OptionFiltre[] = [
  { valeur: "nom", libelle: "Nom (A à Z)" }, { valeur: "date_desc", libelle: "Date de candidature, la plus récente d'abord" }, { valeur: "date_asc", libelle: "Date de candidature, la plus ancienne d'abord" },
];
const COLONNES_TABLEAU: ColonneTableau[] = [
  { cle: "nom", titre: "Nom", sansTri: true }, { cle: "prenom", titre: "Prénom", sansTri: true }, { cle: "offre", titre: "Offre", sansTri: true },
  { cle: "etape", titre: "Étape", sansTri: true }, { cle: "date", titre: "Date de candidature", sansTri: true }, { cle: "source", titre: "Source", sansTri: true },
];

export default function CandidaturesClient({ initial, filtresInitiaux, moi, vue, estRh, messageInitial }: {
  initial: ListeCandidatures | null; filtresInitiaux: DemandeFiltre; moi: number; vue: string; estRh: boolean; messageInitial: string | null;
}) {
  const [liste, setListe] = useState<ListeCandidatures | null>(initial);
  const [offres, setOffres] = useState(initial?.offres ?? []);
  const [message, setMessage] = useState<string | null>(messageInitial);
  const [erreur, setErreur] = useState(false);
  const [chargement, setChargement] = useState(false);
  const [refus, setRefus] = useState(false);
  const [ouverte, setOuverte] = useState<LigneCandidature | null>(null);
  const rang = useRef(0);
  const derniere = useRef<DemandeFiltre>(filtresInitiaux);

  const charger = useCallback(async (d: DemandeFiltre) => {
    derniere.current = d;
    const mon = ++rang.current;
    setChargement(true);
    try {
      const r = await actionRechercheCandidatures(d);
      if (mon !== rang.current) return; // une réponse plus récente existe
      if (r.statut === "session") { window.location.assign("/connexion"); return; }
      if (r.statut === "refuse") { setRefus(true); return; }
      if (r.statut === "ok") { setListe(r.liste); setOffres(r.liste.offres); setMessage(null); setErreur(false); }
      else if (r.statut === "echec") { setMessage(r.message); setErreur(false); } // la liste précédente reste affichée
      else setErreur(true);
    } catch { if (mon === rang.current) setErreur(true); }
    finally { if (mon === rang.current) setChargement(false); }
  }, []);

  if (refus) return <AccesRefuse />;

  const lignes = (liste?.lignes ?? []).map((l) => ({
    cle: l.id,
    cellules: {
      nom: <button type="button" className={s.nomBouton} onClick={() => setOuverte(l)} aria-label={`Ouvrir la fiche de ${l.prenom} ${l.nom}`}>{l.nom}</button>,
      prenom: l.prenom, offre: l.offre, etape: <Badge statut="neutre" icone={null}>{l.etape}</Badge>, date: <span className={s.date}>{dateFr(l.dateCandidature)}</span>, source: l.source,
    },
  }));

  return (
    <div className={s.pile}>
      <div className={s.entete}><h1>Candidatures</h1></div>
      <FiltresRecherche
        cleSession="jules-fil-candidatures" utilisateur={moi} vue={vue} initial={etatDepuisDemande(filtresInitiaux)} serveurAJour={initial !== null}
        filtres={{ offre: offres.map((o) => ({ valeur: o.id, libelle: o.intitule })), etape: ETAPES, source: SOURCES_OPTIONS, date: true }}
        tris={TRIS} unite={UNITE_CANDIDATURE} n={liste ? liste.lignes.length : null} m={liste?.total ?? 0} chargement={chargement}
        message={message} erreurServeur={erreur} onChange={(d) => { charger(d); }} onReessayer={() => charger(derniere.current)}
        libelleVide={LIBELLES_FILTRES.videCandidatures}
      />
      {liste && liste.lignes.length > 0 && (
        <div className={s.tableau} aria-busy={chargement}>
          <Tableau legende="Candidatures du périmètre, par ordre alphabétique ou par date" colonnes={COLONNES_TABLEAU} lignes={lignes} />
        </div>
      )}
      {ouverte && <PanneauCandidat carte={{ id: ouverte.id, nom: ouverte.nom, prenom: ouverte.prenom, dateCandidature: ouverte.dateCandidature, source: ouverte.source, colonne: ouverte.etape }} estRh={estRh} ouverte={ouverte.ouverte} poste={ouverte.offre} onFermer={() => setOuverte(null)} />}
    </div>
  );
}
