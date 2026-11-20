/** Constantes et types PURS du lot de potentiel (RG-ENT-23) : importables par les composants du navigateur (aucun accès serveur ici). */
export const LOT_MAX = 50;

export type EtatLigneLot = "enregistre" | "inchange" | "refuse";
export interface LigneRecap { id: number; nom: string; ancienne: number | null; ancienneCommuniquee: boolean; nouvelle: number | null; etat: EtatLigneLot; motif: string | null }
export interface RecapLot { jeton: string; lignes: LigneRecap[]; aEnregistrer: number; inchanges: number; refuses: number }
export interface RapportLot { enregistres: number; inchanges: number; refuses: { id: number; nom: string; motif: string }[] }
