"use client";
/**
 * RB-02 / RB-03 : liste des offres. RH : toutes, avec actions ; autres rôles : offres Publiées en lecture seule (RG-REC-07).
 * RG-REC-52 (D-140) : côté RH, seules les offres Publiées s'affichent au départ ; brouillons et anciennes offres via le filtre de statut.
 * D-143 : même filtre pour le manager en vue manager (« Mes offres ») : Publiée par défaut, ses offres pourvues ou annulées via le filtre (jamais de brouillon).
 */
import ListeATraiter from "@/components/ui/ListeATraiter";
import { resumeEtapes, type TacheRecrutement } from "@/lib/recrutement/a-faire";
import FiltresOffres, { FILTRES_OFFRES_VIDES, type EtatFiltresOffres } from "./FiltresOffres";
import ListeAClore from "./ListeAClore";
import CooptationClient from "./CooptationClient";
import PostulerClient from "./PostulerClient";
import type { EtatBouton } from "@/lib/recrutement/interne";
import type { CandidatureAClore } from "@/lib/recrutement/cloture";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { depuisParametresOffres, versParametresOffres } from "@/lib/recrutement/filtres-offres-url";
import { ApercuLinkedin } from "./LinkedinClient";
import { actionAnnulerOffre, actionCandidaturesAClore, actionDupliquerOffre, actionPublierOffre, actionReprendreOffres, actionRouvrirOffre } from "@/app/(app)/recrutement/actions";
import MenuActions from "@/components/ui/MenuActions";
import { Badge, Banniere, Bouton, Carte, Champ, Choix, EnTetePage, EtatVide, LienBouton, MessageErreurChamp, Selecteur, type Statut } from "@/components/ui/base";
import { FenetreConfirmation, Toast } from "@/components/ui/interactifs";
import { NAVIGATION } from "@/lib/libelles";
import { correspondRecherche } from "@/lib/recherche";
import { numeroCorrespond } from "@/lib/recrutement/numeros";
import { dateFr, LIBELLE_STATUT, type StatutOffre } from "@/lib/recrutement/regles";
import type { OffreVue } from "@/lib/recrutement/offres";
import s from "./recrutement.module.css";

const STATUT: Record<StatutOffre, Statut> = { brouillon: "neutre", publiee: "succes", pourvue: "info", annulee: "erreur" };

