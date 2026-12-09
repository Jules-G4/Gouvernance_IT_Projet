// D-347 : filtres de la liste des offres dans l'adresse (rechargement, lien partagé, Retour du navigateur). Calcul pur, sans règle métier.
// Seuls des codes et le texte de recherche voyagent ; le serveur a déjà limité la liste aux offres lisibles par la personne.
export interface FiltresOffresUrl { statuts: string[]; services: string[]; managers: string[]; gestionnaires: string[]; contrats: string[]; recherche: string }

const CLES = { statuts: "statut", services: "service", managers: "manager", gestionnaires: "gere", contrats: "contrat" } as const;
const AUCUN = "-"; // « statut=- » : l'utilisateur a volontairement retiré le préfiltre par défaut
const memes = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

/** Paramètres d'adresse pour un état de filtres ; ce qui est identique au défaut n'est pas écrit. */
export function versParametresOffres(etat: FiltresOffresUrl, defaut: FiltresOffresUrl): URLSearchParams {
  const p = new URLSearchParams();
  (Object.keys(CLES) as (keyof typeof CLES)[]).forEach((k) => {
    if (memes(etat[k], defaut[k])) return;
    p.set(CLES[k], etat[k].length ? etat[k].join("|") : AUCUN);
  });
  const mot = etat.recherche.trim().slice(0, 100);
  if (mot) p.set("q", mot);
  return p;
}

/** État de filtres lu dans l'adresse ; une valeur absente donne le défaut, du texte invalide est ignoré. */
export function depuisParametresOffres(p: URLSearchParams, defaut: FiltresOffresUrl): FiltresOffresUrl {
  const r: FiltresOffresUrl = { ...defaut, recherche: (p.get("q") ?? "").slice(0, 100) };
  (Object.keys(CLES) as (keyof typeof CLES)[]).forEach((k) => {
    const v = p.get(CLES[k]);
    if (v === null) return;
    r[k] = v === AUCUN ? [] : v.split("|").filter(Boolean).slice(0, 30).map((x) => x.slice(0, 80));
  });
  return r;
}
