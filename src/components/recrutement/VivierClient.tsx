"use client";
/**
 * VIV-01 : liste du vivier (RG-VIV-07, 10, 11, 13). Ordre alphabétique par défaut ; D-140 (RG-FIL-21, 22) : recherche dans les CV et « Comparer à
 * l'offre » (pourcentage, seuil et tri choisis par le RH, jamais par défaut, aucune fiche proposée automatiquement) ; ni e-mail ni téléphone dans la liste ;
 * aucun bouton d'export. Colonnes masquables (Nom, Prénom et État restent), choix gardé pour la session seulement (QMV-03).
 * Sous 1024 px : cartes empilées, filtres derrière « Filtrer », colonnes toujours toutes visibles.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { actionListeVivier } from "@/app/(app)/recrutement/actions";
import BulleJules from "@/components/jules/BulleJules";
import { JulesState } from "@/components/jules/Jules";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { Badge, Banniere, Bouton, Choix, LienBouton, Tableau, type ColonneTableau } from "@/components/ui/base";
import { Toast } from "@/components/ui/interactifs";
import { useEcranMobile } from "@/lib/ecran-mobile";
import { ALT_JULES } from "@/lib/libelles";
import { dateFr } from "@/lib/recrutement/regles";
import { etatDepuisDemande, type DemandeFiltre } from "@/lib/recrutement/filtre-codes";
import { LIBELLES_FILTRES, UNITE_PERSONNE } from "@/lib/recrutement/filtre-libelles";
import FiltresRecherche, { type OptionFiltre } from "./FiltresRecherche";
import type { ListeVivier } from "@/lib/recrutement/vivier";
import { ETIQUETTES, libelleEtiquette } from "@/lib/recrutement/vivier-regles";
import PanneauVivier, { BadgeEtat } from "./PanneauVivier";
import { BadgeCorrespondance, ExtraitCv } from "./Correspondance";
import { LIBELLES_CORRESPONDANCE as LC } from "@/lib/libelles-correspondance";
import s from "./vivier.module.css";

/** M-VIV-01 : phrase de Jules, toujours la même, sans nom ni nombre. */
const PHRASE_JULES = "Je ne classe personne : c'est toi qui choisis qui contacter.";
const MASQUABLES = [{ cle: "etiquettes", titre: "Étiquettes" }, { cle: "offre", titre: "Offre d'origine" }, { cle: "jusqua", titre: "Jusqu'au" }] as const;
const pluriel = (n: number, un: string, plus: string) => (n > 1 ? plus : un);

const TRIS: OptionFiltre[] = [
  { valeur: "nom", libelle: "Nom (A à Z)" }, { valeur: "entree_desc", libelle: "Date d'entrée, la plus récente d'abord" }, { valeur: "entree_asc", libelle: "Date d'entrée, la plus ancienne d'abord" },
  { valeur: "correspondance", libelle: LC.tri },
];
const ETIQUETTES_FILTRE: OptionFiltre[] = ETIQUETTES.map((e) => ({ valeur: e.code, libelle: e.libelle }));

