// Le « worker » de pdfjs-dist (chargé côté serveur par src/lib/recrutement/cv-texte.ts) n'a pas de déclaration de types : il n'exporte rien d'utile.
declare module "pdfjs-dist/legacy/build/pdf.worker.mjs";
