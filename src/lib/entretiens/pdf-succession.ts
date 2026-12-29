/**
 * PDF du plan de succession (RG-ENT-75, D-478) : document CONFIDENTIEL réservé au RH_ADMIN, calculé sur le serveur à partir de la vue de l'onglet Succession.
 * Page de synthèse (3 chiffres) puis une carte par poste clé : titulaires, successeurs retenus par horizon, alerte « aucun successeur prêt maintenant ».
 * Jamais de potentiel, de note d'évaluation ni de commentaire d'entretien : seulement l'horizon décidé par la RH. Même habillage que les autres PDF du module C.
 */
import { dateHeure } from "@/lib/format";
import { tracerRefus, type CtxRec } from "./contexte";
import { assembler, couper, COULEURS, Document } from "./pdf";
import { FICTIF_BANDEAU } from "./regles";
import { LIBELLE_HORIZON, type Horizon, type VueSuccession } from "./succession";
import { vueSuccession } from "./succession-service";

const ORDRE: Horizon[] = ["maintenant", "1_2_ans", "3_ans_et_plus"];
const COULEUR_HORIZON = { maintenant: COULEURS.vert, "1_2_ans": COULEURS.indigo, "3_ans_et_plus": COULEURS.gris } as const;

export function genererPdfSuccession(vue: VueSuccession, edite: Date, entreprise = "Entreprise fictive (projet SIRH M2)"): Uint8Array {
  const d = new Document();
  d.entete(entreprise, "Plan de succession", `${vue.synthese.postesCles} poste${vue.synthese.postesCles > 1 ? "s" : ""} clé${vue.synthese.postesCles > 1 ? "s" : ""}`,
    `Confidentiel : réservé à la RH · ${FICTIF_BANDEAU} · Édité le ${dateHeure(edite.toISOString())}`);
  // Trois indicateurs
  const tuiles: [string, number, readonly [number, number, number]][] = [
    ["Postes clés", vue.synthese.postesCles, COULEURS.indigo],
    ["Sans successeur retenu", vue.synthese.sansSuccesseur, vue.synthese.sansSuccesseur > 0 ? COULEURS.rouge : COULEURS.vert],
    ["Prêts maintenant", vue.synthese.pretsMaintenant, COULEURS.vert],
  ];
  d.saut(8);
  tuiles.forEach(([t, n, couleur], i) => {
    const x = 40 + i * 175;
    d.fondRvb(x, d.y - 56, 165, 62, COULEURS.papier); d.fondRvb(x, d.y - 56, 5, 62, couleur);
    const y0 = d.y; d.y = y0 - 34; d.texte(x + 16, String(n), 26, true, couleur); d.y = y0 - 50; d.texte(x + 16, t, 9, true, COULEURS.gris); d.y = y0;
  });
  d.saut(70);
  if (vue.postes.length === 0) { d.saut(20); d.texte(40, "Aucun poste clé n'est marqué pour l'instant.", 11); return assembler(d.pages); }

  for (const p of vue.postes) {
    const retenusParHorizon = ORDRE.map((h) => [h, p.retenus.filter((r) => r.horizon === h)] as const).filter(([, l]) => l.length > 0);
    const hauteur = 70 + retenusParHorizon.reduce((n, [, l]) => n + 18 + l.length * 14, 0) + (retenusParHorizon.length === 0 ? 20 : 0);
    d.place(hauteur); d.saut(18);
    // En-tête de carte : poste, service, alerte
    d.fondRvb(40, d.y - 8, 515, 24, COULEURS.fonce);
    d.texte(50, couper(p.intitule, 52)[0], 11, true, COULEURS.blanc);
    d.texte(380, p.service, 9, false, COULEURS.doux);
    if (p.risque) d.texte(430, "Aucun successeur prêt", 8, true, [1, 0.82, 0.7]);
    d.saut(18);
    d.texte(50, `Titulaire${p.titulaires.length > 1 ? "s" : ""} : ${couper(p.titulaires.join(", ") || "—", 90)[0]}`, 9, false, COULEURS.gris);
    if (retenusParHorizon.length === 0) { d.saut(18); d.texte(50, "Aucun successeur retenu.", 10, true, COULEURS.rouge); }
    for (const [h, liste] of retenusParHorizon) {
      d.saut(18); d.pastille(50, LIBELLE_HORIZON[h], COULEUR_HORIZON[h], COULEURS.blanc);
      for (const r of liste) { d.saut(16); d.texte(70, couper(r.nom, 34)[0], 10, true, COULEURS.encre); d.texte(240, couper(`${r.poste}, ${r.service}`, 52)[0], 9, false, COULEURS.gris); }
    }
    if (p.ecartes > 0) { d.saut(14); d.texte(50, `${p.ecartes} personne${p.ecartes > 1 ? "s" : ""} écartée${p.ecartes > 1 ? "s" : ""} après étude.`, 8, false, COULEURS.gris); }
    d.saut(10); d.fondRvb(40, d.y, 515, 0.5, COULEURS.filet);
  }
  return assembler(d.pages);
}

export async function donneesSuccessionPdf(ctx: CtxRec): Promise<{ statut: "ok"; vue: VueSuccession } | { statut: "refuse" }> {
  if (!ctx.estRh) { await tracerRefus(ctx, "succession_pdf", null); return { statut: "refuse" }; }
  const r = await vueSuccession(ctx);
  return r.statut === "ok" ? { statut: "ok", vue: r.vue } : { statut: "refuse" };
}
