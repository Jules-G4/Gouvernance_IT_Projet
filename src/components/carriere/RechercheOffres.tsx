"use client";
/**
 * SC-01 : liste des offres avec recherche par intitulé et deux filtres (service, type de contrat). Rendue d'abord par le serveur (lisible sans script).
 * Le filtre s'applique AU CLIC sur « Afficher les offres » (jamais au changement d'une liste : barrière d'accessibilité). Le mot recherché n'est jamais écrit
 * dans l'adresse ni conservé ; les deux filtres (valeurs d'une liste fermée) le sont (QU-CAR-04).
 */
import Link from "next/link";
import { useState } from "react";
import { Badge, Bouton, Carte, Champ, LienBouton, Selecteur } from "@/components/ui/base";
import { Icone } from "@/components/ui/Icone";
import { MSG_CAR } from "@/lib/carriere/messages";
import { dateFr } from "@/lib/carriere/regles";
import type { OffreListe } from "@/lib/carriere/service";
import { normaliserTexte } from "@/lib/recrutement/mots";
import s from "./carriere.module.css";

interface Props { offres: OffreListe[]; serviceInitial: string; contratInitial: string }

const nombre = (n: number, fin: string) => `${n} offre${n > 1 ? "s" : ""} ${fin}`;

export default function RechercheOffres({ offres, serviceInitial, contratInitial }: Props) {
  const services = [...new Set(offres.map((o) => o.service).filter((x): x is string => !!x))].sort((a, b) => a.localeCompare(b, "fr"));
  const contrats = [...new Set(offres.map((o) => o.contrat).filter((x): x is string => !!x))].sort((a, b) => a.localeCompare(b, "fr"));
  const [saisie, setSaisie] = useState({ mot: "", service: serviceInitial, contrat: contratInitial });
  const [appliques, setAppliques] = useState({ mot: "", service: serviceInitial, contrat: contratInitial });
  const mots = normaliserTexte(appliques.mot).split(" ").filter(Boolean);
  const visibles = offres.filter((o) =>
    (!appliques.service || o.service === appliques.service) && (!appliques.contrat || o.contrat === appliques.contrat) &&
    mots.every((m) => normaliserTexte(o.intitule).includes(m)));
  const actifs = [appliques.mot.trim(), appliques.service, appliques.contrat].filter(Boolean).length;
  const [annonce, setAnnonce] = useState("");

  function appliquer(e: React.FormEvent) {
    e.preventDefault();
    setAppliques(saisie);
    const n = offres.filter((o) => (!saisie.service || o.service === saisie.service) && (!saisie.contrat || o.contrat === saisie.contrat)
      && normaliserTexte(saisie.mot).split(" ").filter(Boolean).every((m) => normaliserTexte(o.intitule).includes(m))).length;
    setAnnonce(`${n > 1 ? `${n} offres correspondent` : `${n} offre correspond`} à votre recherche.`);
    const p = new URLSearchParams();
    if (saisie.service) p.set("service", saisie.service);
    if (saisie.contrat) p.set("contrat", saisie.contrat);
    window.history.replaceState(null, "", p.toString() ? `/carrieres?${p}` : "/carrieres");
  }
  function effacer() {
    setSaisie({ mot: "", service: "", contrat: "" });
    setAppliques({ mot: "", service: "", contrat: "" });
    setAnnonce("");
    window.history.replaceState(null, "", "/carrieres");
  }

  return (
    <>
      <div className={s.titre}>
        <h1>{MSG_CAR.TITRE_LISTE}</h1>
        <p className={s.sousTitre}>{offres.length === 0 ? "0 offre ouverte" : nombre(visibles.length, "ouverte" + (visibles.length > 1 ? "s" : ""))}</p>
      </div>
      {offres.length > 0 && (
        <form method="get" action="/carrieres" role="search" aria-label="Rechercher une offre" className={s.recherche} onSubmit={appliquer}>
          <details open>
            <summary>Rechercher et filtrer{actifs ? ` · ${actifs} filtre${actifs > 1 ? "s" : ""}` : ""}</summary>
            <div className={s.rechercheChamps}>
              <div className={s.rechercheMot}>
                {/* Sans attribut name : le mot ne voyage jamais dans l'adresse */}
                <Champ id="mot" type="search" libelle="Mot recherché" autoComplete="off" maxLength={50} placeholder="intitulé…" value={saisie.mot} onChange={(e) => setSaisie({ ...saisie, mot: e.target.value })} />
              </div>
              <Selecteur id="service" name="service" libelle="Service" value={saisie.service} onChange={(e) => setSaisie({ ...saisie, service: e.target.value })}>
                <option value="">Tous les services</option>
                {services.map((x) => <option key={x} value={x}>{x}</option>)}
              </Selecteur>
              <Selecteur id="contrat" name="contrat" libelle="Type de contrat" value={saisie.contrat} onChange={(e) => setSaisie({ ...saisie, contrat: e.target.value })}>
                <option value="">Tous les contrats</option>
                {contrats.map((x) => <option key={x} value={x}>{x}</option>)}
              </Selecteur>
            </div>
            <div className={s.rechercheActions}>
              <Bouton type="submit">Afficher les offres</Bouton>
              {actifs > 0 && <Bouton type="button" variante="discret" onClick={effacer}>{MSG_CAR.EFFACER_FILTRES}</Bouton>}
            </div>
          </details>
        </form>
      )}
      <p className="sr-only" role="status" aria-live="polite">{annonce}</p>
      <p className={s.information}><Icone nom="info" taille={20} /><span>{MSG_CAR.SALARIES}</span></p>
      {offres.length === 0 ? (
        <div className={s.vide}>
          <span className={s.pastille} aria-hidden="true"><Icone nom="info" taille={22} /></span>
          <h2>{MSG_CAR.AUCUNE_OFFRE}</h2>
          <p className={s.sousTitre}>{MSG_CAR.AUCUNE_OFFRE_2}</p>
        </div>
      ) : visibles.length === 0 ? (
        <div className={s.vide}>
          <span className={s.pastille} aria-hidden="true"><Icone nom="recherche" taille={22} /></span>
          <h2>{MSG_CAR.AUCUN_RESULTAT}</h2>
          <Bouton variante="secondaire" onClick={effacer}>{MSG_CAR.EFFACER_FILTRES}</Bouton>
        </div>
      ) : (
        <ul className={s.liste}>
          {visibles.map((o) => (
            <li key={o.reference}>
              <Carte as="article" className={s.offre}>
                <h2><Link href={`/carrieres/${o.reference}`} aria-label={`${o.intitule}${o.service ? `, service ${o.service}` : ""}${o.contrat ? `, ${o.contrat}` : ""}`}>{o.intitule}</Link></h2>
                <div className={s.badges}>
                  {o.service && <Badge statut="neutre">{o.service}</Badge>}
                  {o.contrat && <Badge statut="neutre">{o.contrat}</Badge>}
                </div>
                <p className={s.meta}>
                  {o.datePublication ? `Publiée le ${dateFr(o.datePublication)}` : ""}
                  {o.dateCloture ? ` · Candidature possible jusqu'au ${dateFr(o.dateCloture)} inclus` : ""}
                </p>
                <div className={s.offreAction}>
                  <LienBouton href={`/carrieres/${o.reference}`} variante="secondaire" aria-label={`Voir l'offre ${o.intitule}`}>Voir l'offre</LienBouton>
                </div>
              </Carte>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
