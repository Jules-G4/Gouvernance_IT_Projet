/**
 * Bloc des effectifs (onglet « Effectifs » de People analytics depuis D-267 ; titre « Effectifs » D-273), format compact (D-142 ; remplace le tableau replié de D-099). COMPOSANT SERVEUR.
 * Hors RH_ADMIN en Vue RH (relus par le serveur), le bloc n'existe pas. Le navigateur ne donne que des codes de filtre (adresse) :
 * lireTableauEffectifs les relit, applique le seuil de 5 et calcule tout. Les chiffres d'activité viennent des cartes existantes
 * (lireCarte : mêmes contrôles qu'avant) ; une carte en panne affiche « — », jamais un faux chiffre.
 */
import { contexteEffectifs, contexteTbrh } from "@/lib/tableau-de-bord-rh/adaptateurs";
import { lireTableauEffectifs } from "@/lib/tableau-de-bord-rh/effectifs-service";
import { lireCarte, type DonneesAbsences, type DonneesEntretiens, type DonneesOnboarding, type DonneesRecrutement } from "@/lib/tableau-de-bord-rh/services";
import { BlocErreur } from "@/components/tableau-de-bord/Interactifs";
import VueEffectifs, { type IndicateurActivite } from "./VueEffectifs";

const fr1 = (n: number) => n.toLocaleString("fr-FR", { maximumFractionDigits: 1 });

async function activite(): Promise<IndicateurActivite[]> {
  try {
    const c = await contexteTbrh();
    if (c.etat !== "actif") return [];
    const lire = async <T,>(carte: string): Promise<T | null> => {
      try {
        const r = await lireCarte(c.ctx, carte);
        return r.statut === "ok" ? (r as T) : null;
      } catch {
        return null;
      }
    };
    const [abs, rec, ent, onb] = await Promise.all([lire<DonneesAbsences>("absences"), lire<DonneesRecrutement>("recrutement"), lire<DonneesEntretiens>("entretiens"), lire<DonneesOnboarding>("onboarding")]);
    return [
      { libelle: "Absents aujourd'hui", valeur: abs?.absents.statut === "ok" ? String(abs.absents.nombre) : "—", href: "/absences" },
      { libelle: "Taux d'absence du mois", valeur: abs?.taux.statut === "ok" ? `${fr1(abs.taux.pourcent)} %` : "—", href: "/absences" },
      { libelle: "Offres ouvertes", valeur: rec ? String(rec.offresOuvertes) : "—", href: "/recrutement" },
      { libelle: "Candidatures en cours (toutes offres)", valeur: rec ? String(rec.candidatsEnCours) : "—", href: "/recrutement" },
      { libelle: "Entretiens annuels signés (campagne en cours)", valeur: ent?.statut === "ok" ? `${ent.pourcentSignes} %` : "—", href: "/entretiens" },
      { libelle: "Onboardings en cours", valeur: onb?.statut === "ok" ? String(onb.enCours) : onb ? "0" : "—", href: "/recrutement/onboarding" },
    ];
  } catch {
    return [];
  }
}

export default async function BlocEffectifsRh({ filtres, titre }: { filtres: Record<string, string | string[] | undefined>; titre?: string }) {
  const c = await contexteEffectifs();
  if (c.etat !== "actif" || c.ctx.moi.profil !== "RH_ADMIN" || c.ctx.vue !== "rh") return null;
  let r;
  try {
    r = await lireTableauEffectifs(c.ctx, filtres);
  } catch {
    return <BlocErreur message="Le tableau de bord n'a pas pu être chargé. Recharge la page." />;
  }
  if (r.statut === "limite") return <BlocErreur message="Trop de lectures en peu de temps : réessaie dans une minute." />;
  if (r.statut !== "ok") return null;
  return <VueEffectifs t={r.tableau} activite={await activite()} {...(titre ? { titre } : {})} />;
}
