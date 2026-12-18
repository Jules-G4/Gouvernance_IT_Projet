"use client";
/**
 * D-248 (M4, R39 remplacés) : barre de recherche de candidats présente sur toutes les pages du module Recrutement (remplace l'onglet « Candidats »).
 * Le navigateur n'envoie que les mots (jamais dans l'adresse, RG-FIL-12) ; le serveur calcule le périmètre (RH : tout ; manager : ses offres) et renvoie
 * nom, offre et étape (jamais d'e-mail ni de téléphone). Un clic hors de la liste, ou Échap, la ferme.
 */
import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { actionRechercheCandidatures } from "@/app/(app)/recrutement/actions";
import { Badge } from "@/components/ui/base";
import type { LigneCandidature } from "@/lib/recrutement/filtre-candidatures";
import { lireMots, rangNom, surligner } from "@/lib/recrutement/mots";
import { dateFr } from "@/lib/recrutement/regles";
import s from "./recrutement.module.css";

const MIN = 2;
const MAX_AFFICHES = 8;

/** D-600 : texte avec le début des mots saisis surligné. */
function Surligne({ texte, mots }: { texte: string; mots: string[] }) {
  return <>{surligner(texte, mots).map((p, i) => (p.trouve ? <mark key={i} className={s.surlignage}>{p.texte}</mark> : <span key={i}>{p.texte}</span>))}</>;
}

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

  // D-600 : noms d'abord (préfixe du nom/prénom en tête), puis les correspondances par compétence, clairement séparées.
  const motsLus = useMemo(() => { const l = lireMots(mots); return l.ok ? l.mots : []; }, [mots]);
  const { parNom, parCompetence } = useMemo(() => {
    const avec = (lignes ?? []).map((l) => ({ l, r: rangNom(motsLus, l) }));
    const tri = (a: { l: LigneCandidature; r: number }, b: { l: LigneCandidature; r: number }) =>
      a.r - b.r || a.l.nom.localeCompare(b.l.nom, "fr", { sensitivity: "base" }) || a.l.prenom.localeCompare(b.l.prenom, "fr", { sensitivity: "base" });
    return { parNom: avec.filter((x) => x.r < 2).sort(tri).map((x) => x.l), parCompetence: avec.filter((x) => x.r === 2).sort(tri).map((x) => x.l) };
  }, [lignes, motsLus]);
  const visibles = useMemo(() => [...parNom, ...parCompetence].slice(0, MAX_AFFICHES), [parNom, parCompetence]);
  const [actif, setActif] = useState(-1);
  useEffect(() => { setActif(-1); }, [lignes]);
  const touches = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { setOuvert(false); return; }
    if (!visibles.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setOuvert(true); setActif((a) => (a + 1) % visibles.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActif((a) => (a <= 0 ? visibles.length - 1 : a - 1)); }
    else if (e.key === "Enter" && actif >= 0) { e.preventDefault(); racine.current?.querySelector<HTMLAnchorElement>(`[data-index="${actif}"]`)?.click(); }
  };
  const ligne = (l: LigneCandidature, i: number, parComp: boolean) => (
    <li key={l.id} className={s.ligneProposition} aria-selected={actif === i} data-actif={actif === i || undefined}>
      <Link href={`/recrutement/offres/${l.offreId}`} data-index={i} onClick={() => setOuvert(false)} className={s.cellulePrincipale}>
        <strong><Surligne texte={`${l.prenom} ${l.nom}`} mots={motsLus} /></strong>
        <span className={s.meta}>
          {parComp && l.competence ? <>compétence : <Surligne texte={l.competence} mots={motsLus} /> · </> : null}
          {l.numero ? `${l.numero} · ` : ""}{l.offre} · candidature du {dateFr(l.dateCandidature)}
        </span>
      </Link>
      <Badge statut="neutre" icone={null}>{l.etape}</Badge>
    </li>
  );
  const nNom = Math.min(parNom.length, MAX_AFFICHES);
  const panneau = ouvert && mots.trim().length >= MIN && (lignes !== null || message !== null);
  return (
    <div ref={racine} className={s.rechercheBarre} role="search" onKeyDown={touches}>
      <label htmlFor={`${id}-champ`} className={s.rechercheLibelle}>Rechercher un candidat</label>
      <input
        id={`${id}-champ`} type="search" className={s.rechercheChamp} autoComplete="off" value={mots}
        placeholder="Nom, prénom, compétence ou n° (CAN-…), dans toutes les offres"
        role="combobox" aria-expanded={panneau} aria-controls={`${id}-resultats`}
        onChange={(e) => { setMots(e.target.value); setOuvert(true); }} onFocus={() => setOuvert(true)}
      />
      {panneau && (
        <div id={`${id}-resultats`} className={s.rechercheResultats} role="region" aria-label="Résultats de la recherche" aria-live="polite">
          {message && <p className={s.meta}>{message}</p>}
          {lignes && lignes.length === 0 && <p className={s.meta}>Aucune candidature ne correspond.</p>}
          {visibles.length > 0 && (
            <>
              {nNom > 0 && <p className={s.rechercheGroupe}>Candidats</p>}
              {nNom > 0 && <ul className={s.listePropositions}>{visibles.slice(0, nNom).map((l, i) => ligne(l, i, false))}</ul>}
              {visibles.length > nNom && <p className={s.rechercheGroupe}>Par compétence</p>}
              {visibles.length > nNom && <ul className={s.listePropositions}>{visibles.slice(nNom).map((l, i) => ligne(l, nNom + i, true))}</ul>}
            </>
          )}
          {lignes && lignes.length > MAX_AFFICHES && <p className={s.meta}>{lignes.length - MAX_AFFICHES} autres résultats : précise ta recherche.</p>}
        </div>
      )}
    </div>
  );
}
