/**
 * Colonnes de la liste des collaborateurs selon le niveau (RG-GTA-44) : liste fermée, jamais de salaire,
 * de date de naissance, d'âge ni de profil d'accès. Le MANAGER n'a ni Statut, ni E-mail, ni Catégorie, ni Taux,
 * ni Fin de contrat, ni Formation, ni Compétences (D-060). Utilisé par l'écran ET par ses tests.
 */
import type { ColonneTableau } from "@/components/ui/base";
import { CODES_SERVICE, TYPES_CONTRAT } from "@/lib/import/constantes";
import { LISTE } from "@/lib/libelles";

const C = LISTE.colonnes;

export function colonnesListe(rh: boolean): ColonneTableau[] {
  const base: ColonneTableau[] = [
    { cle: "id", titre: C.id }, { cle: "nom", titre: C.nom, obligatoire: true }, { cle: "prenom", titre: C.prenom },
    { cle: "poste", titre: C.poste }, { cle: "service", titre: C.service, choix: CODES_SERVICE }, { cle: "contrat", titre: C.contrat, choix: TYPES_CONTRAT },
  ];
  if (rh) base.push({ cle: "statut", titre: C.statut, choix: [LISTE.actif, LISTE.inactif] });
  base.push({ cle: "embauche", titre: C.embauche }, { cle: "manager", titre: C.manager }, { cle: "cp", titre: C.cp, nombre: true }, { cle: "rtt", titre: C.rtt, nombre: true });
  if (rh) base.push(
    { cle: "email", titre: C.email }, { cle: "categorie", titre: C.categorie }, { cle: "taux", titre: C.taux, nombre: true },
    { cle: "fin", titre: C.fin }, { cle: "formation", titre: C.formation }, { cle: "competences", titre: C.competences },
  );
  return base;
}

/** Colonnes affichées au départ ; les autres se choisissent dans le panneau « Colonnes ». */
export const COLONNES_PAR_DEFAUT = ["id", "nom", "prenom", "poste", "service", "contrat", "statut"] as const;
