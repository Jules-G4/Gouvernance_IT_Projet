/**
 * Limitation des tentatives de connexion (SEC-05, D-464) : seuils, hachage des clés, repli en mémoire si la base est indisponible.
 */
import { beforeEach, describe, expect, it } from "vitest";
import { cleLimiteConnexion, LIMITE_CONNEXION, tentativeAutorisee, viderMemoireLimite, type ConsommateurDebit } from "@/lib/limite-connexion";

const T0 = 1_800_000_000_000;
beforeEach(() => viderMemoireLimite());

describe("Clés de limitation (SEC-05)", () => {
  it("hachées : ni l'e-mail ni l'adresse n'apparaissent, et la casse de l'e-mail est ignorée", () => {
    const a = cleLimiteConnexion("Jean.Dupont@x.fr", "203.0.113.7", { CARRIERE_SECRET: "s" });
    const b = cleLimiteConnexion("jean.dupont@x.fr", "203.0.113.7", { CARRIERE_SECRET: "s" });
    expect(a).toEqual(b);
    expect(JSON.stringify(a)).not.toMatch(/dupont|203\.0/i);
  });
  it("secret différent = clé différente", () => {
    expect(cleLimiteConnexion("a@x.fr", "1", { CARRIERE_SECRET: "s1" }).email).not.toBe(cleLimiteConnexion("a@x.fr", "1", { CARRIERE_SECRET: "s2" }).email);
  });
});

describe("Tentatives de connexion (repli en mémoire)", () => {
  it("la 11e tentative sur un même e-mail est refusée, même depuis des adresses différentes", async () => {
    for (let i = 1; i <= LIMITE_CONNEXION.parEmail; i++) expect(await tentativeAutorisee(null, cleLimiteConnexion("a@x.fr", `ip${i}`, { CARRIERE_SECRET: "s" }), T0)).toBe(true);
    expect(await tentativeAutorisee(null, cleLimiteConnexion("a@x.fr", "ip99", { CARRIERE_SECRET: "s" }), T0)).toBe(false);
  });
  it("la 31e tentative depuis une même adresse est refusée, même avec des e-mails différents", async () => {
    for (let i = 1; i <= LIMITE_CONNEXION.parAdresse; i++) expect(await tentativeAutorisee(null, cleLimiteConnexion(`u${i}@x.fr`, "ip1", { CARRIERE_SECRET: "s" }), T0)).toBe(true);
    expect(await tentativeAutorisee(null, cleLimiteConnexion("autre@x.fr", "ip1", { CARRIERE_SECRET: "s" }), T0)).toBe(false);
  });
  it("une nouvelle tranche de 10 minutes remet le compteur à zéro", async () => {
    const c = cleLimiteConnexion("a@x.fr", "ip1", { CARRIERE_SECRET: "s" });
    for (let i = 0; i < 12; i++) await tentativeAutorisee(null, c, T0);
    expect(await tentativeAutorisee(null, c, T0)).toBe(false);
    expect(await tentativeAutorisee(null, c, T0 + (LIMITE_CONNEXION.tranche + 1) * 1000)).toBe(true);
  });
});

describe("Compteur en base", () => {
  it("utilise le compteur de la base et transmet les seuils", async () => {
    const vus: [string, number, number][] = [];
    const base: ConsommateurDebit = async (k, max, s) => { vus.push([k.split(":")[0], max, s]); return true; };
    expect(await tentativeAutorisee(base, cleLimiteConnexion("a@x.fr", "ip1"), T0)).toBe(true);
    expect(vus).toEqual([["conn-email", 10, 600], ["conn-ip", 100, 600]]);
  });
  it("refus de la base = tentative refusée", async () => {
    expect(await tentativeAutorisee(async (k) => !k.startsWith("conn-email"), cleLimiteConnexion("a@x.fr", "ip1"), T0)).toBe(false);
  });
  it("base indisponible : repli en mémoire, pas de blocage", async () => {
    const panne: ConsommateurDebit = async () => { throw new Error("hors service"); };
    expect(await tentativeAutorisee(panne, cleLimiteConnexion("a@x.fr", "ip1"), T0)).toBe(true);
  });
});