export default function VivierClient({ initial, filtresInitiaux = {}, moi = 0, vue = "rh" }: { initial: ListeVivier | null; filtresInitiaux?: DemandeFiltre; moi?: number; vue?: string }) {
  const mobile = useEcranMobile();
  const [liste, setListe] = useState<ListeVivier | null>(initial);
  const [indispo, setIndispo] = useState(initial === null);
  const [chargement, setChargement] = useState(false);
  const [message, setMessageFiltre] = useState<string | null>(null);
  const [refus, setRefus] = useState(false);
  const [masquees, setMasquees] = useState<string[]>([]);
  const [menu, setMenu] = useState(false);
  const [ouverte, setOuverte] = useState<string | null>(null);
  const [toast, setMessage] = useState<ReactNode | null>(null);
  const derniere = useRef<DemandeFiltre>(filtresInitiaux);
  const rang = useRef(0);

  const charger = useCallback(async (d: DemandeFiltre) => {
    derniere.current = d;
    const mon = ++rang.current;
    setChargement(true);
    try {
      const r = await actionListeVivier({ mots: d.mots, etiquettes: d.etiquettes, offres: d.offres, tri: d.tri, correspondance: d.correspondance, nonCalculees: d.nonCalculees, comparer: d.comparer });
      if (mon !== rang.current) return;
      if ("vivier" in r) { setListe(r.vivier); setIndispo(false); setMessageFiltre(null); }
      else if (r.statut === "echec") setMessageFiltre(r.message); // la liste précédente reste affichée
      else if (r.statut === "refuse") setRefus(true);
      else setIndispo(true);
    } catch { if (mon === rang.current) setIndispo(true); }
    finally { if (mon === rang.current) setChargement(false); }
  }, []);

  if (refus) return <AccesRefuse />;

  const colonnes: ColonneTableau[] = [
    { cle: "nom", titre: "Nom", obligatoire: true },
    { cle: "prenom", titre: "Prénom", obligatoire: true },
    ...MASQUABLES.filter((c) => mobile || !masquees.includes(c.cle)).map((c) => ({ cle: c.cle, titre: c.titre })),
    { cle: "etat", titre: "État", obligatoire: true },
    // RG-FIL-22 (D-140) : colonne présente seulement quand une offre est choisie dans « Comparer à l'offre »
    ...((liste?.lignes ?? []).some((l) => l.correspondance) ? [{ cle: "correspondance", titre: LC.filtre }] : []),
  ];
  const lignes = (liste?.lignes ?? []).map((l) => ({
    cle: l.id,
    cellules: {
      nom: <>
        <button type="button" className={s.nomBouton} onClick={() => setOuverte(l.id)} aria-label={`Ouvrir la fiche de ${l.prenom} ${l.nom}`}>{l.nom}</button>
        {l.extraitCv && <ExtraitCv morceaux={l.extraitCv} />}
      </>,
      prenom: l.prenom,
      etiquettes: <ul className={s.etiquettes}>{l.etiquettes.map((e) => <li key={e}><Badge statut="neutre">{libelleEtiquette(e)}</Badge></li>)}</ul>,
      offre: l.offreOrigine,
      jusqua: <span className={s.date}>{dateFr(l.expireLe)}</span>,
      etat: <span className={s.etiquettes}><BadgeEtat etat={l.etat} bientot={l.bientot} /></span>,
      correspondance: l.correspondance ? <BadgeCorrespondance c={l.correspondance} /> : null,
    },
  }));

  return (
    <div className={s.pile}>
      <div className={s.entete}><h1>Vivier</h1></div>

      {indispo && (
        <div className={s.indispo}>
          <Banniere statut="erreur" role="alert"><p>Le vivier est momentanément indisponible. Tes autres écrans fonctionnent. Réessaie dans un instant ; si cela continue, préviens l'équipe technique.</p></Banniere>
          <Bouton variante="secondaire" onClick={() => charger(derniere.current)} disabled={chargement}>Réessayer</Bouton>
        </div>
      )}

      {!indispo && liste && (
        <>
          <div className={s.bannieres}>
            {liste.expirentBientot > 0 && <Banniere statut="info"><p>{liste.expirentBientot} {pluriel(liste.expirentBientot, "fiche expire", "fiches expirent")} dans les 30 jours.</p></Banniere>}
            <p className="legende" role="status">{liste.purgees30} {pluriel(liste.purgees30, "fiche purgée", "fiches purgées")} ces 30 derniers jours (expiration ou retrait).</p>
          </div>

          {liste.total === 0 ? (
            <JulesState etat="vide" titre="Le vivier est vide." texte="Ajoute une personne depuis la fiche d'un candidat refusé." alt={ALT_JULES.ordiVide} action={<LienBouton href="/recrutement">Aller aux offres</LienBouton>} />
          ) : (
            <>
              <FiltresRecherche
                cleSession="jules-fil-vivier" utilisateur={moi} vue={vue} initial={etatDepuisDemande(filtresInitiaux)} serveurAJour={initial !== null}
                filtres={{ etiquette: ETIQUETTES_FILTRE, offre: liste.offresOrigine.map((o) => ({ valeur: o.id, libelle: o.intitule })), correspondance: true, comparer: liste.offresComparables.map((o) => ({ valeur: o.id, libelle: o.intitule })) }}
                placeholder={LC.placeholderVivier} placeholderCourt={LC.placeholderCourt} nonCalculeesEcartees={liste.nonCalculeesEcartees}
                tris={TRIS} unite={UNITE_PERSONNE} n={liste.lignes.length} m={liste.total} chargement={chargement} message={message} erreurServeur={false}
                onChange={(d) => { charger(d); }} onReessayer={() => charger(derniere.current)} libelleVide={LIBELLES_FILTRES.videVivier}
                aideSupplementaire={LIBELLES_FILTRES.aideVivier} noteEtiquette="Une personne doit avoir toutes les étiquettes cochées."
              />
              <div className={s.barreOutils}>
                <p className="legende">Tu choisis l'ordre : par nom, par date d'entrée, ou par correspondance avec une offre que tu choisis.</p>
                <span className={s.etiquettes}>
                  {!mobile && <Bouton variante="secondaire" compact icone="colonnes" aria-expanded={menu} onClick={() => setMenu(!menu)}>Colonnes</Bouton>}
                </span>
              </div>
              {menu && !mobile && (
                <div className={s.menuColonnes} role="group" aria-label="Colonnes affichées">
                  <Choix checked disabled>Nom, prénom et état (toujours affichés)</Choix>
                  {MASQUABLES.map((c) => <Choix key={c.cle} checked={!masquees.includes(c.cle)} onChange={(e) => setMasquees(e.target.checked ? masquees.filter((x) => x !== c.cle) : [...masquees, c.cle])}>{c.titre}</Choix>)}
                </div>
              )}
              <div className={s.tableau} aria-busy={chargement}>
                {lignes.length > 0 && <Tableau legende="Fiches du vivier" colonnes={colonnes} lignes={lignes} />}
              </div>
            </>
          )}
          <BulleJules role="status"><p>{PHRASE_JULES}</p></BulleJules>
        </>
      )}

      {ouverte && <PanneauVivier ficheId={ouverte} onFermer={() => setOuverte(null)} onMessage={setMessage} onChange={() => charger(derniere.current)} />}
      {toast && <Toast type="succes" onFermer={() => setMessage(null)}>{toast}</Toast>}
    </div>
  );
}
