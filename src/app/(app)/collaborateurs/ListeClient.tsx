"use client";
/**
 * R-13 / R-14 : tableau interactif des collaborateurs (colonnes au choix, filtres par colonne, 25 par page,
 * cartes sous 1024 px). Les lignes reçues sont déjà limitées au périmètre et aux colonnes du rôle (serveur).
 * Statut « Actif » par défaut pour le RH_ADMIN (D-024) ; jamais de salaire ni de date de naissance.
 */
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Badge, BadgeInactif, Bouton, Carte, type ColonneTableau, type LigneTableau } from "@/components/ui/base";
import { TableauInteractif } from "@/components/ui/TableauInteractif";
import { dateCourte, nombreFrancais } from "@/lib/format";
import { FICHE, LISTE, RECHERCHE } from "@/lib/libelles";
import { correspondRecherche } from "@/lib/recherche";
import type { LigneListe, NiveauListe } from "@/lib/collaborateurs/liste";
import { CLE_RECHERCHE_ACCUEIL } from "./constantes";
import s from "./collaborateurs.module.css";

const C = LISTE.colonnes;

function solde(valeur: number | null, type: string): string {
  if (valeur === null) return FICHE.nonApplicable(type === "Freelance" ? "Freelance" : "Stage");
  return valeur < 0 ? FICHE.negatif(valeur) : FICHE.jours(valeur);
}

export default function ListeClient({ niveau, lignes }: { niveau: NiveauListe; lignes: LigneListe[] }) {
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

  const colonnes: ColonneTableau[] = useMemo(() => {
    const base: ColonneTableau[] = [
      { cle: "id", titre: C.id }, { cle: "nom", titre: C.nom, obligatoire: true }, { cle: "prenom", titre: C.prenom },
      { cle: "poste", titre: C.poste }, { cle: "service", titre: C.service }, { cle: "contrat", titre: C.contrat },
    ];
    if (rh) base.push({ cle: "statut", titre: C.statut });
    base.push({ cle: "embauche", titre: C.embauche }, { cle: "manager", titre: C.manager }, { cle: "cp", titre: C.cp }, { cle: "rtt", titre: C.rtt });
    if (rh) base.push(
      { cle: "email", titre: C.email }, { cle: "categorie", titre: C.categorie }, { cle: "taux", titre: C.taux },
      { cle: "fin", titre: C.fin }, { cle: "formation", titre: C.formation }, { cle: "competences", titre: C.competences },
    );
    return base;
  }, [rh]);
  const masqueesParDefaut = useMemo(
    () => colonnes.map((c) => c.cle).filter((k) => !["id", "nom", "prenom", "poste", "service", "contrat", "statut"].includes(k)),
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
      const statut = l.actif === false ? LISTE.inactif : LISTE.actif;
      return {
        cle: String(l.id),
        cellules: {
          id: l.id,
          nom: (
            <>
              <Link href={`/collaborateurs/${l.id}`}>{l.nom}</Link>{" "}
              {l.toi && <Badge statut="poudre" icone={null}>{RECHERCHE.toi}</Badge>}
            </>
          ),
          prenom: l.prenom, poste: l.poste, service: l.service, contrat: l.typeContrat,
          statut: l.actif === false ? <BadgeInactif libelle={LISTE.inactif} /> : LISTE.actif,
          embauche: dateCourte(l.dateEmbauche), manager: nomManager,
          cp: solde(l.soldeCp, l.typeContrat), rtt: solde(l.soldeRtt, l.typeContrat),
          email: vide(l.email), categorie: vide(l.categorie), taux: l.taux !== undefined ? `${nombreFrancais(Math.round(l.taux * 100))} %` : FICHE.vide,
          fin: l.dateFin ? dateCourte(l.dateFin) : FICHE.vide, formation: vide(l.niveauFormation),
          competences: vide(l.competencesCles?.split("|").join(", ")),
        },
        textes: { nom: l.nom, statut, manager: nomManager, id: String(l.id) },
      };
    }),
    [retenues],
  );

  const filtreStatut: Record<string, string> = rh && !recherche?.inactifs ? { statut: LISTE.actif } : {};
  const actifs = lignes.filter((l) => l.actif !== false).length;
  const titre = rh ? LISTE.titreRh : LISTE.titreManager;
  const equipeVide = !rh && lignes.filter((l) => !l.toi).length === 0;

  return (
    <>
      <div className={s.enteteListe}>
        <h1>{titre} · {rh ? LISTE.actifs(actifs) : LISTE.collaborateursActifs(lignes.filter((l) => !l.toi).length)}</h1>
      </div>
      {recherche && (
        <div className={s.bandeauRecherche} role="status">
          <span>{LISTE.rechercheAccueil(retenues.length)}</span>
          <Bouton variante="secondaire" compact onClick={() => setRecherche(null)}>{LISTE.retirerRecherche}</Bouton>
        </div>
      )}
      {equipeVide && <p>{LISTE.equipeVide}</p>}
      <Carte>
        <TableauInteractif
          key={recherche ? "recherche" : "tout"}
          legende={LISTE.legende}
          colonnes={colonnes}
          lignes={tableLignes}
          parPage={25}
          cleStockage={`liste-collaborateurs-${niveau}`}
          masqueesParDefaut={masqueesParDefaut}
          filtresParDefaut={filtreStatut}
        />
      </Carte>
    </>
  );
}
