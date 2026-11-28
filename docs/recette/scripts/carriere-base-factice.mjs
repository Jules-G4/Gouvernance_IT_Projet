// Serveur FACTICE imitant quelques appels de la base (rpc car_*) : sert uniquement à rendre les pages du site carrière et à journaliser ce que le serveur web lui envoie.
// Ce n'est PAS la vraie base : aucun résultat obtenu avec lui ne prouve le comportement de Supabase (RLS, droits des fonctions, stockage).
// Usage (aucun secret, données fictives) :
//   1. node carriere-base-factice.mjs                       (écoute sur 127.0.0.1:9100 ; le port 9 est refusé par fetch)
//   2. next build avec NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:9100 (cette variable est figée à la compilation), puis next start avec
//      NEXT_PUBLIC_SUPABASE_ANON_KEY=fictive SUPABASE_SERVICE_ROLE_KEY=fictive CARRIERE_DEPOT_ACTIF=oui CARRIERE_RESPONSABLE="Organisation Fictive"
//      CARRIERE_EMAIL_RH=rh@example.org CARRIERE_HEBERGEUR_SITE="Hebergeur A" CARRIERE_HEBERGEUR_BASE="Hebergeur B" CARRIERE_REGION="Region X" CARRIERE_SECRET=<chaîne fictive longue> CARRIERE_DEMO=oui (D-124 : sept variables obligatoires)
//   3. node carriere-formulaire.js / carriere-contournements.js / carriere-affichage.js <URL> a1b2c3d4e5f60718293a4b5c6d7e8f90 ...
//   Le journal des appels reçus est lisible sur http://127.0.0.1:9100/__journal.
import http from "node:http";
import fs from "node:fs";
const REF = "a1b2c3d4e5f60718293a4b5c6d7e8f90";
const XSS = "Ligne1 <script>alert(1)</script> <img src=x onerror=alert(2)> {{7*7}} &amp;\nLigne2";
const offre = { reference: REF, intitule: "Chargé(e) de paie <b>gras</b>", service: "RH", contrat: "CDI", date_publication: "2026-12-14", date_cloture: "2027-01-29",
  description: XSS, profil: "Profil", competences: ["Paie", "<i>x</i>"],
  // champs INTERDITS que la base ne devrait jamais renvoyer : servent à vérifier la liste blanche côté serveur web
  id_manager: 1002, manager: "FRANCOIS Adrien", id: "uuid-interne", nb_candidatures: 4, niveau: "N3" };
const limites = {}; const cartes = []; const journal = [];
const lire = (req) => new Promise((r) => { let b = []; req.on("data", (c) => b.push(c)); req.on("end", () => r(Buffer.concat(b))); });
http.createServer(async (req, res) => {
  const corps = await lire(req); const url = req.url;
  const json = (o, s = 200) => { res.writeHead(s, { "content-type": "application/json" }); res.end(JSON.stringify(o)); };
  if (url === "/__journal") return json({ cartes, journal, limites });
  const m = url.match(/\/rest\/v1\/rpc\/(\w+)/);
  if (m) {
    const p = corps.length ? JSON.parse(corps.toString()) : {};
    journal.push({ fn: m[1], p: { ...p, p_message: p.p_message ? "[…]" : p.p_message } });
    if (m[1] === "car_offres_publiques") return json([offre]);
    if (m[1] === "car_offre_publique") return json(p.p_reference === REF ? offre : null);
    if (m[1] === "car_limite_ip") { limites[p.p_cle] = (limites[p.p_cle] ?? 0) + 1; return json(limites[p.p_cle] <= 5); }
    if (m[1] === "car_deposer") {
      if (p.p_reference !== REF) return json({ ok: false, code: "CAR_OFFRE_FERMEE" });
      if (cartes.some((c) => c.email === String(p.p_email).toLowerCase())) return json({ ok: false, code: "CAR_DOUBLON" });
      cartes.push({ email: String(p.p_email).toLowerCase(), nom: p.p_nom, cv: p.p_cv_chemin, cle: p.p_cle_email });
      return json({ ok: true, id: "c" + cartes.length, intitule: offre.intitule, enregistre_le: new Date().toISOString() });
    }
    return json({}, 404);
  }
  if (url.startsWith("/storage/v1/object/")) { journal.push({ fn: "upload", url, taille: corps.length }); return json({ Key: "x" }); }
  json({ message: "inconnu" }, 404);
}).listen(9100, "127.0.0.1");
