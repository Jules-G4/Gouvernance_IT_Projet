/**
 * Corps des 3 indicateurs de « Aide à la lecture » : PRÉSENTATION seule. Toutes les valeurs arrivent calculées par le serveur
 * (src/lib/people-insights/services.ts) ; rien n'est calculé ici, sauf la mise en forme (virgule, largeur de barre).
 * Aucune couleur d'alerte, aucune flèche, aucun classement par valeur (RG-PIN-11).
 */
import { Barres } from "@/components/tableau-de-bord-rh/Barres";
import { PIN } from "@/lib/libelles-people-insights";
import type { DonneesAbsenteisme, DonneesAnciennete, DonneesRotation } from "@/lib/people-insights/services";
import st from "./pin.module.css";

export const Vide = ({ children }: { children: React.ReactNode }) => <p className={st.vide}>{children}</p>;

export function CorpsAnciennete({ d }: { d: DonneesAnciennete }) {
  const t = d.tranches;
  const max = t.statut === "ok" ? Math.max(...t.lignes.map((l) => l.pourcent), 1) : 1;
  return (
    <>
      {d.moyenneAns !== null && (
        <>
          <p className={st.chiffre}>{PIN.anciennete.moyenne(d.moyenneAns)}</p>
          <p className={st.legende}>{PIN.anciennete.legende}</p>
        </>
      )}
      {t.statut === "ok" ? (
        <Barres
          resume={PIN.anciennete.resume(t.lignes)}
          lignes={t.lignes.map((l) => ({ libelle: l.libelle, valeur: PIN.anciennete.valeur(l.nombre, l.pourcent), part: (100 * l.pourcent) / max, hachure: l.regroupe }))}
        />
      ) : <Vide>{PIN.tropReduit}</Vide>}
    </>
  );
}

export function CorpsAbsenteisme({ d }: { d: DonneesAbsenteisme }) {
  if (d.statut !== "ok") {
    return (
      <>
        <p className={st.chiffre}>{PIN.nonApplicable}</p>
        <p className={st.legende}>{PIN.nonApplicableLegende}</p>
      </>
    );
  }
  // échelle commune ; à 0,0 la barre est vide et la valeur reste écrite (un 0 réel n'est pas « Non applicable »)
  const max = Math.max(...d.lignes.map((l) => l.valeur));
  return (
    <>
      <p className={st.legende}>{PIN.absenteisme.sousTitre}</p>
      <Barres
        resume={PIN.absenteisme.resume(d.lignes)}
        lignes={d.lignes.map((l) => ({ libelle: l.libelle, valeur: PIN.absenteisme.valeur(l.valeur), part: max > 0 ? (100 * l.valeur) / max : 0, hachure: l.regroupe }))}
      />
    </>
  );
}

export function CorpsRotation({ d }: { d: DonneesRotation }) {
  const mouvement = (m: DonneesRotation["entrees"], libelle: (n: number) => string, masque: string) =>
    m.statut === "zero" ? libelle(0) : m.statut === "nombre" ? libelle(m.nombre) : masque;
  return (
    <>
      {d.detail.statut === "ok" && (
        <>
          <p className={st.chiffre}>{PIN.rotation.taux(d.detail.taux)}</p>
          <p className={st.legende}>{PIN.rotation.periode(d.du, d.au)}</p>
        </>
      )}
      {d.detail.statut === "non_applicable" && (
        <>
          <p className={st.chiffre}>{PIN.nonApplicable}</p>
          <p className={st.legende}>{PIN.nonApplicableLegende}</p>
        </>
      )}
      {d.detail.statut === "masque" && <p className={st.legende}>{PIN.rotation.periode(d.du, d.au)}</p>}
      <ul className={st.mouvements}>
        <li>{mouvement(d.entrees, PIN.rotation.entrees, PIN.rotation.entreesMasquees)}</li>
        <li>{mouvement(d.sorties, PIN.rotation.sorties, PIN.rotation.sortiesMasquees)}</li>
        {d.detail.statut === "ok" && <li>{PIN.rotation.effectifMoyen(d.detail.effectifMoyen)}</li>}
      </ul>
    </>
  );
}
