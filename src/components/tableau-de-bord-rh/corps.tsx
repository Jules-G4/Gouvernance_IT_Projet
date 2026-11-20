/**
 * Corps des 6 cartes du tableau de bord RH : composants de PRÉSENTATION. Toutes les valeurs arrivent calculées par le serveur
 * (src/lib/tableau-de-bord-rh/services.ts) ; rien n'est calculé ici, sauf la mise en forme (virgule, pluriel, largeur de barre).
 */
import Link from "next/link";
import { LIEN_DETAIL, TBRH } from "@/lib/libelles-tableau-rh";
import type { Decoupage, LigneDecoupage } from "@/lib/tableau-de-bord-rh/calculs";
import type { DonneesEffectifs, DonneesRepartition } from "@/lib/tableau-de-bord-rh/services";
import { Barres } from "./Barres";
import InfoProtection from "./InfoProtection";
import st from "./tbrh.module.css";

export function MessageVide({ children }: { children: React.ReactNode }) {
  return <p className={st.vide}>{children}</p>;
}

/** Cartes 1 à 3 avant l'import (M-TBRH-72) : le bloc reste affiché, avec un lien vers l'import. */
export function BaseVide() {
  return (
    <>
      <MessageVide>{TBRH.baseVide}</MessageVide>
      <Link className={st.lien} href="/administration/import">{TBRH.importer}</Link>
    </>
  );
}

export function CorpsEffectifs({ d }: { d: DonneesEffectifs }) {
  return (
    <>
      <p className={st.chiffre}>{d.actifs}</p>
      <p className={st.legende}>{TBRH.effectifs.legende(d.actifs)}</p>
      <p className={st.detail}>{TBRH.effectifs.flux(d.entrees, d.sorties, d.mois)}</p>
    </>
  );
}

const lignesBarres = (l: LigneDecoupage[]) => l.map((x) => ({ libelle: x.libelle, valeur: TBRH.repartition.valeur(x.nombre, x.pourcent), part: x.pourcent, hachure: x.regroupe }));

function GroupeRepartition({ titre, d }: { titre: string; d: Decoupage }) {
  return (
    <div className={st.groupe}>
      <h4 className={st.sousTitre}>{titre}</h4>
      {d.statut === "ok" ? <Barres resume={TBRH.repartition.resume(titre.replace(/^Par/, "Répartition par"), d.lignes)} lignes={lignesBarres(d.lignes)} />
        : d.statut === "trop_reduit" ? <MessageVide>{TBRH.tropReduit}</MessageVide>
        : <MessageVide>{TBRH.aucunActif}</MessageVide>}
    </div>
  );
}

export function CorpsRepartition({ d }: { d: DonneesRepartition }) {
  const regroupe = [d.services, d.contrats].some((x) => x.statut === "ok" && x.lignes.some((l) => l.regroupe));
  return (
    <>
      {d.services.statut === "ok" && (
        <>
          <p className={st.chiffre}>{d.nbServices}</p>
          <p className={st.legende}>{TBRH.repartition.legende(d.nbServices)}</p>
        </>
      )}
      <GroupeRepartition titre={TBRH.repartition.parService} d={d.services} />
      <GroupeRepartition titre={TBRH.repartition.parContrat} d={d.contrats} />
      {regroupe && <InfoProtection />}
    </>
  );
}

export function LienDetail({ carte, titre }: { carte: keyof typeof LIEN_DETAIL; titre: string }) {
  return (
    <p className={st.pied}>
      <Link className={st.lien} href={LIEN_DETAIL[carte]} aria-label={TBRH.voirDetailPour(titre)}>{TBRH.voirDetail}</Link>
    </p>
  );
}
