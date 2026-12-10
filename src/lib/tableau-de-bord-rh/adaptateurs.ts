/**
 * Branchement du tableau de bord RH sur Supabase et sur la session. SERVEUR UNIQUEMENT.
 *
 * D-049 : la clé de service n'est utilisée qu'APRÈS les contrôles de services.ts (rôle RH_ADMIN relu en base, vue « rh » relue côté serveur,
 * débit, carte connue). Aucune table nouvelle (RG-TBRH-15) : fiches (dates, contrat, service seulement), offres, cartes du Kanban,
 * entretiens, fiches d'onboarding. Le journal des refus est celui des tentatives refusées (aucune valeur, RG-TBRH-15 point 4).
 */
import { cache } from "react";
import { contexteAbsences } from "@/lib/absences/adaptateurs";
import { erreurService } from "@/lib/erreurs-base";
import { dateDuJourParis } from "@/lib/import/outils";
import { enregistrerRefusPeopleInsights, enregistrerRefusTableauRh } from "@/lib/refus";
import { avancement, categorieDuNiveau, periodeEssai, TACHES } from "@/lib/recrutement/regles";
import { adminServeur } from "@/lib/supabase/admin";
import { clientServeur } from "@/lib/supabase/serveur";
import type { DepotTbrh, ContexteTbrh } from "./services";
import type { ContexteEffectifs } from "./effectifs-service";
import type { PersonneEffectif } from "./effectifs";
import type { ContextePin } from "@/lib/people-insights/services";

const PLAFOND = 20000;

function admin() {
  const a = adminServeur();
  if (!a) throw new Error("Clé de service absente");
  return a;
}

export function creerDepotTbrh(): DepotTbrh {
  return {
    async personnes() {
      const { data, error } = await admin().from("collaborateurs").select("id_collaborateur, date_embauche, date_fin_contrat, type_contrat, code_service").limit(PLAFOND);
      if (error) throw erreurService(error, "tbrh personnes");
      return (data ?? []).map((r) => ({ id: r.id_collaborateur, dateEmbauche: r.date_embauche, dateFin: r.date_fin_contrat, typeContrat: r.type_contrat, codeService: r.code_service }));
    },
    async offres() {
      const { data, error } = await admin().from("offres_emploi").select("id, statut, date_publication").limit(PLAFOND);
      if (error) throw erreurService(error, "tbrh offres");
      return (data ?? []).map((r) => ({ id: r.id, statut: r.statut, datePublication: r.date_publication }));
    },
    async cartes() {
      const { data, error } = await admin().from("candidatures").select("offre_id, colonne, integre_le").limit(PLAFOND);
      if (error) throw erreurService(error, "tbrh cartes");
      return (data ?? []).map((r) => ({ offreId: r.offre_id, colonne: r.colonne, integreLe: r.integre_le ? dateDuJourParis(new Date(r.integre_le)) : null }));
    },
    async entretiens() {
      const a = admin();
      const [c, e] = await Promise.all([
        a.from("campagnes_entretien").select("id, statut, date_cloture").limit(2000),
        a.from("entretiens").select("campagne_id, statut").limit(PLAFOND),
      ]);
      if (c.error) throw erreurService(c.error, "tbrh campagnes");
      if (e.error) throw erreurService(e.error, "tbrh entretiens");
      const campagnes = new Map((c.data ?? []).map((x) => [x.id as string, x as { statut: string; date_cloture: string }]));
      return (e.data ?? []).flatMap((x) => {
        const k = campagnes.get(x.campagne_id);
        // une campagne non lancée n'est pas suivie (aucun entretien n'existe encore) ; une campagne annulée l'est encore moins
        return k && k.statut !== "creee" ? [{ statut: x.statut as string, dateCloture: k.date_cloture, campagneId: x.campagne_id as string, campagneAnnulee: k.statut === "annulee" }] : [];
      });
    },
    async onboardings() {
      const a = admin();
      const ob = await a.from("onboardings").select("id, candidature_id, date_arrivee, niveau_retenu").limit(PLAFOND);
      if (ob.error) throw erreurService(ob.error, "tbrh onboardings");
      const obs = ob.data ?? [];
      if (obs.length === 0) return [];
      const cs = await a.from("candidatures").select("id, offre_id").in("id", obs.map((x) => x.candidature_id)).limit(PLAFOND);
      if (cs.error) throw erreurService(cs.error, "tbrh candidatures");
      const [of, ts] = await Promise.all([
        a.from("offres_emploi").select("id, type_contrat, niveau_classification").in("id", [...new Set((cs.data ?? []).map((c) => c.offre_id))]).limit(PLAFOND),
        a.from("taches_onboarding").select("onboarding_id, numero, cochee").in("onboarding_id", obs.map((x) => x.id)).limit(PLAFOND),
      ]);
      if (of.error || ts.error) throw erreurService(of.error ?? ts.error, "tbrh taches");
      const fiches = [];
      for (const x of obs) {
        const c = (cs.data ?? []).find((y) => y.id === x.candidature_id);
        const o = c ? (of.data ?? []).find((y) => y.id === c.offre_id) : undefined;
        if (!c || !o) continue;
        const essai = periodeEssai(x.date_arrivee, categorieDuNiveau(x.niveau_retenu ?? o.niveau_classification), o.type_contrat);
        const mes = (ts.data ?? []).filter((y) => y.onboarding_id === x.id);
        // la tâche 6 est « sans objet » hors CDI à essai daté (RG-REC-31) : 5 tâches applicables au lieu de 6
        const av = avancement(TACHES.map((def) => !!mes.find((y) => y.numero === def.numero)?.cochee), essai.genre !== "date");
        fiches.push({ faites: av.faites, total: av.total });
      }
      return fiches;
    },
    async debit(cle, max) {
      const { data, error } = await admin().rpc("consommer_debit", { p_cle: cle, p_max: max });
      if (error) throw erreurService(error, "tbrh debit");
      return data === true;
    },
    async tracer(auteur, carte, code) {
      try {
        await enregistrerRefusTableauRh(admin(), auteur, carte, code);
      } catch {
        /* le refus reste appliqué même si la trace échoue */
      }
    },
  };
}

