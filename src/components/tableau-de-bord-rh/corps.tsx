/**
 * Corps des 6 cartes du tableau de bord RH : composants de PRÉSENTATION. Toutes les valeurs arrivent calculées par le serveur
 * (src/lib/tableau-de-bord-rh/services.ts) ; rien n'est calculé ici, sauf la mise en forme (virgule, pluriel, largeur de barre).
 */
import Link from "next/link";
import { LIEN_DETAIL, TBRH } from "@/lib/libelles-tableau-rh";
import type { Decoupage, LigneDecoupage } from "@/lib/tableau-de-bord-rh/calculs";
import { Icone } from "@/components/ui/Icone";
import type { DonneesAbsences, DonneesEffectifs, DonneesEntretiens, DonneesOnboarding, DonneesRecrutement, DonneesRepartition } from "@/lib/tableau-de-bord-rh/services";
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

/** Longueur des barres : proportionnelle à la plus grande part du groupe (la valeur et le pourcentage sont écrits à côté) ; sinon les petites parts seraient invisibles. */
const lignesBarres = (l: LigneDecoupage[]) => {
  const max = Math.max(...l.map((x) => x.pourcent), 1);
  return l.map((x) => ({ libelle: x.libelle, valeur: TBRH.repartition.valeur(x.nombre, x.pourcent), part: (100 * x.pourcent) / max, hachure: x.regroupe }));
};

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

export function CorpsAbsences({ d }: { d: DonneesAbsences }) {
  return (
    <>
      {d.taux.statut === "ok" ? (
        <>
          <p className={st.chiffre}>{TBRH.absences.taux(d.taux.pourcent)}</p>
          <p className={st.legende}>{TBRH.absences.legende}</p>
        </>
      ) : (
        <>
          <p className={st.chiffre}>{TBRH.nonApplicable}</p>
          <p className={st.legende}>{TBRH.nonApplicableLegende}</p>
        </>
      )}
      <p className={st.detail}>
        {d.absents.statut === "ok" ? TBRH.absences.absents(d.absents.nombre) : d.absents.statut === "jour_non_ouvre" ? TBRH.absences.jourNonOuvre : TBRH.absences.absentsNonApplicable}
      </p>
    </>
  );
}

export function CorpsRecrutement({ d }: { d: DonneesRecrutement }) {
  const delai = d.delai.statut === "ok" ? TBRH.recrutement.delai(d.delai.jours, d.delai.offres) : TBRH.recrutement.delaiAucun;
  if (d.offresOuvertes === 0) {
    return (
      <>
        <MessageVide>{TBRH.recrutement.aucune}</MessageVide>
        <p className={st.detail}>{delai}</p>
      </>
    );
  }
  const total = Math.max(1, d.candidatsEnCours);
  return (
    <>
      <p className={st.chiffre}>{d.offresOuvertes}</p>
      <p className={st.legende}>{TBRH.recrutement.legende(d.offresOuvertes)}</p>
      <Barres
        resume={TBRH.recrutement.resume(d.etapes)}
        lignes={d.etapes.map((e) => ({ libelle: e.libelle, valeur: String(e.nombre), part: (100 * e.nombre) / total }))}
      />
      <p className={st.detail}>{TBRH.recrutement.enCours(d.candidatsEnCours)}</p>
      <p className={st.detail}>{delai}</p>
    </>
  );
}

/** Jauge : une barre pleine largeur remplie à la part indiquée, avec la valeur écrite (jamais la couleur seule). */
function Jauge({ libelle, valeur, part }: { libelle: string; valeur: string; part: number }) {
  return <Barres resume={`${libelle} : ${valeur}.`} lignes={[{ libelle, valeur, part }]} />;
}

export function CorpsEntretiens({ d }: { d: Extract<DonneesEntretiens, { statut: "ok" }> | { statut: "aucune" } }) {
  if (d.statut !== "ok") return <MessageVide>{TBRH.entretiens.aucune}</MessageVide>;
  return (
    <>
      <p className={st.chiffre}>{d.pourcentSignes} %</p>
      <p className={st.legende}>{TBRH.entretiens.legende}</p>
      <Jauge libelle={TBRH.entretiens.jauge} valeur={`${d.pourcentSignes} %`} part={d.pourcentSignes} />
      <p className={st.detail}>{TBRH.entretiens.campagnes(d.campagnes)}</p>
      <p className={st.detail}>
        {d.enRetard > 0 && <Icone nom="attention" taille={18} />}
        {TBRH.entretiens.enRetard(d.enRetard)}
      </p>
    </>
  );
}

export function CorpsOnboarding({ d }: { d: Extract<DonneesOnboarding, { statut: "ok" }> | { statut: "aucun" } }) {
  if (d.statut !== "ok") return <MessageVide>{TBRH.onboarding.aucun}</MessageVide>;
  return (
    <>
      <p className={st.chiffre}>{d.enCours}</p>
      <p className={st.legende}>{TBRH.onboarding.legende(d.enCours)}</p>
      <Jauge libelle={TBRH.onboarding.jauge} valeur={`${d.avancementMoyen} %`} part={d.avancementMoyen} />
      <p className={st.detail}>{TBRH.onboarding.avancement(d.avancementMoyen)}</p>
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
