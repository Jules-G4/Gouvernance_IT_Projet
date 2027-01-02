"use client";
/**
 * R-13 / R-14 : tableau interactif des collaborateurs (colonnes au choix, filtres par colonne, 25 par page,
 * cartes sous 1024 px). Les lignes reçues sont déjà limitées au périmètre et aux colonnes du rôle (serveur).
 * Statut « Actif » par défaut pour le RH_ADMIN (D-024) ; jamais de salaire ni de date de naissance.
 */
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Badge, BadgeInactif, Banniere, Bouton, Carte, EnTetePage, EtatVide, LienBouton, Repliable, type ColonneTableau, type LigneTableau } from "@/components/ui/base";
import BoutonExport, { versExport } from "@/components/ui/BoutonExport";
import BarreRecherche from "./BarreRecherche";
import { TableauInteractif } from "@/components/ui/TableauInteractif";
import { CODES_SERVICE } from "@/lib/import/constantes";
import { URL_IMPORTS } from "@/lib/liens";
import { dateCourte, nombreFrancais } from "@/lib/format";
import { BADGES, EXPORT, FICHE, LISTE, RECHERCHE } from "@/lib/libelles";
import { correspondRecherche } from "@/lib/recherche";
import type { LigneListe, NiveauListe } from "@/lib/collaborateurs/liste";
import { etiquetteFiltre, filtreVide, type FiltreListe } from "@/lib/collaborateurs/filtres-liste";
import { CLE_RECHERCHE_ACCUEIL } from "./constantes";
import { COLONNES_PAR_DEFAUT, colonnesListe } from "./colonnes";
import { resumerPerimetre } from "@/lib/collaborateurs/perimetre";
import { adresseListe } from "@/lib/collaborateurs/filtres-liste";
import { texteListe, triListe } from "@/lib/collaborateurs/cellules";
import s from "./collaborateurs.module.css";

function solde(valeur: number | null, type: string): string {
  if (valeur === null) return FICHE.nonApplicable(type === "Freelance" ? "Freelance" : "Stage");
  return valeur < 0 ? FICHE.negatif(valeur) : FICHE.jours(valeur);
}