export type ContexteTbrhServeur = { etat: "actif"; ctx: ContexteTbrh } | { etat: "anonyme" } | { etat: "inactif" } | { etat: "erreur" };

/** Contexte d'une lecture : personne ACTIVE (rôle relu en base), vue active relue côté serveur, date du jour à Paris, session. Rien ne vient du navigateur. */
export const contexteTbrh = cache(async function contexteTbrh(): Promise<ContexteTbrhServeur> {
  const c = await contexteAbsences();
  if (c.etat !== "actif") return c;
  let session = String(c.ctx.moi.id);
  try {
    const { data } = await (await clientServeur()).auth.getClaims();
    const s = data?.claims?.session_id;
    if (typeof s === "string") session = s;
  } catch {
    /* repli : la personne */
  }
  return {
    etat: "actif",
    ctx: {
      moi: { id: c.ctx.moi.id, profil: c.ctx.moi.profil }, vue: c.ctx.vue, dateRef: dateDuJourParis(), session,
      absences: c.ctx.depot, depot: creerDepotTbrh(), modules: { recrutement: true, entretiens: true },
    },
  };
});

/**
 * Contexte de People Insights (RG-PIN-14) : même session, mêmes absences, même compteur de débit que le tableau de bord RH ;
 * aucune table nouvelle. Seule la trace des refus est propre au bloc (« pin:{indicateur}:{code} », jamais un paramètre).
 */
export async function contextePin(): Promise<{ etat: "actif"; ctx: ContextePin } | { etat: "anonyme" } | { etat: "inactif" } | { etat: "erreur" }> {
  const c = await contexteTbrh();
  if (c.etat !== "actif") return c;
  const t = c.ctx;
  return {
    etat: "actif",
    ctx: {
      moi: t.moi, vue: t.vue, dateRef: t.dateRef, session: t.session, absences: t.absences,
      depot: {
        personnes: () => t.depot.personnes(),
        debit: (cle, max) => t.depot.debit(cle, max),
        async tracerPin(auteur, bloc, code) {
          try {
            await enregistrerRefusPeopleInsights(admin(), auteur, bloc, code);
          } catch {
            /* le refus reste appliqué même si la trace échoue */
          }
        },
      },
    },
  };
}

/**
 * D-142 : contexte du tableau « Effectifs » (RH_ADMIN en vue RH, contrôlé par lireTableauEffectifs). La lecture ne prend que les
 * colonnes nécessaires aux tranches : dates (naissance, embauche, fin), contrat, service, catégorie, taux. Jamais nom, salaire ni solde.
 */
export async function contexteEffectifs(): Promise<{ etat: "actif"; ctx: ContexteEffectifs } | { etat: "anonyme" } | { etat: "inactif" } | { etat: "erreur" }> {
  const c = await contexteTbrh();
  if (c.etat !== "actif") return c;
  const t = c.ctx;
  return {
    etat: "actif",
    ctx: {
      moi: t.moi, vue: t.vue, dateRef: t.dateRef, session: t.session,
      depot: {
        async personnesEffectif(): Promise<PersonneEffectif[]> {
          const { data, error } = await admin().from("collaborateurs")
            .select("id_collaborateur, date_naissance, date_embauche, date_fin_contrat, type_contrat, code_service, categorie, taux_temps_travail").limit(PLAFOND);
          if (error) throw erreurService(error, "effectifs");
          return (data ?? []).map((r) => ({
            id: r.id_collaborateur, dateNaissance: r.date_naissance, dateEmbauche: r.date_embauche, dateFin: r.date_fin_contrat,
            typeContrat: r.type_contrat, codeService: r.code_service, categorie: r.categorie, taux: Number(r.taux_temps_travail),
          }));
        },
        debit: (cle, max) => t.depot.debit(cle, max),
        tracer: (auteur, carte, code) => t.depot.tracer(auteur, carte, code),
      },
    },
  };
}

