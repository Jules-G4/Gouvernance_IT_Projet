/**
 * D-373 : liste « Poste de référence » sans quasi-doublons (audit du 09/12) : « Chargé(e) de recrutement » et « Chargé de recrutement », « Assistante » et « Assistant »,
 * « (copie) » ignoré. Calcul pur : la clé ignore casse, accents, « (e) » et le « e » final d'un mot ; on garde la forme épicène « (e) » si elle existe, sinon la première.
 */
const sansAccent = (v: string) => v.normalize("NFD").replace(/[̀-ͯ]/g, "");

export function clePoste(nom: string): string {
  return sansAccent(nom).toLowerCase().replace(/\(copie\)/g, "").replace(/\((e|ere|trice|se)\)/g, "")
    .split(/\s+/).filter(Boolean).map((m) => (m.length > 4 && m.endsWith("e") ? m.slice(0, -1) : m)).join(" ");
}

export function dedoublonnerPostes(postes: readonly string[]): string[] {
  const m = new Map<string, string>();
  for (const brut of postes) {
    const p = brut.replace(/\s*\(copie\)\s*$/i, "").trim();
    if (!p) continue;
    const k = clePoste(p);
    const deja = m.get(k);
    if (!deja || (!/\(e\)/i.test(deja) && /\(e\)/i.test(p))) m.set(k, p);
  }
  return [...m.values()].sort((a, b) => a.localeCompare(b, "fr"));
}
