/**
 * Corps des 6 cartes du tableau de bord RH : composants de PRÉSENTATION. Toutes les valeurs arrivent calculées par le serveur
 * (src/lib/tableau-de-bord-rh/services.ts) ; rien n'est calculé ici, sauf la mise en forme (virgule, pluriel, largeur de barre).
 */
import Link from "next/link";
import { LIEN_DETAIL, TBRH, nombreFr } from "@/lib/libelles-tableau-rh";
import type { Decoupage, LigneDecoupage } from "@/lib/tableau-de-bord-rh/calculs";
import { adresseListe } from "@/lib/collaborateurs/filtres-liste";
import { Icone } from "@/components/ui/Icone";
import type { DonneesAbsences, DonneesEffectifs, DonneesEntretiens, DonneesOnboarding, DonneesRecrutement, DonneesRepartition } from "@/lib/tableau-de-bord-rh/services";
import { Anneau, type PartAnneau } from "./Anneau";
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

/** Parts de l'anneau : le nombre et le pourcentage sont écrits dans la légende (jamais la couleur seule) ; « Autres » est en hachures. */
const partsAnneau = (l: LigneDecoupage[], lien?: (x: LigneDecoupage) => string | undefined): PartAnneau[] =>
  l.map((x) => ({ libelle: x.libelle, valeur: TBRH.repartition.valeur(x.nombre, x.pourcent), nombre: x.nombre, hachure: x.regroupe, href: x.regroupe ? undefined : lien?.(x), titreLien: lien?.(x) ? TBRH.repartition.voirPour(x.libelle) : undefined }));

function GroupeRepartition({ titre, d, lien }: { titre: string; d: Decoupage; lien?: (x: LigneDecoupage) => string | undefined }) {
  return (
    <div className={st.groupe}>
      <h4 className={st.sousTitre}>{titre}</h4>
      {d.statut === "ok" ? <Anneau resume={TBRH.repartition.resume(titre.replace(/^Par/, "Répartition par"), d.lignes)} parts={partsAnneau(d.lignes, lien)} />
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
      <GroupeRepartition titre={TBRH.repartition.parService} d={d.services} lien={(x) => adresseListe({ service: x.libelle, statut: "actif" })} />
      <GroupeRepartition titre={TBRH.repartition.parContrat} d={d.contrats} lien={(x) => adresseListe({ contrat: x.libelle, statut: "actif" })} />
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
  return (
    <>
      <p className={st.chiffre}>{d.offresOuvertes}</p>
      <p className={st.legende}>{TBRH.recrutement.legende(d.offresOuvertes)}</p>
      <Anneau
        resume={TBRH.recrutement.resume(d.etapes)}
        parts={d.etapes.map((e) => ({ libelle: e.libelle, valeur: d.candidatsEnCours > 0 ? `${e.nombre} · ${nombreFr((100 * e.nombre) / d.candidatsEnCours)} %` : String(e.nombre), nombre: e.nombre }))}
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
      <Link className={st.lien} href={carte === "effectifs" || carte === "repartition" ? adresseListe({ statut: "actif" }) : LIEN_DETAIL[carte]} aria-label={TBRH.voirDetailPour(titre)}>{TBRH.voirDetail}</Link>
    </p>
  );
}