export default function ListeClient({ niveau, lignes, panneauInitial, filtre = {} }: { niveau: NiveauListe; lignes: LigneListe[]; panneauInitial?: "colonnes" | "filtres"; filtre?: FiltreListe }) {
  const rh = niveau === "rh";
  // Texte venu de la barre d'accueil : lu une fois dans la mémoire de l'onglet puis effacé (jamais dans l'adresse)
  const [recherche, setRecherche] = useState<{ terme: string; inactifs: boolean } | null>(null);
  useEffect(() => {
    try {
      const brut = sessionStorage.getItem(CLE_RECHERCHE_ACCUEIL);
      if (brut) {
        sessionStorage.removeItem(CLE_RECHERCHE_ACCUEIL);
        const p = JSON.parse(brut) as { terme?: unknown; inactifs?: unknown };
        if (typeof p.terme === "string" && p.terme.length > 0 && p.terme.length <= 50) setRecherche({ terme: p.terme, inactifs: p.inactifs === true });
      }
    } catch { /* mémoire illisible : liste complète */ }
  }, []);

  const colonnes: ColonneTableau[] = useMemo(() => colonnesListe(rh), [rh]);
  const masqueesParDefaut = useMemo(
    () => colonnes.map((c) => c.cle).filter((k) => !(COLONNES_PAR_DEFAUT as readonly string[]).includes(k)),
    [colonnes],
  );

  // Recherche d'accueil : même moteur (début de mot) sur les mêmes champs que la barre
  const retenues = useMemo(
    () => (recherche ? lignes.filter((l) => correspondRecherche([l.id, l.nom, l.prenom, l.poste, rh ? l.email?.split("@")[0] : null], recherche.terme)) : lignes),
    [lignes, recherche, rh],
  );
  const tableLignes: LigneTableau[] = useMemo(
    () => retenues.map((l) => {
      const nomManager = l.manager ? `${l.manager.nom} ${l.manager.prenom}${l.manager.actif ? "" : ` (${FICHE.managerInactif})`}` : FICHE.vide;
      const vide = (v: string | null | undefined) => (v === null || v === undefined || v === "" ? FICHE.vide : v);
      return {
        cle: String(l.id),
        inactif: l.actif === false,
        cellules: {
          id: l.id,
          nom: (
            <>
              <Link href={`/collaborateurs/${l.id}`} className={`lien-autonome ${s.lienNom}`}>{l.nom}</Link>{" "}
              {l.toi && <Badge statut="poudre" icone={null}>{RECHERCHE.toi}</Badge>}
            </>
          ),
          prenom: l.prenom, poste: l.poste, service: l.service, contrat: l.typeContrat,
          statut: l.actif === false ? <BadgeInactif libelle={l.aVenirLe ? BADGES.inactifAVenir(dateCourte(l.aVenirLe)) : LISTE.inactif} /> : <Badge statut="succes">{LISTE.actif}</Badge>,
          embauche: dateCourte(l.dateEmbauche), manager: nomManager,
          cp: solde(l.soldeCp, l.typeContrat), rtt: solde(l.soldeRtt, l.typeContrat),
          email: vide(l.email), categorie: vide(l.categorie), taux: l.taux !== undefined ? `${nombreFrancais(Math.round(l.taux * 100))} %` : FICHE.vide,
          fin: l.dateFin ? dateCourte(l.dateFin) : FICHE.vide, formation: vide(l.niveauFormation),
          competences: vide(l.competencesCles?.split("|").join(", ")),
        },
        // Texte filtré = texte exporté (src/lib/collaborateurs/cellules.ts) : « ce que je vois est ce que j'exporte »
        textes: Object.fromEntries(colonnes.map((c) => [c.cle, texteListe(l, c.cle)])),
        // Valeurs de tri : dates en ISO, soldes en nombres (les « Non applicable » en dernier), identifiant en nombre
        tris: Object.fromEntries(["id", "embauche", "fin", "cp", "rtt", "taux"].map((k) => [k, triListe(l, k) as string | number | null])),
      };
    }),
    [retenues, colonnes],
  );

  const filtreStatut: Record<string, string> = rh && !recherche?.inactifs ? { statut: LISTE.actif } : {};
  // D-099 : filtres venus de l'adresse (codes simples) ; le statut n'existe que pour le RH ; ils remplacent le départ habituel
  const filtreAdresse: Record<string, string> = {
    ...(filtre.service ? { service: filtre.service } : {}),
    ...(filtre.contrat ? { contrat: filtre.contrat } : {}),
    ...(rh && filtre.statut ? { statut: filtre.statut === "actif" ? LISTE.actif : LISTE.inactif } : {}),
  };
  const filtresDepart = { ...filtreStatut, ...filtreAdresse };
  const filtreActif = !filtreVide(rh ? filtre : { ...filtre, statut: undefined });
  const actifs = lignes.filter((l) => l.actif !== false).length;
  const titre = rh ? LISTE.titreRh : LISTE.titreManager;
  const perimetre = useMemo(() => resumerPerimetre(lignes.map((l) => ({ service: l.service, actif: l.actif !== false }))), [lignes]);
  const equipeVide = !rh && lignes.filter((l) => !l.toi).length === 0;

  return (
    <>
      <EnTetePage
        titre={titre}
        compteur={<Badge statut="neutre" icone={null}>{rh ? LISTE.actifs(actifs) : LISTE.collaborateursActifs(lignes.filter((l) => !l.toi).length)}</Badge>}
        actions={rh ? <LienBouton href={URL_IMPORTS} variante="secondaire" icone="envoi">{LISTE.versImports}</LienBouton> : undefined}
      />
      {/* D-226 : même barre « Chercher un collaborateur » que l'accueil (périmètre calculé par le serveur) */}
      <BarreRecherche avecInactifs={rh} lienQuestion={false} />
      {recherche && (
        <Banniere statut="info" action={<Bouton variante="secondaire" compact onClick={() => setRecherche(null)}>{LISTE.retirerRecherche}</Bouton>}>
          <p>{LISTE.rechercheAccueil(retenues.length)}</p>
        </Banniere>
      )}
      {filtreActif && (
        <Banniere statut="info" action={<LienBouton href="/collaborateurs" variante="secondaire" compact>{LISTE.retirerFiltre}</LienBouton>}>
          <p>{LISTE.filtreApplique(etiquetteFiltre(rh ? filtre : { ...filtre, statut: undefined }))}</p>
        </Banniere>
      )}
      {/* D-482 : qui est dans mon périmètre (lignes déjà limitées par le serveur) ; chaque service filtre la liste */}
      {(rh || !equipeVide) && (
        <Carte>
          <Repliable id="perimetre" resume={<strong>{rh ? LISTE.perimetreRh(perimetre.actifs) : LISTE.perimetreManager(perimetre.actifs)}</strong>}>
            <p className="legende">{rh ? LISTE.perimetreRhAide : LISTE.perimetreManagerAide}{perimetre.inactifs > 0 ? ` ${LISTE.perimetreInactifs(perimetre.inactifs)}` : ""}</p>
            <ul style={{ display: "flex", flexWrap: "wrap", gap: "var(--espace-2, 8px)", listStyle: "none", padding: 0, margin: 0 }}>
              {perimetre.services.map((x) => (
                <li key={x.service}>{rh && (CODES_SERVICE as readonly string[]).includes(x.service)
                  ? <Link href={adresseListe({ service: x.service })}>{x.service} · {x.actifs}</Link>
                  : <span>{x.service} · {x.actifs}</span>}</li>
              ))}
            </ul>
          </Repliable>
        </Carte>
      )}
      {equipeVide && <EtatVide icone="info" titre={LISTE.equipeVide} />}
      <Carte>
        <TableauInteractif
          key={`${recherche ? "recherche" : "tout"}-${JSON.stringify(filtreAdresse)}`}
          legende={LISTE.legende}
          colonnes={colonnes}
          lignes={tableLignes}
          parPage={25}
          compteSeulementFiltre={!rh} // RG-GTA-264 : un seul chiffre pour l'équipe du manager (le badge)
          triParDefaut={{ cle: "nom", sens: "asc" }}
          panneauInitial={panneauInitial}
          // Les colonnes de la liste portent les mêmes clés à l'écran et dans l'export
          exporter={(et) => (
            <BoutonExport
              e={{
                tableau: "collaborateurs", titre: LISTE.legende.toLowerCase(), recherche: recherche?.terme,
                avertissements: rh ? [EXPORT.jamais] : [EXPORT.jamais, EXPORT.manager],
              }}
              {...versExport(et, Object.fromEntries(colonnes.map((c) => [c.cle, c.cle])))}
            />
          )}
          cleStockage={`liste-collaborateurs-${niveau}`}
          masqueesParDefaut={masqueesParDefaut}
          filtresParDefaut={filtresDepart}
        />
      </Carte>
    </>
  );
}
