/**
 * D-317 (RG-STA-07, 08) : seuils d'alerte People analytics > Recrutement, avec explication. Calcul PUR sur la vue statistiques (agrégats).
 * Un seuil de volume (5 personnes ou plus) évite d'alerter sur un trop petit échantillon. Aucune donnée nominative.
 */
import type { StatistiquesVue } from "./statistiques";

export const SEUILS_ALERTE = { delaiMoyenJours: 45, goulotJours: 10, maintien90: 80, satisfaction: 3.5, baisseCandidatures: -30, volumeMin: 5 } as const;
export interface AlertePa { id: string; titre: string; explication: string }
const fr1 = (n: number) => String(Math.round(n * 10) / 10).replace(".", ",");

export function alertesPeopleAnalytics(st: Pick<StatistiquesVue, "cles" | "goulots" | "qualite" | "precedent">): AlertePa[] {
  const a: AlertePa[] = [];
  const S = SEUILS_ALERTE;
  if (st.cles.delaiMoyen !== null && st.cles.delaiMoyen > S.delaiMoyenJours && st.cles.recrutements >= 1)
    a.push({ id: "delai", titre: `Délai de recrutement long : ${fr1(st.cles.delaiMoyen)} jours`, explication: `Seuil d'alerte : ${S.delaiMoyenJours} jours entre la publication et l'intégration. Regarde l'étape la plus lente pour agir.` });
  const g = st.goulots.principal;
  if (g && g.dureeMoyenne !== null && g.dureeMoyenne > S.goulotJours)
    a.push({ id: "goulot", titre: `Étape « ${g.etape} » lente : ${fr1(g.dureeMoyenne)} jours`, explication: `Seuil d'alerte : ${S.goulotJours} jours en moyenne dans une étape (${g.sorties} candidatures sorties, ${g.enCours} en cours).` });
  const q = st.qualite;
  if (q.taux90 !== null && q.eligibles90 >= S.volumeMin && q.taux90 < S.maintien90)
    a.push({ id: "maintien", titre: `Maintien à 90 jours faible : ${fr1(q.taux90)} %`, explication: `Seuil d'alerte : ${S.maintien90} % des recrues encore en poste à 90 jours (calculé sur ${q.eligibles90} recrues, ${S.volumeMin} au minimum).` });
  if (q.satisfaction !== null && q.questionnaires >= S.volumeMin && q.satisfaction < S.satisfaction)
    a.push({ id: "satisfaction", titre: `Satisfaction d'intégration basse : ${fr1(q.satisfaction)} / 5`, explication: `Seuil d'alerte : ${fr1(S.satisfaction)} / 5 (${q.questionnaires} réponses, ${S.volumeMin} au minimum).` });
  const v = st.precedent?.variations.candidatures;
  if (v !== null && v !== undefined && st.precedent && st.precedent.cles.candidatures >= S.volumeMin && v <= S.baisseCandidatures)
    a.push({ id: "baisse", titre: `Moins de candidatures : ${fr1(v)} % face à la période précédente`, explication: `Seuil d'alerte : une baisse de ${Math.abs(S.baisseCandidatures)} % ou plus (période précédente : ${st.precedent.cles.candidatures} candidatures). Pense à diffuser les offres sur d'autres sources.` });
  return a;
}
