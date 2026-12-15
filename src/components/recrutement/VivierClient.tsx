"use client";
/**
 * VIV-01 : liste du vivier (RG-VIV-07, 10, 11, 13 ; D-140, RG-VIV-17). Ordre alphabétique au départ, jamais de score ni de classement ;
 * ni e-mail ni téléphone dans la liste ; aucun bouton d'export.
 * D-140 (retours de recette du 01/12/2026) : tableau interactif commun (tri par flèches sur TOUTES les colonnes, choix des colonnes) ;
 * « Étiquettes » séparées en « Direction » et « Niveau » (colonnes et filtres) ; suggestions sous la barre de recherche ;
 * plus de bulle de Jules ni de phrases d'aide en gris. Sous 1024 px : cartes empilées (tableau interactif), filtres derrière « Filtrer ».
 */
import { useCallback, useRef, useState, type ReactNode } from "react";
import { actionListeVivier } from "@/app/(app)/recrutement/actions";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { Badge, Banniere, Bouton, EnTetePage, EtatVide, LienBouton, type ColonneTableau } from "@/components/ui/base";
import { TableauInteractif } from "@/components/ui/TableauInteractif";
import { Toast } from "@/components/ui/interactifs";
import { dateFr } from "@/lib/recrutement/regles";
import { etatDepuisDemande, type DemandeFiltre } from "@/lib/recrutement/filtre-codes";
import { LIBELLES_FILTRES, UNITE_PERSONNE } from "@/lib/recrutement/filtre-libelles";
import FiltresRecherche, { type OptionFiltre } from "./FiltresRecherche";
import type { ListeVivier } from "@/lib/recrutement/vivier";
import { DOMAINES, NIVEAUX_VIVIER, libelleEtiquette } from "@/lib/recrutement/vivier-regles";
import PanneauVivier, { BadgeEtat } from "./PanneauVivier";
import s from "./vivier.module.css";

const pluriel = (n: number, un: string, plus: string) => (n > 1 ? plus : un);
const CODES_DOMAINES = new Set<string>(DOMAINES.map((d) => d.code));
const CODES_NIVEAUX = new Set<string>(NIVEAUX_VIVIER.map((n) => n.code));
/** D-140 : les 12 étiquettes (RG-VIV-06) présentées en deux filtres. */
export const GROUPES_ETIQUETTES: { titre: string; options: OptionFiltre[] }[] = [
  { titre: "Direction", options: DOMAINES.map((e) => ({ valeur: e.code, libelle: e.libelle })) },
  { titre: "Niveau", options: NIVEAUX_VIVIER.map((e) => ({ valeur: e.code, libelle: e.libelle })) },
];
const ETAT_TEXTE = (e: ListeVivier["lignes"][number]["etat"]) => (e.genre === "disponible" ? "Disponible" : `En cours sur l'offre ${e.offre}`);

