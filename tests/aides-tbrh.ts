/** Aides de test du tableau de bord RH : dépôt en mémoire adossé au fichier fictif conforme (aucune donnée réelle). */
import type { DemandeLigne } from "@/lib/absences/services";
import type { PersonneAbs } from "@/lib/absences/valideur";
import type { EntretienTbrh, FicheOnboardingTbrh } from "@/lib/tableau-de-bord-rh/calculs";
import type { CarteCandidatTbrh, CarteTbrh, CodeRefus, ContexteTbrh, DepotTbrh, OffreTbrh } from "@/lib/tableau-de-bord-rh/services";
import { fabriquerDepotAbs, fiche, type EtatAbs } from "./aides-absences";

export interface MondeTbrh {
  etat: EtatAbs;
  traces: { auteur: number; carte: CarteTbrh | "aucune"; code: CodeRefus }[];
  lectures: string[];
  offres: OffreTbrh[]; cartes: CarteCandidatTbrh[]; entretiens: EntretienTbrh[]; onboardings: FicheOnboardingTbrh[];
  personnes: PersonneAbs[];
  panne: Set<string>;
  ctx: (id: number, date?: string, vue?: ContexteTbrh["vue"], session?: string) => ContexteTbrh;
}

/** `modifs` : fiches modifiées (date de fin, contrat, service…) ; chaque test part du fichier conforme importé. */
export function mondeTbrh(modifs: Record<number, Partial<PersonneAbs>> = {}, supprimes: number[] = []): MondeTbrh {
  const { depot: abs, etat } = fabriquerDepotAbs(modifs);
  const m: MondeTbrh = {
    etat, traces: [], lectures: [], offres: [], cartes: [], entretiens: [], onboardings: [], personnes: [], panne: new Set(), ctx: () => { throw new Error("x"); },
  };
  const compteurs = new Map<string, number>();
  const lire = async <T>(nom: string, f: () => T | Promise<T>): Promise<T> => {
    m.lectures.push(nom);
    if (m.panne.has(nom)) throw new Error(`panne ${nom}`);
    return await f();
  };
  const depot: DepotTbrh = {
    async personnes() {
      return lire("personnes", async () => {
        const liste = await abs.personnes();
        m.personnes = liste.filter((p) => !supprimes.includes(p.id));
        return m.personnes.map((p) => ({ id: p.id, dateEmbauche: p.dateEmbauche, dateFin: p.dateFin, typeContrat: p.typeContrat, codeService: p.codeService }));
      });
    },
    offres: () => lire("offres", async () => m.offres),
    cartes: () => lire("cartes", async () => m.cartes),
    entretiens: () => lire("entretiens", async () => m.entretiens),
    onboardings: () => lire("onboardings", async () => m.onboardings),
    async debit(cle, max) {
      const n = (compteurs.get(cle) ?? 0) + 1;
      compteurs.set(cle, n);
      return n <= max;
    },
    async tracer(auteur, carte, code) { m.traces.push({ auteur, carte, code }); },
  };
  m.ctx = (id, date = "2026-12-15", vue = "rh", session = `s-${id}`) => {
    return {
      moi: { id, profil: modifs[id]?.profil ?? fiche(id).profil_acces }, vue, dateRef: date, session,
      absences: { valideesDans: (ids, du, au) => lire("absences", () => abs.valideesDans(ids, du, au)) },
      depot, modules: { recrutement: true, entretiens: true },
    };
  };
  return m;
}

let n = 0;
/** Absence déjà « Validée » (ou autre statut) dans l'état en mémoire (type libre : la Maladie « prise en compte » est aussi « validee »). */
export function poserAbsence(etat: EtatAbs, id: number, debut: string, fin: string, partiel: Partial<DemandeLigne> = {}) {
  etat.demandes.push({
    id: `30000000-0000-4000-8000-${String(++n).padStart(12, "0")}`, idCollaborateur: id, type: "CP", debut, fin, debutApresMidi: false, finAMidi: false,
    statut: "validee", duree: null, dureeDecomptee: null, commentaire: null, indisponibilite: false, motifRefus: null, commentaireRefus: null,
    motifAnnulation: null, annulationOrigine: null, decidePar: 1002, decidePourCompteDe: null, decideLe: etat.maintenant, creeLe: etat.maintenant,
    envoyeeLe: etat.maintenant, valideursConnus: [], ...partiel,
  });
}

/**
 * Rend le bloc « Où en est l'entreprise ? » OUVERT, comme le navigateur après un clic : la garde serveur (BlocTableauRh), puis une lecture
 * par carte par l'action serveur réelle. Retourne null si la garde refuse. (D-099 : le tableau est replié par défaut, lu à l'ouverture.)
 */
export async function rendreBlocOuvert(): Promise<string | null> {
  const { renderToString } = await import("react-dom/server");
  const { createElement } = await import("react");
  const { default: BlocTableauRh } = await import("@/components/tableau-de-bord-rh/BlocTableauRh");
  const { VueTableauRh } = await import("@/components/tableau-de-bord-rh/TableauRhRepliable");
  const { actionCarteTableauRh } = await import("@/app/(app)/tableau-de-bord-rh/actions");
  const racine = await BlocTableauRh();
  if (!racine) return null;
  const cartes = (racine.props as { cartes: CarteTbrh[] }).cartes;
  const lues: Record<string, unknown> = {};
  for (const x of cartes) lues[x] = await actionCarteTableauRh(x);
  return renderToString(createElement(VueTableauRh, { ouvert: true, cartes, lues: lues as never, onBasculer: () => undefined })).replaceAll("<!-- -->", "");
}
