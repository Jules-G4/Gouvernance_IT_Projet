/**
 * Branchement des services (services.ts) sur Supabase et sur la session. SERVEUR UNIQUEMENT.
 *
 * D-049 : la clé « service_role » n'est utilisée qu'après le contrôle fait par les services
 * (session valide, profil et statut actif relus en base, vue revalidée) :
 *  - le RH_ADMIN et la personne qui lit SA fiche passent par la session de la personne (RLS de la base) ;
 *  - un MANAGER (dont les droits de lecture ne peuvent pas s'écrire en RLS sans exposer le salaire de son équipe)
 *    passe par le serveur, qui n'envoie que les colonnes autorisées ;
 *  - les écritures (vue active, journal, compteur de débit) n'existent que par le serveur.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { dateDuJourParis } from "@/lib/import/outils";
import { lireSession } from "@/lib/session";
import { adminServeur } from "@/lib/supabase/admin";
import { clientServeur } from "@/lib/supabase/serveur";
import { estVue, type CandidatRecherche, type Noeud, type Profil } from "./acces";
import { COLONNES_FICHE, type ChampSensible, type LigneFiche } from "./fiche";
import { COLONNES_LISTE, type LigneListeBrute } from "./liste";
import type { Contexte, Depot, InfoManagerBrute, Journal, Limiteur } from "./services";
import { erreurService } from "@/lib/erreurs-base";

const PLAFOND_LIGNES = 5000; // même plafond que l'import

function admin(): SupabaseClient {
  const a = adminServeur();
  if (!a) throw new Error("Clé de service absente");
  return a;
}

interface LigneStructure { id_collaborateur: number; id_manager: number | null; profil_acces: Profil; date_embauche: string; date_fin_contrat: string | null }

function creerDepot(moiId: number, profil: Profil, session: SupabaseClient): Depot {
  // RH_ADMIN : sa session (la RLS lui ouvre la table). Autres : le serveur, après contrôle.
  const client = (cibleId?: number) => (profil === "RH_ADMIN" || cibleId === moiId ? session : admin());
  return {
    async structure() {
      const { data, error } = await client()
        .from("collaborateurs")
        .select("id_collaborateur, id_manager, profil_acces, date_embauche, date_fin_contrat")
        .limit(PLAFOND_LIGNES);
      if (error) throw erreurService(error, "structure");
      return (data as LigneStructure[]).map((r): Noeud => ({
        id: r.id_collaborateur, idManager: r.id_manager, profil: r.profil_acces, dateEmbauche: r.date_embauche, dateFin: r.date_fin_contrat,
      }));
    },
    async candidats(ids, actifsAu) {
      // Seuls les champs de recherche, et seulement les personnes du périmètre (jamais salaire, naissance, soldes)
      let q = client().from("collaborateurs").select("id_collaborateur, nom, prenom, email, intitule_poste, code_service, date_embauche, date_fin_contrat");
      if (ids !== null) q = q.in("id_collaborateur", ids);
      // ANO-004 : le statut « actif » (RG-GTA-26) est appliqué dans la requête elle-même
      if (actifsAu) q = q.lte("date_embauche", actifsAu).or(`date_fin_contrat.is.null,date_fin_contrat.gte.${actifsAu}`);
      const { data, error } = await q.limit(PLAFOND_LIGNES);
      if (error) throw erreurService(error, "candidats");
      return (data ?? []).map((r): CandidatRecherche => ({
        id: r.id_collaborateur, nom: r.nom, prenom: r.prenom, email: r.email, intitulePoste: r.intitule_poste,
        codeService: r.code_service, dateEmbauche: r.date_embauche, dateFin: r.date_fin_contrat,
      }));
    },
    async fiche(id, niveau) {
      const { data, error } = await client(id).from("collaborateurs").select(COLONNES_FICHE[niveau]).eq("id_collaborateur", id).maybeSingle();
      if (error) throw erreurService(error, "fiche");
      return (data as unknown as LigneFiche | null) ?? null;
    },
    async manager(id): Promise<InfoManagerBrute | null> {
      // Nom du manager : toujours affiché (D-032) ; seules 5 colonnes sont lues.
      const { data, error } = await client(id).from("collaborateurs").select("id_collaborateur, nom, prenom, date_embauche, date_fin_contrat").eq("id_collaborateur", id).maybeSingle();
      if (error) throw erreurService(error, "manager");
      return data ? { id: data.id_collaborateur, nom: data.nom, prenom: data.prenom, dateEmbauche: data.date_embauche, dateFin: data.date_fin_contrat } : null;
    },
    async liste(ids, niveau) {
      let q = client().from("collaborateurs").select(COLONNES_LISTE[niveau]);
      if (ids !== null) q = q.in("id_collaborateur", ids);
      const { data, error } = await q.limit(PLAFOND_LIGNES);
      if (error) throw erreurService(error, "liste");
      return (data ?? []) as unknown as LigneListeBrute[];
    },
    async nomsManagers(ids) {
      const { data, error } = await client().from("collaborateurs").select("id_collaborateur, nom, prenom, date_embauche, date_fin_contrat").in("id_collaborateur", ids);
      if (error) throw erreurService(error, "noms");
      return (data ?? []).map((r) => ({ id: r.id_collaborateur, nom: r.nom, prenom: r.prenom, dateEmbauche: r.date_embauche, dateFin: r.date_fin_contrat }));
    },
    async modifier(cible, auteur, estRh, champs) {
      const { data, error } = await admin().rpc("modifier_fiche_collaborateur", { p_cible: cible, p_auteur: auteur, p_est_rh: estRh, p_champs: champs });
      if (error) throw erreurService(error, "modifier");
      const r = data as { ok: boolean; code?: string; champs?: number };
      return r.ok ? { ok: true as const, champs: Number(r.champs ?? 0) } : { ok: false as const, code: String(r.code ?? "FIC_VALEUR") };
    },
    async valeurSensible(id: number, champ: ChampSensible) {
      const { data, error } = await client(id).from("collaborateurs").select(champ).eq("id_collaborateur", id).maybeSingle();
      if (error) throw erreurService(error, "sensible");
      return data ? ((data as unknown as Record<string, string | number>)[champ] ?? null) : null;
    },
  };
}

const journal: Journal = {
  async noter(auteurId, evenement, detail) {
    // Le journal ne doit jamais bloquer ni faire échouer l'action (aucun texte libre n'y est écrit).
    try {
      await admin().from("journal_acces").insert({ auteur_id: auteurId, evenement, detail: detail ?? null });
    } catch {
      /* trace impossible : on continue, le refus reste appliqué */
    }
  },
};

