/**
 * D-662, RG-REC-IA-02, 03, 11, 13 : pipeline d'analyse d'un texte de CV par LLM (SERVEUR, sans base de données).
 * minimisation → appel du modèle (clé ANTHROPIC_API_KEY, jamais côté navigateur) → validation du schéma → vérification des extraits.
 * L'appel est injectable (`LlmFn`) pour les tests : aucun test n'appelle le réseau. Ne lève que des ErreurAnalyse au message affichable.
 */
import Anthropic from "@anthropic-ai/sdk";
import {
  MODELE_DEFAUT, PROMPT_SYSTEME, SCHEMA_SORTIE, VERSION_PROMPT, coutUsd, messageUtilisateur, minimiserCv, tronquerCv, validerSortie, verifierSortie, type ResultatIa,
} from "./analyse-llm-regles";

export class ErreurAnalyse extends Error {}
export interface ReponseLlm { texte: string; jetonsEntree: number; jetonsSortie: number; arret: string | null }
export type LlmFn = (p: { modele: string; systeme: string; utilisateur: string }) => Promise<ReponseLlm>;

export const cleConfiguree = (): boolean => !!process.env.ANTHROPIC_API_KEY?.trim();
export const modeleConfigure = (): string => process.env.ANTHROPIC_MODEL_CV?.trim() || MODELE_DEFAUT;

/** Appel réel (SDK officiel). Sortie JSON contrainte par le schéma ; pas de température ni de prefill (refusés par les modèles récents). */
export const appelAnthropic: LlmFn = async ({ modele, systeme, utilisateur }) => {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, maxRetries: 1, timeout: 55_000 });
  try {
    const r = await client.messages.create({
      model: modele, max_tokens: 6000, system: systeme,
      output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA_SORTIE as unknown as Record<string, unknown> } },
      messages: [{ role: "user", content: utilisateur }],
    });
    const texte = r.content.map((b) => (b.type === "text" ? b.text : "")).join("");
    return { texte, jetonsEntree: r.usage.input_tokens, jetonsSortie: r.usage.output_tokens, arret: r.stop_reason };
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) throw new ErreurAnalyse("Clé du service d'IA refusée : à vérifier dans les réglages Vercel.");
    if (e instanceof Anthropic.RateLimitError) throw new ErreurAnalyse("Service d'IA saturé : relancez l'analyse dans quelques minutes.");
    if (e instanceof Anthropic.APIConnectionTimeoutError) throw new ErreurAnalyse("Le service d'IA n'a pas répondu à temps : relancez l'analyse.");
    throw new ErreurAnalyse("Le service d'IA est indisponible : relancez l'analyse plus tard.");
  }
};

export interface EntreeAnalyse {
  texte: string; pages: string[]; prenom: string; nom: string; intitule: string; criteres: string[]; sha256: string; modele: string; llm: LlmFn; maintenant?: Date;
}

export async function produireAnalyse(e: EntreeAnalyse): Promise<{ resultat: ResultatIa; jetonsEntree: number; jetonsSortie: number; cout: number }> {
  const envoye = tronquerCv(minimiserCv(e.texte, e.prenom, e.nom));
  const rep = await e.llm({ modele: e.modele, systeme: PROMPT_SYSTEME, utilisateur: messageUtilisateur(e.intitule, e.criteres, envoye) });
  if (rep.arret === "refusal") throw new ErreurAnalyse("Le service d'IA a refusé d'analyser ce document.");
  if (rep.arret === "max_tokens") throw new ErreurAnalyse("Réponse du service d'IA incomplète : relancez l'analyse.");
  let brut: unknown;
  try { brut = JSON.parse(rep.texte); } catch { throw new ErreurAnalyse("Réponse du service d'IA illisible : relancez l'analyse."); }
  const v = validerSortie(brut);
  if (!v.ok) throw new ErreurAnalyse("Réponse du service d'IA hors format : relancez l'analyse.");
  const resultat = verifierSortie(v.valeur, e.criteres, envoye, e.pages, { model: e.modele, prompt_version: VERSION_PROMPT, source_sha256: e.sha256, generated_at: (e.maintenant ?? new Date()).toISOString() });
  return { resultat, jetonsEntree: rep.jetonsEntree, jetonsSortie: rep.jetonsSortie, cout: coutUsd(e.modele, rep.jetonsEntree, rep.jetonsSortie) };
}
