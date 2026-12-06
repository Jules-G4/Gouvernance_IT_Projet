"use client";
/**
 * D-327 (RG-REC-139) : champs « motif légal, dates, précision » d'un CDD, partagés par la demande du manager et l'offre du RH.
 * Les contrôles viennent de cdd-regles (pur) : même règle côté navigateur (aide) et côté serveur (décision).
 */
import { Champ, Selecteur, ZoneTexte, Banniere } from "@/components/ui/base";
import { MOTIFS_CDD, motifCdd, validerCdd } from "@/lib/recrutement/cdd-regles";

export interface ValeursChampsCdd { cddMotif: string; cddDateDebut: string; cddDateFin: string; cddPrecision: string }
export const CDD_VIDE: ValeursChampsCdd = { cddMotif: "", cddDateDebut: "", cddDateFin: "", cddPrecision: "" };

export default function ChampsCdd({ v, onChange, erreurs, prefixe }: { v: ValeursChampsCdd; onChange: (k: keyof ValeursChampsCdd, val: string) => void; erreurs: Record<string, string>; prefixe: string }) {
  const m = motifCdd(v.cddMotif);
  const avert = v.cddMotif && v.cddDateDebut && v.cddDateFin ? validerCdd({ motif: v.cddMotif, dateDebut: v.cddDateDebut, dateFin: v.cddDateFin, precision: v.cddPrecision }).avertissements : [];
  return (
    <>
      <Selecteur id={`${prefixe}-motif`} libelle="Motif légal du CDD" obligatoire value={v.cddMotif} onChange={(e) => onChange("cddMotif", e.target.value)} erreur={erreurs.cddMotif}
        aide="Cas de recours du Code du travail (art. L1242-2 et L1242-3). Il sera repris dans le contrat ; les candidats ne le voient pas.">
        <option value="">À choisir</option>
        {MOTIFS_CDD.map((x) => <option key={x.code} value={x.code}>{x.libelle} ({x.article})</option>)}
      </Selecteur>
      <Champ id={`${prefixe}-debut`} type="date" libelle="Date de début prévue" obligatoire value={v.cddDateDebut} onChange={(e) => onChange("cddDateDebut", e.target.value)} erreur={erreurs.cddDateDebut} />
      <Champ id={`${prefixe}-fin`} type="date" libelle={m?.termeImprecis ? "Date de fin prévue (facultative pour ce motif)" : "Date de fin prévue"} obligatoire={!m?.termeImprecis} value={v.cddDateFin} onChange={(e) => onChange("cddDateFin", e.target.value)} erreur={erreurs.cddDateFin} />
      <ZoneTexte id={`${prefixe}-precision`} libelle={m?.precisionObligatoire ? "Précision du motif" : "Précision du motif (facultative)"} obligatoire={!!m?.precisionObligatoire} value={v.cddPrecision} onChange={(e) => onChange("cddPrecision", e.target.value)} erreur={erreurs.cddPrecision}
        aide={m ? `${m.aide} ${v.cddPrecision.length} / 255` : `${v.cddPrecision.length} / 255`} />
      {avert.map((a) => <Banniere key={a} statut="attention"><p>{a}</p></Banniere>)}
    </>
  );
}
