"use client";
/**
 * D-248 (M4, R39 remplacés) : barre de recherche de candidats présente sur toutes les pages du module Recrutement (remplace l'onglet « Candidats »).
 * Le navigateur n'envoie que les mots (jamais dans l'adresse, RG-FIL-12) ; le serveur calcule le périmètre (RH : tout ; manager : ses offres) et renvoie
 * nom, offre et étape (jamais d'e-mail ni de téléphone). Un clic hors de la liste, ou Échap, la ferme.
 */
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { actionRechercheCandidatures } from "@/app/(app)/recrutement/actions";
import { Badge } from "@/components/ui/base";
import type { LigneCandidature } from "@/lib/recrutement/filtre-candidatures";
import { dateFr } from "@/lib/recrutement/regles";
import s from "./recrutement.module.css";

const MIN = 2;
const MAX_AFFICHES = 8;

export default function RechercheCandidatsBarre() {
  const id = useId();
  const racine = useRef<HTMLDivElement>(null);
  const [mots, setMots] = useState("");
  const [lignes, setLignes] = useState<LigneCandidature[] | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [ouvert, setOuvert] = useState(false);

  useEffect(() => {
    const texte = mots.trim();
    if (texte.length < MIN) { setLignes(null); setMessage(null); return; }
    let actif = true;
    const t = setTimeout(async () => {
      try {
        const r = await actionRechercheCandidatures({ mots: texte.split(/\s+/).filter(Boolean) });
        if (!actif) return;
        if (r.statut === "ok") { setLignes(r.liste.lignes); setMessage(null); }
        else if (r.statut === "echec") { setLignes(null); setMessage(r.message); }
        else { setLignes(null); setMessage("Cette recherche n'est pas pour toi."); }
      } catch { if (actif) { setLignes(null); setMessage("Oups, la recherche n'a pas marché. Vérifie ta connexion."); } }
    }, 300);
    return () => { actif = false; clearTimeout(t); };
  }, [mots]);

  useEffect(() => {
    if (!ouvert) return;
    const dehors = (ev: PointerEvent) => { if (!racine.current || !(ev.target instanceof Node) || !racine.current.contains(ev.target)) setOuvert(false); };
    document.addEventListener("pointerdown", dehors);
    return () => document.removeEventListener("pointerdown", dehors);
  }, [ouvert]);

  const panneau = ouvert && mots.trim().length >= MIN && (lignes !== null || message !== null);
  return (
    <div ref={racine} className={s.rechercheBarre} role="search" onKeyDown={(e) => { if (e.key === "Escape") setOuvert(false); }}>
      <label htmlFor={`${id}-champ`} className={s.rechercheLibelle}>Rechercher un candidat</label>
      <input
        id={`${id}-champ`} type="search" className={s.rechercheChamp} autoComplete="off" value={mots}
        placeholder="Nom, compétence ou n° (CAN-…), dans toutes les offres"
        aria-expanded={panneau} aria-controls={`${id}-resultats`}
        onChange={(e) => { setMots(e.target.value); setOuvert(true); }} onFocus={() => setOuvert(true)}
      />
      {panneau && (
        <div id={`${id}-resultats`} className={s.rechercheResultats} role="region" aria-label="Résultats de la recherche" aria-live="polite">
          {message && <p className={s.meta}>{message}</p>}
          {lignes && lignes.length === 0 && <p className={s.meta}>Aucune candidature ne correspond.</p>}
          {lignes && lignes.length > 0 && (
            <ul className={s.listePropositions}>
              {lignes.slice(0, MAX_AFFICHES).map((l) => (
                <li key={l.id} className={s.ligneProposition}>
                  <Link href={`/recrutement/offres/${l.offreId}`} onClick={() => setOuvert(false)} className={s.cellulePrincipale}>
                    <strong>{l.prenom} {l.nom}</strong>
                    <span className={s.meta}>{l.numero ? `${l.numero} · ` : ""}{l.offre} · candidature du {dateFr(l.dateCandidature)}</span>
                  </Link>
                  <Badge statut="neutre" icone={null}>{l.etape}</Badge>
                </li>
              ))}
            </ul>
          )}
          {lignes && lignes.length > MAX_AFFICHES && <p className={s.meta}>{lignes.length - MAX_AFFICHES} autres résultats : précise ta recherche.</p>}
        </div>
      )}
    </div>
  );
}
