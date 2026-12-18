/**
 * Outils communs des tests E2E : comptes de démo, connexion, garde d'écriture.
 * Un test E2E lit l'interface comme une utilisatrice : libellés visibles, rôles ARIA, titres. Jamais de classe CSS.
 */
import { expect, type Page } from "@playwright/test";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { URL_PRODUCTION } from "../../playwright.config";

/** Comptes de démonstration (README §2). Données fictives. */
export const COMPTES = {
  rh: { email: "i.lefevre@entreprise.fr", id: "1091", role: "RH_ADMIN" },
  manager: { email: "a.francois@entreprise.fr", id: "1002", role: "MANAGER" },
  collaborateur: { email: "c.fontaine@entreprise.fr", id: "1004", role: "COLLABORATEUR", nom: "FONTAINE" },
  /** Manager N+2 (ligne hiérarchique, D-006) ; pour le site carrière : manager NON rattaché aux offres de 1002 (plan site carrière §2). */
  managerN2: { email: "f.perrin@entreprise.fr", id: "1094", role: "MANAGER" },
} as const;
export type Compte = keyof typeof COMPTES;

/** Texte unique de la page « Accès refusé » (même page quelle que soit l'adresse refusée, P-07). */
export const TITRE_ACCES_REFUSE = "Oups, cette page n'est pas pour toi.";

function motDePasse(): string {
  const mdp = process.env.E2E_MOT_DE_PASSE;
  if (!mdp) throw new Error("E2E_MOT_DE_PASSE manquant : renseigner le mot de passe commun des comptes de démo (README §2).");
  return mdp;
}

/**
 * Réutilisation de session (facultative) : avec E2E_SESSIONS_DIR, la première connexion d'un rôle est enregistrée puis réutilisée par les tests suivants.
 * Évite la rafale de connexions qui déclenche la protection « Trop de tentatives de connexion » (comportement voulu de l'application).
 */
async function reprendreSession(page: Page, compte: Compte): Promise<boolean> {
  const dossier = process.env.E2E_SESSIONS_DIR;
  const fichier = dossier ? `${dossier}/${compte}.json` : "";
  if (!fichier || !existsSync(fichier)) return false;
  try {
    await page.context().addCookies(JSON.parse(readFileSync(fichier, "utf8")).cookies);
    await page.goto("/");
    return !/\/connexion/.test(new URL(page.url()).pathname);
  } catch {
    return false;
  }
}
async function garderSession(page: Page, compte: Compte): Promise<void> {
  const dossier = process.env.E2E_SESSIONS_DIR;
  if (!dossier) return;
  mkdirSync(dossier, { recursive: true });
  writeFileSync(`${dossier}/${compte}.json`, JSON.stringify(await page.context().storageState()));
}

/** Connexion par le vrai formulaire ; attend d'avoir quitté /connexion. */
export async function seConnecter(page: Page, compte: Compte): Promise<void> {
  if (await reprendreSession(page, compte)) return;
  // Une connexion qui reste sur /connexion (rafale de connexions du même compte) est retentée une fois après une courte attente
  for (let essai = 0; essai < 2; essai++) {
    await page.goto("/connexion");
    await page.getByLabel("E-mail professionnel").fill(COMPTES[compte].email);
    await page.locator("#motDePasse").fill(motDePasse());
    await page.getByRole("button", { name: "Se connecter" }).click();
    const parti = await page.waitForURL((u) => !/\/connexion/.test(u.pathname), { timeout: 12_000 }).then(() => true, () => false);
    if (parti) {
      await garderSession(page, compte);
      return;
    }
    await page.waitForTimeout(3000);
  }
  await expect(page).not.toHaveURL(/\/connexion/);
}

/** Vérifie que la page affichée est « Accès refusé » (contrôle serveur, CDC §5.1). */
export async function attendreAccesRefuse(page: Page): Promise<void> {
  try {
    await expect(page.getByRole("heading", { level: 1, name: TITRE_ACCES_REFUSE })).toBeVisible();
  } catch (e) {
    // diagnostic : ce que la page affiche à la place (adresse, premiers mots), sans donnée de session
    const corps = (await page.locator("body").innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 200);
    throw new Error(`Accès refusé attendu, obtenu : ${new URL(page.url()).pathname} « ${corps} »\n${String(e)}`);
  }
}

/**
 * Les scénarios qui écrivent en base ne tournent que si E2E_ECRITURE=1 ET si la cible n'est pas la production.
 * Raison : la base de production porte les données de démonstration de la soutenance (CDC §15.2).
 */
export function ecritureAutorisee(baseURL: string | undefined): boolean {
  return process.env.E2E_ECRITURE === "1" && !!baseURL && !baseURL.startsWith(URL_PRODUCTION);
}