export default function VivierClient({ initial, filtresInitiaux = {}, moi = 0, vue = "rh" }: { initial: ListeVivier | null; filtresInitiaux?: DemandeFiltre; moi?: number; vue?: string }) {
  const [liste, setListe] = useState<ListeVivier | null>(initial);
  const [indispo, setIndispo] = useState(initial === null);
  const [chargement, setChargement] = useState(false);
  const [message, setMessageFiltre] = useState<string | null>(null);
  const [refus, setRefus] = useState(false);
  const [ouverte, setOuverte] = useState<string | null>(null);
  const [toast, setMessage] = useState<ReactNode | null>(null);
  const derniere = useRef<DemandeFiltre>(filtresInitiaux);
  const rang = useRef(0);

  const charger = useCallback(async (d: DemandeFiltre) => {
    derniere.current = d;
    const mon = ++rang.current;
    setChargement(true);
    try {
      const r = await actionListeVivier({ mots: d.mots, etiquettes: d.etiquettes, offres: d.offres, tri: d.tri });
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
    { cle: "direction", titre: "Direction" },
    { cle: "niveau", titre: "Niveau" },
    { cle: "offre", titre: "Offre d'origine" },
    { cle: "etape", titre: "Étape atteinte" },
    { cle: "jusqua", titre: "Expiration" },
    { cle: "etat", titre: "État", obligatoire: true },
  ];
  const lignes = (liste?.lignes ?? []).map((l) => {
    const directions = l.etiquettes.filter((e) => CODES_DOMAINES.has(e));
    const niveaux = l.etiquettes.filter((e) => CODES_NIVEAUX.has(e));
    const badges = (codes: string[]) => (codes.length === 0 ? "—" : <ul className={s.etiquettes}>{codes.map((e) => <li key={e}><Badge statut="neutre">{libelleEtiquette(e)}</Badge></li>)}</ul>);
    return {
      cle: l.id,
      cellules: {
        nom: <button type="button" className={s.nomBouton} onClick={() => setOuverte(l.id)} aria-label={`Ouvrir la fiche de ${l.prenom} ${l.nom}`}>{l.nom}</button>,
        prenom: <button type="button" className={s.nomBouton} onClick={() => setOuverte(l.id)} aria-label={`Ouvrir la fiche de ${l.prenom} ${l.nom}`}>{l.prenom}</button>,
        direction: badges(directions),
        niveau: badges(niveaux),
        offre: l.offreOrigine,
        etape: <Badge statut="neutre">{l.etapeAtteinte}</Badge>,
        jusqua: <span className={l.bientot ? s.dateProche : s.date}>{dateFr(l.expireLe)}{l.bientot ? " (bientôt)" : ""}</span>,
        etat: <span className={`${s.etiquettes} ${s.celluleEtat}`}><BadgeEtat etat={l.etat} bientot={l.bientot} /></span>,
      },
      // Textes et valeurs de tri : le tri par flèches porte sur ce qui est affiché (dates au format ISO pour l'ordre chronologique)
      textes: { nom: l.nom, offre: l.offreOrigine, etape: l.etapeAtteinte, direction: directions.map(libelleEtiquette).join(", "), niveau: niveaux.map(libelleEtiquette).join(", "), jusqua: dateFr(l.expireLe), etat: ETAT_TEXTE(l.etat) },
      tris: { nom: `${l.nom} ${l.prenom}`, jusqua: l.expireLe },
    };
  });

  return (
    <div className={s.pile}>
      <EnTetePage titre="Vivier" sousTitre="Recherche par nom ou compétence, puis sélectionne un profil pour ouvrir sa fiche." />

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
          </div>

          {liste.total === 0 ? (
            <EtatVide titre="Le vivier est vide." action={<LienBouton href="/recrutement">Aller aux offres</LienBouton>}>Ajoute une personne depuis la fiche d'un candidat refusé.</EtatVide>
          ) : (
            <>
              <FiltresRecherche
                cleSession="jules-fil-vivier" utilisateur={moi} vue={vue} initial={etatDepuisDemande(filtresInitiaux)} serveurAJour={initial !== null}
                filtres={{ offre: liste.offresOrigine.map((o) => ({ valeur: o.id, libelle: o.intitule })) }} groupesEtiquettes={GROUPES_ETIQUETTES}
                tris={[]} unite={UNITE_PERSONNE} n={liste.lignes.length} m={liste.total} chargement={chargement} message={message} erreurServeur={false}
                onChange={(d) => { charger(d); }} onReessayer={() => charger(derniere.current)} libelleVide={LIBELLES_FILTRES.videVivier}
                noteEtiquette="Une personne doit correspondre à toutes les cases cochées." suggestions sansTextesAide
              />
              <div className={s.tableau} aria-busy={chargement}>
                {!chargement && !message && lignes.length === 0 && <p role="status">Aucun profil trouvé. Retire un filtre ou essaie une autre compétence.</p>}
                {lignes.length > 0 && <TableauInteractif legende="Fiches du vivier" colonnes={colonnes} lignes={lignes} masqueesParDefaut={["etape"]} parPage={25} />}
              </div>
            </>
          )}
        </>
      )}

      {ouverte && <PanneauVivier ficheId={ouverte} onFermer={() => setOuverte(null)} onMessage={setMessage} onChange={() => charger(derniere.current)} />}
      {toast && <Toast type="succes" onFermer={() => setMessage(null)}>{toast}</Toast>}
    </div>
  );
}
