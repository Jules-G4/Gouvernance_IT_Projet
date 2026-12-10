/**
 * Carte « Délai de recrutement » (statistiques, RG-REC-36 inchangée) : chiffre moyen en grand, définition en petit,
 * puis une liste par poste et par service avec barres. La valeur est toujours écrite (jamais la barre seule).
 * Une offre dont l'intégration précède la publication est une donnée incohérente : non comptée, signalée en texte (D-099).
 */
import type { ReactNode } from "react";
import { Carte } from "@/components/ui/base";
import Info from "@/components/ui/Info";
import type { StatistiquesVue } from "@/lib/recrutement/statistiques";
import s from "./recrutement.module.css";

const fr1 = (n: number) => n.toFixed(1).replace(".", ",");
type Delais = StatistiquesVue["delais"];
export const TEXTE_INCOHERENT = "Dates incohérentes (intégré avant la publication), non comptée : à corriger dans l'offre";

function Groupe({ titre, lignes, exclues, max }: { titre: string; lignes: Delais["parPoste"]; exclues: string[]; max: number }) {
  if (lignes.length === 0 && exclues.length === 0) return null;
  return (
    <div>
      <h3>{titre}</h3>
      <ul className={s.delaiListe}>
        {lignes.map((d) => (
          <li key={d.cle} className={s.delaiLigne}>
            <span className={s.delaiNom}>{d.cle}</span>
            <span className={s.barreFond} aria-hidden="true"><span className={s.barreValeur} style={{ width: `${Math.max(2, (d.moyenne / max) * 100)}%` }} /></span>
            <strong className={s.delaiValeur}>{fr1(d.moyenne)} j</strong>
            <span className={`legende ${s.delaiInfo}`}>{d.offres === 1 ? "1 offre" : `${d.offres} offres`}</span>
          </li>
        ))}
        {exclues.map((nom) => (
          <li key={`x-${nom}`} className={s.delaiLigne}>
            <span className={s.delaiNom}>{nom}</span>
            <span className={`legende ${s.delaiInfo}`}>Non comptée (dates incohérentes)</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function CarteDelai({ delais, action, children }: {  /** D-383 : indicateurs voisins (coût) rangés dans le même bloc. */ children?: ReactNode; delais: Delais; /** D-140 : bouton d'export à droite du titre. */ action?: ReactNode }) {
  const max = Math.max(1, ...delais.parPoste.map((d) => d.moyenne), ...delais.parService.map((d) => d.moyenne));
  const exclues = [...new Set(delais.exclues.map((x) => x.intitule))];
  const exclusServices = [...new Set(delais.exclues.map((x) => x.codeService))].filter((c) => !delais.parService.some((d) => d.cle === c));
  return (
    <Carte as="section" aria-labelledby="t-delai">
      {action ? <div className={s.enteteCarte}><h2 id="t-delai">Délai de recrutement<Info nom="Délai de recrutement">Nombre de jours entre la publication de l&apos;offre et le passage en « Intégré ». Offres pourvues seulement. Les offres aux dates incohérentes ne sont pas comptées.</Info></h2>{action}</div> : <h2 id="t-delai">Délai de recrutement</h2>}
      <div className={s.delaiResume}>
        <p className={`chiffre ${s.grandChiffre}`}>
          {delais.global ? <>{fr1(delais.global.moyenne)} <span className={s.delaiUnite}>jours</span></> : "—"}
        </p>
        <p className="legende">
          De la publication de l'offre au passage en « Intégré ». Offres pourvues seulement
          {delais.global ? ` (${delais.global.offres === 1 ? "1 offre" : `${delais.global.offres} offres`}).` : "."}
        </p>
        {delais.global === null && delais.exclues.length === 0 && <p className="legende">Aucune offre pourvue pour l'instant.</p>}
      </div>
      <div className={s.delaiGroupes}>
        <Groupe titre="Par poste" lignes={delais.parPoste} exclues={exclues} max={max} />
        <Groupe titre="Par service" lignes={delais.parService} exclues={exclusServices} max={max} />
      </div>
      {children}
      {delais.exclues.length > 0 && <p className="legende" style={{ marginTop: "var(--jules-esp-4)" }}>{TEXTE_INCOHERENT}</p>}
    </Carte>
  );
}