/** `nouvelles` : nombre de candidatures du site carrière non consultées par la personne, par offre (jamais de nom) ; `doublons` : envois écartés comme doublons (RH seulement, nombre seul). */
export default function OffresClient({ offres, rh, moiId = null, filtreManager = false, vueCollaborateur = false, etatsPostuler = {}, nouvelles = {}, doublons = {}, taches = [] }: { offres: OffreVue[]; rh: boolean; moiId?: number | null; filtreManager?: boolean; vueCollaborateur?: boolean; etatsPostuler?: Record<string, EtatBouton>; nouvelles?: Record<string, number>; doublons?: Record<string, number>; /** D-238 : « À faire » du RH (calculé par le serveur). */ taches?: TacheRecrutement[] }) {
  const routeur = useRouter();
  const [filtre, setFiltre] = useState<"tous" | StatutOffre>(rh || filtreManager ? "publiee" : "tous");
  const [toast, setToast] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);
  const [confirmer, setConfirmer] = useState<{ genre: "annuler" | "publier" | "rouvrir"; offre: OffreVue; cartes: number; liste: CandidatureAClore[] | null } | null>(null);
  const [occupe, setOccupe] = useState(false);
  /** D-217 : reprise d'offres d'un RH inactif (une offre ou toutes celles qui sont visibles). */
  const [reprise, setReprise] = useState<{ ids: string[]; titre: string } | null>(null);
  const [relu, setRelu] = useState(false);
  const [erreurRelu, setErreurRelu] = useState(false);
  // D-205 (RH) : « Mes offres » (créées par la personne : modifiables) puis « Toutes les offres » (les autres : consultation seulement) ; filtres au format des autres écrans
  // D-347 : les filtres sont aussi dans l'adresse (rechargement, lien partagé, Retour)
  const defautFiltres: EtatFiltresOffres = { ...FILTRES_OFFRES_VIDES, statuts: rh ? ["publiee"] : [] };
  const paramsUrl = useSearchParams();
  // D-349 : offre tout juste enregistrée en brouillon : le bandeau propose de la publier tout de suite
  const [enregistree, setEnregistree] = useState<string | null>(() => paramsUrl.get("enregistree"));
  const [fr, setFr] = useState<EtatFiltresOffres>(() => depuisParametresOffres(new URLSearchParams(paramsUrl.toString()), defautFiltres));
  useEffect(() => {
    const q = versParametresOffres(fr, defautFiltres).toString();
    const cible = `${window.location.pathname}${q ? `?${q}` : ""}`;
    if (cible !== `${window.location.pathname}${window.location.search}`) window.history.replaceState(window.history.state, "", cible);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fr]); // le statut est préfiltré pour le RH seulement ; D-268 : recherche et filtres aussi en vue collaborateur
  // la recherche ignore les accents et les majuscules (« eleonore » trouve « Éléonore »), comme toutes les barres de recherche de l'application
  const mot = fr.recherche.trim();
  const passe = (o: OffreVue) =>
    (fr.statuts.length === 0 || fr.statuts.includes(o.statut)) && (fr.services.length === 0 || fr.services.includes(o.codeService ?? "")) &&
    (fr.managers.length === 0 || fr.managers.includes(o.managerNom ?? "")) && (fr.contrats.length === 0 || fr.contrats.includes(o.typeContrat ?? "")) && (fr.gestionnaires.length === 0 || fr.gestionnaires.includes(o.rhNom ?? "")) &&
    (!mot || correspondRecherche([o.intitule, o.numero, o.managerNom, o.rhNom, o.codeService, o.typeContrat, o.niveau, LIBELLE_STATUT[o.statut]], mot) || numeroCorrespond(o.numero, fr.recherche));
  const mesOffres = rh ? offres.filter((o) => o.mienne && passe(o)) : [];
  // D-365 : « Toutes les offres » (celles des autres) est repliée par défaut quand la personne a ses propres offres ; elle s'ouvre seule dès qu'une recherche ou un filtre est actif
  const [autresOuvert, setAutresOuvert] = useState<boolean | null>(null);
  const filtreActif = fr.recherche.trim() !== "" || fr.services.length + fr.managers.length + fr.contrats.length + fr.gestionnaires.length > 0 || fr.statuts.join() !== defautFiltres.statuts.join();
  const autresOffres = rh ? offres.filter((o) => !o.mienne && passe(o)) : [];
  const uniques = (v: (string | null)[]) => [...new Set(v.filter((x): x is string => !!x))].sort((x, y) => x.localeCompare(y, "fr"));
  const menusRh = [
    { cle: "statuts" as const, titre: "Statut", options: (Object.keys(LIBELLE_STATUT) as StatutOffre[]).map((k) => ({ code: k, libelle: LIBELLE_STATUT[k] })) },
    { cle: "services" as const, titre: "Service", options: uniques(offres.map((o) => o.codeService)).map((c) => ({ code: c, libelle: c })) },
    { cle: "managers" as const, titre: "Manager", options: uniques(offres.map((o) => o.managerNom)).map((c) => ({ code: c, libelle: c })) },
    { cle: "gestionnaires" as const, titre: "Gérée par", options: uniques(offres.map((o) => o.rhNom ?? null)).map((c) => ({ code: c, libelle: c })) },
    { cle: "contrats" as const, titre: "Contrat", options: uniques(offres.map((o) => o.typeContrat)).map((c) => ({ code: c, libelle: c })) },
  ];
  /** D-268 : en vue collaborateur, recherche libre et filtres Service, Manager, Contrat (les offres sont toutes publiées : pas de filtre de statut). */
  const menusCollab = menusRh.filter((m) => m.cle === "services" || m.cle === "managers" || m.cle === "contrats");
  const visibles = rh ? [] : offres.filter((o) => (filtre === "tous" || o.statut === filtre) && (!vueCollaborateur || passe(o)));

  async function demanderAnnulation(o: OffreVue) {
    let l: CandidatureAClore[] | null = null;
    try {
      const liste = await actionCandidaturesAClore(o.id);
      l = Array.isArray(liste) ? liste : null;
    } catch {
      l = null;
    }
    setConfirmer({ genre: "annuler", offre: o, cartes: l?.length ?? 0, liste: l });
  }
  /** D-176 : copie en brouillon (même une offre pourvue ou annulée), proposée à la modification. */
  async function dupliquer(o: OffreVue) {
    setOccupe(true);
    const r = await actionDupliquerOffre(o.id).catch(() => null);
    setOccupe(false);
    if (r && "statut" in r && r.statut === "ok") { routeur.push(`/recrutement/offres/${r.id}/modifier`); return; }
    setToast({ type: "erreur", texte: "Oups, la copie n'a pas été créée. Vérifie ta connexion, puis réessaie." });
  }
  async function validerReprise() {
    if (!reprise) return;
    setOccupe(true);
    const r = await actionReprendreOffres(reprise.ids).catch(() => null);
    setOccupe(false);
    setReprise(null);
    if (r && "statut" in r && r.statut === "ok") {
      setToast({ type: "succes", texte: r.reprises > 1 ? `${r.reprises} offres sont maintenant à toi.` : r.reprises === 1 ? "L'offre est maintenant à toi." : "Rien à reprendre : ces offres sont déjà gérées par une personne active." });
      routeur.refresh();
    } else setToast({ type: "erreur", texte: r && "message" in r && typeof r.message === "string" ? r.message : "Oups, la reprise n'a pas marché : rien n'a été modifié. Vérifie ta connexion, puis réessaie." });
  }
  async function valider() {
    if (!confirmer) return;
    // RG-CAR-03, QRC-15 : les textes de l'offre deviennent publics ; la case « J'ai relu » est exigée (et revérifiée par le serveur)
    if (confirmer.genre === "publier" && !relu) { setErreurRelu(true); return; }
    setOccupe(true);
    const { genre, offre } = confirmer;
    const r = genre === "publier" ? await actionPublierOffre(offre.id, relu) : genre === "rouvrir" ? await actionRouvrirOffre(offre.id) : await actionAnnulerOffre(offre.id);
    setOccupe(false);
    setConfirmer(null);
    setRelu(false);
    if ("statut" in r && r.statut === "ok") {
      const n = "cartesClose" in r ? Number(r.cartesClose) : 0;
      setToast({ type: "succes", texte: genre === "publier"
        ? `C'est publié ! L'offre « ${offre.intitule} » est visible de tous.`
        : genre === "rouvrir" ? `L'offre « ${offre.intitule} » est rouverte : elle est de nouveau publiée.`
        : `L'offre est annulée.${n ? ` ${n} candidature${n > 1 ? "s" : ""} en cours ${n > 1 ? "sont passées" : "est passée"} en « Refusé » (motif : poste pourvu ou offre annulée).` : ""}` });
      routeur.refresh();
    } else setToast({ type: "erreur", texte: "message" in r && typeof r.message === "string" ? r.message : "Oups, ça n'a pas marché : rien n'a été modifié. Vérifie ta connexion, puis réessaie." });
  }

  const rendreCarte = (o: OffreVue) => (
    <li key={o.id} id={o.id === offres.find((x) => passe(x))?.id ? "offre-premiere" : undefined}>
                <Carte as="article" className={s.offre}>
                  <div className={s.offreCorps}>
                    <div className={s.offreTitre}>
                      <h2><Link href={`/recrutement/offres/${o.id}`} className="lien-autonome">{o.intitule}</Link></h2>
                      <Badge statut={STATUT[o.statut]}>{LIBELLE_STATUT[o.statut]}</Badge>
                      {o.numero && <span className={s.meta} title="Numéro de l'offre">N° {o.numero}</span>}
                      {o.clotureDepassee && <Badge statut="attention">Clôture dépassée</Badge>}
                      {o.managerInactif && <Badge statut="erreur">Manager inactif : à réaffecter</Badge>}
                      {rh && o.rhInactif && <Badge statut="attention" icone="info">RH inactif : à reprendre</Badge>}
                      {(nouvelles[o.id] ?? 0) > 0 && <Badge statut="information" icone="info">{nouvelles[o.id]} nouvelle{nouvelles[o.id] > 1 ? "s" : ""} candidature{nouvelles[o.id] > 1 ? "s" : ""}</Badge>}
                    </div>
                    <p className={s.meta}>
                      {[[o.codeService, o.typeContrat, o.niveau].filter(Boolean).join(" · ") || "À compléter", o.managerNom ? `Manager : ${o.managerNom}` : "Manager à choisir",
                        o.datePublication ? `Publiée le ${dateFr(o.datePublication)}` : "Date renseignée à la publication", o.dateCloture ? `Clôture le ${dateFr(o.dateCloture)}` : ""].filter(Boolean).join(" · ")}
                    </p>
                    {(rh || o.candidatures !== null) && (
                      <p className={s.meta}>
                        {[rh ? `Gérée par : ${o.rhNom ?? "personne du service RH inconnue"}${o.mienne ? " · c'est toi" : ""}${o.rhInactif ? " · inactif" : ""}` : "",
                          o.candidatures !== null ? `${o.candidatures} candidature${o.candidatures > 1 ? "s" : ""} reçue${o.candidatures > 1 ? "s" : ""}${resumeEtapes(o.etapes) ? ` : ${resumeEtapes(o.etapes)}` : ""}` : "",
                          rh && (doublons[o.id] ?? 0) > 0 ? `${doublons[o.id]} envoi${doublons[o.id] > 1 ? "s" : ""} écarté${doublons[o.id] > 1 ? "s" : ""} comme doublon${doublons[o.id] > 1 ? "s" : ""}` : ""].filter(Boolean).join(" · ")}
                      </p>
                    )}
                  </div>
                  <div className={s.actions}>
                    {vueCollaborateur && o.statut === "publiee" && <CooptationClient offreId={o.id} intitule={o.intitule} />}
                    {vueCollaborateur && etatsPostuler[o.id] && <PostulerClient offreId={o.id} intitule={o.intitule} etat={etatsPostuler[o.id]} />}
                    <LienBouton href={`/recrutement/offres/${o.id}`} variante="secondaire" compact>{o.kanban ? "Ouvrir le tableau" : "Voir l'offre"}</LienBouton>
                    {rh && o.mienne && o.statut === "brouillon" && <Bouton compact onClick={() => setConfirmer({ genre: "publier", offre: o, cartes: 0, liste: [] })}>Publier</Bouton>}
                    {rh && o.rhInactif && <Bouton compact onClick={() => setReprise({ ids: [o.id], titre: `Reprendre « ${o.intitule} » ?` })}>Reprendre cette offre</Bouton>}
                    {rh && (
                      <MenuActions
                        libelle={`Plus d'actions pour ${o.intitule}`}
                        entrees={[
                          ...(o.mienne && (o.statut === "brouillon" || o.statut === "publiee") ? [{ libelle: "Modifier", href: `/recrutement/offres/${o.id}/modifier` }] : []),
                          { libelle: "Dupliquer", onSelect: () => dupliquer(o), disabled: occupe },
                          ...(o.mienne && (o.statut === "pourvue" || o.statut === "annulee") ? [{ libelle: "Rouvrir l'offre", onSelect: () => setConfirmer({ genre: "rouvrir", offre: o, cartes: 0, liste: [] }) }] : []),
                          ...(o.mienne && (o.statut === "brouillon" || o.statut === "publiee") ? [{ libelle: "Annuler l'offre", danger: true, onSelect: () => demanderAnnulation(o) }] : []),
                        ]}
                      />
                    )}
                  </div>
                </Carte>
              </li>
  );
  return (
    <div className={s.pile}>
      <EnTetePage titre={rh ? "Recrutement" : vueCollaborateur ? NAVIGATION.offresOuvertes : "Offres d'emploi"} actions={<>
          {filtreManager && (
            <Selecteur id="filtre-statut-offre" libelle="Filtrer par statut" largeur="auto" value={filtre} onChange={(e) => setFiltre(e.target.value as "tous" | StatutOffre)}>
              <option value="tous">Tous les statuts</option>
              {(Object.keys(LIBELLE_STATUT) as StatutOffre[]).filter((k) => rh || k !== "brouillon").map((k) => <option key={k} value={k}>{`${LIBELLE_STATUT[k]} (${offres.filter((o) => o.statut === k).length})`}</option>)}
            </Selecteur>
          )}
          {rh && <Bouton data-jules-cible="/recrutement/offres/nouvelle" onClick={() => routeur.push("/recrutement/offres/nouvelle")}>Nouvelle offre</Bouton>}
          {/* D-253 : une seule action principale ; D-160 : accès direct au site carrière public (nouvel onglet : c'est le site vu par les candidats) */}
          {rh && <MenuActions entrees={[{ libelle: "Modèles de grille", href: "/recrutement/modeles-grille" }, { libelle: "Voir le site carrière (public)", href: "/carrieres", externe: true }]} />}
          {vueCollaborateur && <LienBouton href="/recrutement/mes-candidatures" variante="secondaire">Mes candidatures</LienBouton>}
      </>} />
      {toast && <Toast type={toast.type} onFermer={() => setToast(null)}>{toast.texte}</Toast>}
      {(() => {
        const o = enregistree ? offres.find((x) => x.id === enregistree) : undefined;
        if (!rh || !o || o.statut !== "brouillon" || !o.mienne) return null;
        return (
          <Banniere statut="info">
            <p>« {o.intitule} » est enregistrée en brouillon : les candidats ne la voient pas encore.</p>
            <p>
              <Bouton compact onClick={() => { setEnregistree(null); setConfirmer({ genre: "publier", offre: o, cartes: 0, liste: [] }); }}>Publier maintenant</Bouton>{" "}
              <Bouton compact variante="discret" onClick={() => setEnregistree(null)}>Plus tard</Bouton>
            </p>
          </Banniere>
        );
      })()}
      {/* D-256 : « À faire » en tête du module (nombres seuls, calculés par le serveur) */}
      {rh && taches.length > 0 && (
        <ListeATraiter
          id="titre-a-faire" titre="À faire" total={taches.length} repliable
          lignes={taches.slice(0, 5).map((t) => ({ cle: t.cle, etiquette: { libelle: t.genre, statut: t.genre === "Clôture" ? "attention" : t.genre === "Refus" ? "erreur" : "information" }, titre: t.titre, detail: t.detail, nombre: t.nombre, href: t.href, action: t.action }))}
          note={taches.length > 5 ? `+ ${taches.length - 5} autre${taches.length - 5 > 1 ? "s" : ""} sur l'accueil.` : undefined}
        />
      )}
      {rh && offres.length > 0 && (
        <FiltresOffres etat={fr} onChange={setFr} menus={menusRh} cleDefaut={moiId !== null ? `offres-rh-${moiId}` : undefined}
          compte={`${mesOffres.length + autresOffres.length} offre${mesOffres.length + autresOffres.length > 1 ? "s" : ""} sur ${offres.length}`} />
      )}
      {vueCollaborateur && offres.length > 0 && (
        <FiltresOffres etat={fr} onChange={setFr} menus={menusCollab} cleDefaut={moiId !== null ? `offres-collab-${moiId}` : undefined}
          compte={`${visibles.length} offre${visibles.length > 1 ? "s" : ""} sur ${offres.length}`} />
      )}
      {offres.length === 0 ? (
        <EtatVide icone="info" titre={rh ? "Aucune offre pour le moment." : "Aucune offre active pour le moment."}>{rh ? "Crée la première avec « Nouvelle offre »." : "Reviens plus tard : les nouvelles offres apparaîtront ici."}</EtatVide>
      ) : rh ? (
        <>
          {offres.some((o) => o.rhInactif) && (
            <Banniere statut="attention" titre={`${offres.filter((o) => o.rhInactif).length} offre${offres.filter((o) => o.rhInactif).length > 1 ? "s" : ""} gérée${offres.filter((o) => o.rhInactif).length > 1 ? "s" : ""} par une personne RH inactive`}>
              <p>Personne ne peut les modifier tant qu'elles ne sont pas reprises.</p>
              <Bouton compact onClick={() => { const ids = offres.filter((o) => o.rhInactif).map((o) => o.id); setReprise({ ids, titre: ids.length > 1 ? `Reprendre ces ${ids.length} offres ?` : "Reprendre cette offre ?" }); }}>Reprendre {offres.filter((o) => o.rhInactif).length > 1 ? "toutes ces offres" : "cette offre"}</Bouton>
            </Banniere>
          )}
          <section aria-labelledby="titre-mes-offres" className={s.pile}>
            <h2 id="titre-mes-offres">Mes offres ({mesOffres.length})</h2>
            <p className="legende">Les offres que tu as créées : tu peux les modifier, les publier, les annuler ou les rouvrir.</p>
            {mesOffres.length === 0 ? <EtatVide discret titre="Aucune offre à toi avec ces filtres." /> : <ul className={s.cartesOffres}>{mesOffres.map((o) => rendreCarte(o))}</ul>}
          </section>
          <details className={s.groupeRepliable} open={autresOuvert ?? (mesOffres.length === 0 || filtreActif)} onToggle={(e) => setAutresOuvert((e.currentTarget as HTMLDetailsElement).open)}>
            <summary className={s.groupeResume}><h2 id="titre-toutes-offres">Toutes les offres ({autresOffres.length})</h2></summary>
            <section aria-labelledby="titre-toutes-offres" className={s.pile}>
              <p className="legende">Les offres des autres personnes du service RH : tu peux les consulter et les dupliquer, pas les modifier.</p>
              {autresOffres.length === 0 ? <EtatVide discret titre="Aucune autre offre avec ces filtres." /> : <ul className={s.cartesOffres}>{autresOffres.map((o) => rendreCarte(o))}</ul>}
            </section>
          </details>
        </>
      ) : visibles.length === 0 && vueCollaborateur ? (
        <EtatVide titre="Aucune offre ne correspond à ta recherche." action={<Bouton variante="secondaire" compact onClick={() => setFr(FILTRES_OFFRES_VIDES)}>Effacer la recherche et les filtres</Bouton>} />
      ) : visibles.length === 0 ? (
        <EtatVide titre={filtre === "publiee" ? "Aucune offre publiée pour le moment." : "Aucune offre ne correspond à ce filtre."} action={<Bouton variante="secondaire" compact onClick={() => setFiltre("tous")}>Voir toutes les offres</Bouton>}>{filtre === "publiee" ? (rh ? "Les brouillons et les anciennes offres restent accessibles avec le filtre de statut." : "Tes offres pourvues ou annulées restent accessibles avec le filtre de statut.") : undefined}</EtatVide>
      ) : (
        <ul className={s.cartesOffres}>
          {visibles.map((o) => rendreCarte(o))}
        </ul>
      )}
      {reprise && (
        <FenetreConfirmation titre={reprise.titre} libelleConfirmer="Reprendre" libelleAnnuler="Pas maintenant" onConfirmer={validerReprise} onAnnuler={() => setReprise(null)} enCours={occupe}>
          <p>{reprise.ids.length > 1 ? "Ces offres passent" : "Cette offre passe"} à toi : tu pourras {reprise.ids.length > 1 ? "les" : "la"} modifier, {reprise.ids.length > 1 ? "les" : "la"} publier ou {reprise.ids.length > 1 ? "les" : "la"} annuler. Les candidatures, les entretiens et les documents ne changent pas. L'action est tracée dans le journal.</p>
        </FenetreConfirmation>
      )}
      {confirmer && (
        <FenetreConfirmation
          titre={confirmer.genre === "publier" ? `Publier « ${confirmer.offre.intitule} » ?` : confirmer.genre === "rouvrir" ? `Rouvrir « ${confirmer.offre.intitule} » ?` : `Annuler « ${confirmer.offre.intitule} » ?`}
          libelleConfirmer={confirmer.genre === "publier" ? "Publier" : confirmer.genre === "rouvrir" ? "Rouvrir l'offre" : "Annuler l'offre"}
          libelleAnnuler={confirmer.genre === "publier" ? "Pas maintenant" : confirmer.genre === "rouvrir" ? "Laisser fermée" : "Garder l'offre"}
          danger={confirmer.genre === "annuler"}
          onConfirmer={valider} onAnnuler={() => { setConfirmer(null); setRelu(false); setErreurRelu(false); }} enCours={occupe}
        >
          {confirmer.genre === "publier"
            ? (
              <>
                <p>L'offre sera visible de tous les rôles. Elle ne pourra plus repasser en brouillon.</p>
                <Banniere statut="info"><p>Ces textes seront publics sur le site carrière. N'y écris aucun nom de personne, aucun numéro, aucune information interne.</p></Banniere>
                <ApercuLinkedin offreId={confirmer.offre.id} />
                <Choix checked={relu} onChange={(e) => { setRelu(e.target.checked); setErreurRelu(false); }} aria-describedby={erreurRelu ? "relu-erreur" : undefined}>J'ai relu : aucun nom de personne, aucun numéro, aucune donnée interne.</Choix>
                {erreurRelu && <MessageErreurChamp id="relu-erreur">Pour publier, coche d'abord cette case : les textes de l'offre seront lisibles par tout le monde.</MessageErreurChamp>}
              </>
            )
            : confirmer.genre === "rouvrir"
              ? <><p>L'offre repasse en « Publiée » et la date de clôture est effacée. Les candidatures déjà refusées ou intégrées ne changent pas. Pour repartir de zéro, utilise plutôt « Dupliquer ».</p></>
              : <><p>L'offre sera annulée. Tu pourras la rouvrir ou la dupliquer ensuite ; les candidatures refusées resteront refusées.</p><ListeAClore lignes={confirmer.liste} /></>}
        </FenetreConfirmation>
      )}
    </div>
  );
}