const limiteur: Limiteur = {
  async consommer(cle, max) {
    const { data, error } = await admin().rpc("consommer_debit", { p_cle: cle, p_max: max });
    if (error) return false; // dans le doute, on refuse (jamais de recherche sans compteur)
    return data === true;
  },
};

export type ContexteServeur =
  | { etat: "actif"; ctx: Contexte }
  | { etat: "anonyme" }
  | { etat: "inactif" }
  | { etat: "erreur" };

/**
 * Construit le contexte d'une demande : session, profil et statut actif RELUS EN BASE (lireSession),
 * identifiant de session de connexion, vue enregistrée côté serveur. Le navigateur n'envoie rien de tout cela.
 */
export async function contexteServeur(): Promise<ContexteServeur> {
  try {
    const s = await lireSession();
    if (s.etat !== "actif") return { etat: s.etat };
    const session = await clientServeur();
    const { data: claims } = await session.auth.getClaims();
    const sessionId = claims?.claims?.session_id;
    let vueEnregistree: unknown;
    if (typeof sessionId === "string") {
      const { data, error } = await session.from("vues_actives").select("vue").eq("session_id", sessionId).maybeSingle();
      // RG-GTA-98 : en cas d'échec de lecture, la vue la moins privilégiée (comme lireVueEnregistree), jamais la vue RH par défaut
      vueEnregistree = error ? "collaborateur" : data && estVue(data.vue) ? data.vue : undefined;
    }
    const { moi } = s;
    return {
      etat: "actif",
      ctx: {
        moi: { id: moi.id, profil: moi.role },
        vueEnregistree,
        dateRef: dateDuJourParis(),
        depot: creerDepot(moi.id, moi.role, session),
        journal,
        limiteur,
        async enregistrerVue(vue) {
          if (typeof sessionId !== "string") return false;
          const a = admin();
          const { error } = await a.from("vues_actives").upsert({ session_id: sessionId, auth_user_id: moi.authId, vue, modifie_le: new Date().toISOString() });
          if (error) return false;
          // une seule ligne par personne : les anciennes sessions n'ont plus d'effet
          await a.from("vues_actives").delete().eq("auth_user_id", moi.authId).neq("session_id", sessionId);
          return true;
        },
      },
    };
  } catch {
    return { etat: "erreur" };
  }
}
