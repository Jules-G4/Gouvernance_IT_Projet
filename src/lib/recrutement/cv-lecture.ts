/**
 * Lecture du texte d'un CV PDF (RG-REC-54 ; avis docs/rgpd/analyse-cv.md ACV-S1 ; D-140). Fonction SANS accès aux données (testée dans
 * tests/cv-lecture.test.ts). Bibliothèque pdfjs-dist 6 (version fixée), côté serveur uniquement : aucun script contenu dans le PDF n'est exécuté
 * (pas de moteur JavaScript ni de formulaire XFA), polices non chargées ; délai maximal de 5 secondes ; 50 000 caractères au plus.
 */
import { MAX_CARACTERES_CV } from "./correspondance";

export const DELAI_LECTURE_MS = 5_000;

export type Lecture = { lisible: true; texte: string } | { lisible: false };

/** ACV-S1 : la lecture est abandonnée après `delaiMs` (résultat « illisible ») ; toute erreur donne aussi « illisible ». */
export async function avecDelai(lecture: () => Promise<Lecture>, delaiMs: number): Promise<Lecture> {
  let minuteur: ReturnType<typeof setTimeout> | undefined;
  const delai = new Promise<Lecture>((resolve) => { minuteur = setTimeout(() => resolve({ lisible: false }), delaiMs); });
  try {
    return await Promise.race([lecture(), delai]);
  } catch {
    return { lisible: false };
  } finally {
    if (minuteur) clearTimeout(minuteur);
  }
}

/** Lit le texte d'un PDF. Ne lève jamais d'erreur : un PDF illisible, scanné, chiffré ou trop lent donne { lisible: false }. */
export const lireTextePdf = (octets: Uint8Array, delaiMs = DELAI_LECTURE_MS): Promise<Lecture> => avecDelai(() => extraire(octets), delaiMs);

async function extraire(octets: Uint8Array): Promise<Lecture> {
  // Le « worker » de pdfjs est chargé explicitement : il s'exécute dans le même processus (aucun fichier à résoudre au moment de l'appel).
  await import("pdfjs-dist/legacy/build/pdf.worker.mjs");
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const tache = pdfjs.getDocument({
    data: new Uint8Array(octets), // copie : pdfjs détache le tampon reçu
    enableXfa: false, disableFontFace: true, useSystemFonts: false, isOffscreenCanvasSupported: false, stopAtErrors: false, verbosity: 0,
  });
  const doc = await tache.promise;
  try {
    let texte = "";
    for (let p = 1; p <= doc.numPages && texte.length < MAX_CARACTERES_CV; p++) {
      const page = await doc.getPage(p);
      const contenu = await page.getTextContent();
      for (const it of contenu.items) {
        if ("str" in it) texte += it.str + (it.hasEOL ? "\n" : " ");
      }
      texte += "\n";
    }
    texte = texte.slice(0, MAX_CARACTERES_CV);
    return /[\p{L}\p{N}]/u.test(texte) ? { lisible: true, texte } : { lisible: false };
  } finally {
    await tache.destroy();
  }
}
