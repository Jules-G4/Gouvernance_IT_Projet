/**
 * D-671 (spec UX 19/12, §4.1 c et d) : « À traiter cette semaine » et « Lecture de Jules » de People analytics > Général. CALCUL PUR sur la vue
 * statistiques DÉJÀ calculée pour la page (mêmes chiffres que les onglets, une seule source de vérité) : aucune requête, aucune règle nouvelle.
 * Jules signale, il ne conclut pas : chaque phrase cite un chiffre présent sur la page, aucun jugement sur des personnes ; un point sans donnée
 * suffisante n'apparaît pas (seuils de masquage inchangés : l'équité par source masque déjà les sources sous 5 candidatures). RG-STA-07, RG-STA-08.
 */
import type { StatistiquesVue } from "@/lib/recrutement/statistiques";

const fr1 = (n: number) => String(Math.round(n * 10) / 10).replace(".", ",");
type Vue = Pick<StatistiquesVue, "cles" | "goulots" | "qualite" | "precedent" | "equite">;

export interface PointATraiter { id: string; pastille: string; titre: string; detail: string; action: string; lien: "file" | "sources" | "onboarding" }
/** Arrivées des 7 prochains jours dont des tâches d'onboarding sont en retard (lues par la même fonction que la page Onboarding). */
export interface ArriveesEnRetard { nombre: number; taches: number; nom: string | null }
export interface PhraseJules { id: string; texte: string; chiffre: string; lien?: "entonnoir" | "sources" }

function ecartSources(st: Vue): { ecart: number; haut: { source: string; presel: number }; bas: { source: string; presel: number } } | null {
  const l = (st.equite?.lignes ?? []).filter((x): x is typeof x & { presel: number } => x.presel !== null);
  if (l.length < 2 || st.equite?.ecartPresel == null) return null;
  const tri = [...l].sort((a, b) => b.presel - a.presel);
  return { ecart: st.equite.ecartPresel, haut: { source: tri[0].source, presel: tri[0].presel }, bas: { source: tri[tri.length - 1].source, presel: tri[tri.length - 1].presel } };
}

export function pointsATraiter(st: Vue, onboarding: ArriveesEnRetard | null = null): PointATraiter[] {
  const p: PointATraiter[] = [];
  const nouveau = st.goulots.lignes.find((l) => l.etape === "Nouveau");
  if (nouveau && nouveau.enCours > 0) {
    p.push({ id: "file", pastille: String(nouveau.enCours), titre: `candidature${nouveau.enCours > 1 ? "s" : ""} en attente dans « Nouveau »`,
      detail: `${nouveau.ancienneteMoyenne !== null ? `Attente moyenne actuelle : ${fr1(nouveau.ancienneteMoyenne)} j` : "Attente actuelle non calculée"}${nouveau.dureeMoyenne !== null ? ` · ${fr1(nouveau.dureeMoyenne)} j avant décision` : ""}`, action: "Ouvrir la file", lien: "file" });
  }
  const e = ecartSources(st);
  if (e && e.ecart >= 10) p.push({ id: "sources", pastille: `${fr1(e.ecart)} pts`, titre: "d'écart de présélection entre sources", detail: `${e.haut.source} ${fr1(e.haut.presel)} % · ${e.bas.source} ${fr1(e.bas.presel)} % : à relire avec les critères de tri`, action: "Voir les sources", lien: "sources" });
  if (onboarding && onboarding.nombre > 0) p.push({ id: "onboarding", pastille: String(onboarding.nombre), titre: `arrivée${onboarding.nombre > 1 ? "s" : ""} cette semaine avec ${onboarding.taches} tâche${onboarding.taches > 1 ? "s" : ""} en retard`, detail: onboarding.nom ? `${onboarding.nom} : voir la fiche d'onboarding` : "Voir les fiches d'onboarding concernées", action: "Ouvrir", lien: "onboarding" });
  return p.slice(0, 3);
}

export function lectureJules(st: Vue, effectif: { debut: number; fin: number; depuis: string } | null): PhraseJules[] {
  const f: PhraseJules[] = [];
  if (effectif && effectif.fin !== effectif.debut) {
    const d = effectif.fin - effectif.debut;
    f.push({ id: "effectif", chiffre: String(effectif.fin), texte: `L'effectif ${d > 0 ? "progresse" : "recule"} de ${Math.abs(d)} personne${Math.abs(d) > 1 ? "s" : ""} depuis ${effectif.depuis} (${effectif.debut} → ${effectif.fin}).` });
  }
  const prec = st.precedent?.cles.delaiMoyen;
  const d = st.cles.delaiMoyen;
  const nouveau = st.goulots.lignes.find((l) => l.etape === "Nouveau");
  if (d !== null && prec != null && Math.round(d) !== Math.round(prec)) {
    const diff = Math.round(Math.abs(d - prec));
    f.push({ id: "delai", chiffre: fr1(d), lien: "entonnoir", texte: `Le délai de recrutement ${d < prec ? "s'améliore" : "s'allonge"} de ${diff} jour${diff > 1 ? "s" : ""} (${fr1(d)} j contre ${fr1(prec)} j)${nouveau && nouveau.enCours > 0 ? `, et ${nouveau.enCours} candidature${nouveau.enCours > 1 ? "s attendent" : " attend"} encore une première décision dans « Nouveau »` : ""}.` });
  } else if (nouveau && nouveau.enCours > 0) {
    f.push({ id: "file", chiffre: String(nouveau.enCours), lien: "entonnoir", texte: `${nouveau.enCours} candidature${nouveau.enCours > 1 ? "s attendent" : " attend"} encore une première décision dans « Nouveau ».` });
  }
  const e = ecartSources(st);
  if (e) f.push({ id: "sources", chiffre: fr1(e.ecart), lien: "sources", texte: `Les sources se comportent différemment (écart de présélection : ${fr1(e.ecart)} points) : « ${e.haut.source} » présélectionne ${fr1(e.haut.presel)} %, « ${e.bas.source} » ${fr1(e.bas.presel)} %. À relire avec les critères de tri avant d'en conclure quoi que ce soit.` });
  if (st.qualite.taux90 === null || st.qualite.eligibles90 < 5) f.push({ id: "maintien", chiffre: String(st.qualite.eligibles90), texte: `Pas encore de rétention à 90 jours à afficher : ${st.qualite.eligibles90} recrue${st.qualite.eligibles90 > 1 ? "s" : ""} assez ancienne${st.qualite.eligibles90 > 1 ? "s" : ""} (5 au minimum).` });
  else f.push({ id: "maintien", chiffre: fr1(st.qualite.taux90), texte: `${fr1(st.qualite.taux90)} % des recrues sont encore en poste à 90 jours (${st.qualite.eligibles90} recrues).` });
  return f.slice(0, 4);
}

/** Texte à copier pour le CODIR : phrases numérotées avec leurs chiffres, calculées le jour et l'heure indiqués. */
export function texteCodir(phrases: PhraseJules[], contexte: string, calculeLe: string): string {
  return [`People analytics, ${contexte} (calculé le ${calculeLe}). Lecture de Jules, à vérifier :`, ...phrases.map((x, i) => `${i + 1}. ${x.texte}`), "Jules signale, il ne conclut pas à la place du RH."].join("\n");
}
