"use client";
/**
 * RB-04 : créer ou modifier une offre (RG-REC-01, 05, 06). Les valeurs saisies sont conservées après une erreur.
 * D-157 : bandeau « Ces textes seront publics… » retiré du formulaire (la case « J'ai relu » reste) ; compétences par référentiel (RG-REC-54).
 */
import { dedoublonnerPostes } from "@/lib/recrutement/postes-regles";
import ChoixPersonne from "@/components/ui/ChoixPersonne";
import { DOMAINES } from "@/lib/recrutement/vivier-regles";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { actionEnregistrerCanauxOffre, actionEnregistrerCddOffre, actionEnregistrerCoutOffre, actionEnregistrerFourchetteOffre, actionAjouterPosteReference, actionSupprimerPosteReference, actionEnregistrerOffre, actionEnregistrerParcoursOffre, actionPreRemplirOffre, actionPublierOffre } from "@/app/(app)/recrutement/actions";
import { FenetreConfirmation } from "@/components/ui/interactifs";
import { Banniere, Bouton, Champ, Choix, LienBouton, MessageErreurChamp, Selecteur, ZoneTexte } from "@/components/ui/base";
import { CODES_SERVICE, NIVEAUX, TYPES_CONTRAT } from "@/lib/recrutement/regles";
import type { OffreVue, PersonneChoix } from "@/lib/recrutement/offres";
import { CANAUX, CANAUX_PAR_DEFAUT, normaliserCanaux } from "@/lib/recrutement/canaux-regles";
import EditeurParcours from "./EditeurParcours";
import { messageSmic } from "@/lib/recrutement/smic";
import { changerPeriode, versMensuel, type PeriodeSalaire } from "@/lib/recrutement/periode-salaire";
import { PARCOURS_DEFAUT, validerParcours } from "@/lib/recrutement/parcours-regles";
import ChoixCompetences from "./ChoixCompetences";
import ChampsCdd, { type ValeursChampsCdd } from "./ChampsCdd";
import type { CddVue } from "@/lib/recrutement/demandes";
import EditeurQuestions, { type QuestionBrouillon } from "./EditeurQuestions";
import type { QuestionOffre } from "@/lib/recrutement/questions-offre";
import { dateDuJourParis } from "@/lib/import/outils";
import { ajouterJours } from "@/lib/absences/calendrier";
import { publierEtatOffre } from "@/lib/assistant/etat-offre";
import s from "./recrutement.module.css";

interface Props {
  offre: OffreVue | null;
  /** D-251 : demande de recrutement d'origine (lien « Voir la demande »). */
  demandeId?: string | null;
  managers: PersonneChoix[];
  postes: string[];
  /** D-402 : poste qui se libère (bouton du dossier de départ) : valeurs de départ, relues et corrigées par la RH. */
  posteLibere?: { intitule: string; codeService: string | null; typeContrat: string | null; niveau: string | null; idManager: number | null } | null;
  /** D-204 : questions déjà définies (modification d'une offre). */
  questions?: QuestionOffre[];
  /** D-420 : fourchette de salaire brut mensuel (RH, interne). */
  fourchette?: { min: number | null; max: number | null };
  /** D-490 : canaux de diffusion déjà choisis (modification d'une offre). */
  canaux?: string[];
  /** D-491 : parcours d'entretiens de l'offre (modification) et parcours mémorisés par type de contrat. */
  parcours?: string[] | null;
  parcoursContrats?: Record<string, string[]>;
  /** Coût de diffusion déjà enregistré (D-630 : se modifie ici, « Gérer l'offre » ouvre ce formulaire). */
  coutInitial?: number | null;
  /** D-327, D-422 : motif légal du CDD, saisi dans le formulaire (juste après le type de contrat) et visible pour un CDD seulement. */
  cdd?: CddVue | null;
  /** D-428 : salariés proposables comme « salarié remplacé » (RH : tous les actifs). */
  salaries?: { id: number; libelle: string }[];
  /** Date de clôture : seule modification possible hors brouillon avec les autres champs (RG-REC-03 pt 4). */
}

/** D-349 : date de clôture proposée (aujourd'hui + 30 jours, heure de Paris), modifiable. */
const cloturePropose = () => ajouterJours(dateDuJourParis(), 30);

export default function FormulaireOffre({ offre, managers, postes, questions = [], demandeId = null, posteLibere = null, fourchette, cdd = null, salaries = [], canaux = CANAUX_PAR_DEFAUT, parcours = null, parcoursContrats = {}, coutInitial = null }: Props) {
  const routeur = useRouter();
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [global, setGlobal] = useState<string | null>(null);
  const [avert, setAvert] = useState<string[]>([]);
  const [occupe, setOccupe] = useState(false);
  const [relu, setRelu] = useState(false);
  const [canauxChoisis, setCanauxChoisis] = useState<string[]>(normaliserCanaux(canaux)); // D-490 (RG-REC-160)
  const [etapes, setEtapes] = useState<string[]>(parcours ?? parcoursContrats[offre?.typeContrat ?? ""] ?? [...PARCOURS_DEFAUT]); // D-491 (RG-REC-161)
  const [etapesModifiees, setEtapesModifiees] = useState(parcours !== null);
  const [memoParcours, setMemoParcours] = useState(false);
  const [cout, setCout] = useState(coutInitial === null ? "" : String(coutInitial).replace(".", ",")); // D-404 : coût de diffusion saisi à la publication
  const [salMin, setSalMin] = useState(fourchette?.min != null ? String(fourchette.min).replace(".", ",") : ""); // D-420 (RG-REC-151)
  // D-560 : le stockage reste en brut mensuel ; l'annuel est converti à l'envoi
  const [periode, setPeriode] = useState<PeriodeSalaire>("mensuel");
  // D-561 : création / modification en 2 pages (1. l'offre ; 2. coûts, parcours, diffusion) ; toutes les saisies restent montées (masquées), rien ne se perd entre les pages
  const [page, setPage] = useState<1 | 2>(1);
  const [erreurPage, setErreurPage] = useState<string | null>(null);
  const [salMax, setSalMax] = useState(fourchette?.max != null ? String(fourchette.max).replace(".", ",") : "");
  const [vCdd, setVCdd] = useState<ValeursChampsCdd>({ cddMotif: cdd?.motif ?? "", cddDateDebut: cdd?.dateDebut ?? "", cddDateFin: cdd?.dateFin ?? "", cddSalarie: cdd?.salarieId != null ? String(cdd.salarieId) : "", cddPrecision: cdd?.precision ?? "" });
  const [erreurRelu, setErreurRelu] = useState(false);
  const resume = useRef<HTMLDivElement>(null);
  const [v, setV] = useState({
    intitule: offre?.intitule ?? posteLibere?.intitule ?? "", codeService: offre?.codeService ?? (posteLibere?.codeService && (CODES_SERVICE as readonly string[]).includes(posteLibere.codeService) ? posteLibere.codeService : ""),
    typeContrat: offre?.typeContrat ?? (posteLibere?.typeContrat && (TYPES_CONTRAT as readonly string[]).includes(posteLibere.typeContrat) ? posteLibere.typeContrat : ""), niveau: offre?.niveau ?? (posteLibere?.niveau && (NIVEAUX as readonly string[]).includes(posteLibere.niveau) ? posteLibere.niveau : ""),
    description: offre?.description ?? "", profil: offre?.profil ?? "", competences: (offre?.competences ?? []).join(", "),
    posteReference: offre?.posteReference ?? "", idManager: "", dateCloture: offre?.dateCloture ?? (offre && offre.statut !== "brouillon" ? "" : cloturePropose()), // D-349 : proposition à +30 jours pour une nouvelle offre, une copie ou un brouillon sans date
  });
  const [qs, setQs] = useState<QuestionBrouillon[]>(questions.map((q) => ({ libelle: q.libelle, genre: q.genre, options: [...q.options], obligatoire: q.obligatoire, attendue: q.attendue ?? "" })));
  const [prerempli, setPrerempli] = useState<string | null>(null);
  const [listePostes, setListePostes] = useState<string[]>(postes); // postes de référence : liste du serveur + ajouts de la RH
  const [ajoutPoste, setAjoutPoste] = useState<string | null>(null); // null = zone d'ajout fermée
  const [erreurAjout, setErreurAjout] = useState<string | null>(null);
  async function ajouterPoste() {
    setErreurAjout(null);
    try {
      const r = await actionAjouterPosteReference(ajoutPoste ?? "");
      if (r.statut === "ok") { setListePostes(r.postes); maj("posteReference", r.intitule); setAjoutPoste(null); void preRemplir(r.intitule); }
      else setErreurAjout(("champs" in r && r.champs && typeof r.champs === "object" ? Object.values(r.champs as Record<string, string>)[0] : null) ?? "Je n'ai pas pu ajouter ce poste. Réessaie.");
    } catch { setErreurAjout("Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie."); }
  }
  const [confirmerSuppr, setConfirmerSuppr] = useState(false);
  async function supprimerPoste() {
    const p = v.posteReference;
    setConfirmerSuppr(false);
    setErreurAjout(null);
    try {
      const r = await actionSupprimerPosteReference(p);
      if (r.statut === "ok") {
        setListePostes(r.postes);
        if (!r.encoreProposee) maj("posteReference", "");
        setPrerempli(r.encoreProposee ? `« ${p} » est retiré de ta liste, mais reste proposé car des collaborateurs ou des offres portent cet intitulé. Les offres existantes ne changent pas.` : `« ${p} » est supprimé de la liste. Les offres existantes ne changent pas.`);
      } else setErreurAjout(("champs" in r && r.champs && typeof r.champs === "object" ? Object.values(r.champs as Record<string, string>)[0] : null) ?? "Je n'ai pas pu supprimer ce poste. Réessaie.");
    } catch { setErreurAjout("Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie."); }
  }
  const [manager, setManager] = useState<string>(offre?.idManager && managers.some((m) => m.id === offre.idManager) ? String(offre.idManager) : posteLibere?.idManager && managers.some((m) => m.id === posteLibere.idManager) ? String(posteLibere.idManager) : "");
  const maj = (k: keyof typeof v, val: string) => setV((x) => ({ ...x, [k]: val }));

  /** D-211 : reprend les informations du poste choisi dans les champs encore VIDES (rien n'est écrasé). */
  async function preRemplir(poste: string) {
    setPrerempli(null);
    try {
      const r = await actionPreRemplirOffre(poste);
      if (!("statut" in r) || r.statut !== "ok" || !("modele" in r)) return;
      const m = r.modele;
      setV((x) => ({
        ...x, intitule: x.intitule || m.intitule, codeService: x.codeService || m.codeService || "", niveau: x.niveau || m.niveau || "", typeContrat: x.typeContrat || m.typeContrat || "",
        competences: x.competences || m.competences.join(", "), description: x.description || m.description || "", profil: x.profil || m.profil || "",
      }));
      setManager((x) => x || (m.idManager !== null && managers.some((g) => g.id === m.idManager) ? String(m.idManager) : ""));
      setQs((x) => (x.length ? x : m.questions.map((q) => ({ libelle: q.libelle, genre: q.genre, options: [...q.options], obligatoire: q.obligatoire, attendue: q.attendue ?? "" }))));
      setPrerempli(`L'offre est pré-remplie à partir de « ${poste} » : relis et modifie ce qui change.`);
    } catch { /* aide seulement : en cas d'échec, la saisie reste libre */ }
  }

  // D-402 : poste qui se libère : on complète les champs vides (description, profil, compétences, questions) avec le modèle du poste, une seule fois
  useEffect(() => { if (posteLibere?.intitule) void preRemplir(posteLibere.intitule); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function envoyer(publier: boolean) {
    // RG-CAR-03, QRC-15 : publier rend les textes publics ; la case « J'ai relu » est exigée (et revérifiée par le serveur)
    if (publier && !relu) { setErreurRelu(true); return; }
    setOccupe(true);
    setGlobal(null);
    setErreurs({});
    const r = await actionEnregistrerOffre(offre?.id ?? null, { ...v, idManager: manager, questions: qs.map((q) => ({ libelle: q.libelle, genre: q.genre, options: q.options, obligatoire: q.obligatoire, attendue: q.attendue || null })) });
    if (!("statut" in r) || r.statut === "session") { setOccupe(false); window.location.assign("/connexion"); return; }
    if (r.statut === "erreur" || r.statut === "refuse") { setOccupe(false); setGlobal("Oups, ça n'a pas marché : rien n'a été modifié. Vérifie ta connexion, puis réessaie."); return; }
    if (r.statut === "echec") {
      setOccupe(false);
      setErreurs(r.champs ?? {});
      setGlobal(r.message);
      if (Object.keys(r.champs ?? {}).some((k) => k !== "parcours" && k !== "salaireMin")) setPage(1); // D-561 : l'erreur est sur la page de l'offre
      resume.current?.focus();
      return;
    }
    setAvert(r.avertissements);
    if (publier) {
      const p = await actionPublierOffre(r.id, relu);
      if (!("statut" in p) || p.statut !== "ok") {
        setOccupe(false);
        setGlobal("message" in p && typeof p.message === "string" ? p.message : "Oups, ça n'a pas marché.");
        if (offre === null) routeur.replace(`/recrutement/offres/${r.id}/modifier`);
        return;
      }
    }
    // D-422 : motif légal du CDD (même formulaire) ; en cas d'échec, l'offre est enregistrée et la personne reste sur le formulaire pour corriger
    if (v.typeContrat === "CDD") {
      const c = await actionEnregistrerCddOffre(r.id, { ...vCdd }).catch(() => null);
      if (!c || !("statut" in c) || c.statut !== "ok") {
        setOccupe(false);
        if (offre === null) { routeur.replace(`/recrutement/offres/${r.id}/modifier`); return; }
        setErreurs(c && "statut" in c && c.statut === "echec" ? c.champs ?? {} : {});
        setGlobal(c && "statut" in c && c.statut === "echec" && c.message ? c.message : "L'offre est enregistrée, mais le motif du CDD ne l'est pas : vérifie-le, puis réessaie.");
        resume.current?.focus();
        return;
      }
    }
    // D-420 (RG-REC-151) : fourchette de salaire (interne) ; en cas d'échec, l'offre est enregistrée et la fourchette se corrige depuis « Modifier »
    if (salMin.trim() || salMax.trim() || fourchette?.min != null || fourchette?.max != null) {
      const f = await actionEnregistrerFourchetteOffre(r.id, versMensuel(salMin, periode), versMensuel(salMax, periode)).catch(() => null);
      if (!f || !("statut" in f) || f.statut !== "ok") { setOccupe(false); setGlobal("L'offre est enregistrée, mais la fourchette de salaire ne l'est pas : saisis des montants bruts en euros (le minimum ne dépasse pas le maximum), puis réessaie."); setErreurs({ salaireMin: " " }); if (offre === null) routeur.replace(`/recrutement/offres/${r.id}/modifier`); return; }
    }
    // D-491 : parcours d'entretiens (jumelé au type de contrat si demandé) ; erreur de saisie : la personne reste sur le formulaire
    {
      const v = validerParcours(etapes);
      if (!v.ok) { setOccupe(false); setErreurs({ parcours: "Définis de 1 à 5 entretiens nommés, sans doublon." }); setGlobal("L'offre est enregistrée, mais le parcours d'entretiens est à corriger."); if (offre === null) routeur.replace(`/recrutement/offres/${r.id}/modifier`); return; }
      const c = await actionEnregistrerParcoursOffre(r.id, v.etapes, memoParcours).catch(() => null);
      if (!c || !("statut" in c) || c.statut !== "ok") { setOccupe(false); setGlobal(c && "statut" in c && c.statut === "echec" ? c.message : "L'offre est enregistrée, mais le parcours d'entretiens ne l'est pas : réessaie."); if (offre === null) routeur.replace(`/recrutement/offres/${r.id}/modifier`); return; }
    }
    // D-490 : canaux de diffusion (information de suivi) ; en cas d'échec, l'offre est enregistrée et les canaux se corrigent depuis « Modifier »
    {
      const c = await actionEnregistrerCanauxOffre(r.id, canauxChoisis).catch(() => null);
      if (!c || !("statut" in c) || c.statut !== "ok") { setOccupe(false); setGlobal("L'offre est enregistrée, mais les canaux de diffusion ne le sont pas : réessaie."); if (offre === null) routeur.replace(`/recrutement/offres/${r.id}/modifier`); return; }
    }
    // D-404 : coût de diffusion saisi au moment de publier (facultatif) ; en cas d'échec, l'offre est publiée et le coût se renseigne depuis sa page
    if ((publier && cout.trim()) || (offre !== null && cout.trim() !== (coutInitial === null ? "" : String(coutInitial).replace(".", ",")))) {
      const c = await actionEnregistrerCoutOffre(r.id, cout).catch(() => null);
      if (!c || !("statut" in c) || c.statut !== "ok") { routeur.push(`/recrutement/offres/${r.id}`); routeur.refresh(); return; }
    }
    // D-349 : un brouillon enregistré propose « Publier maintenant » sur la liste (bandeau)
    routeur.push(publier ? "/recrutement" : offre ? `/recrutement/offres/${r.id}` : `/recrutement?enregistree=${r.id}`);
    routeur.refresh();
  }

  // D-640 : Jules (panneau « Remplis les champs ») sait quand l'offre est complète ; trois indicateurs seulement, aucune valeur
  const aIntitule = v.intitule.trim() !== "";
  const aCompetences = v.competences.split(",").some((c) => c.trim() !== "");
  useEffect(() => { publierEtatOffre({ page, intitule: aIntitule, competences: aCompetences, relu }); }, [page, aIntitule, aCompetences, relu]);
  useEffect(() => () => publierEtatOffre(null), []);

  function suivant() {
    if (!v.intitule.trim()) { setErreurPage("Saisis l'intitulé du poste avant de passer à la page suivante."); document.getElementById("intitule")?.focus(); return; }
    setErreurPage(null); setPage(2); window.scrollTo(0, 0);
  }
  const libelleOffre = (m: PersonneChoix) => `${m.prenom} ${m.nom} (${m.service})`;
  return (
    <form className={s.formulaire} onSubmit={(e) => { e.preventDefault(); if (page === 1) suivant(); else envoyer(false); }} noValidate>
      <h1>{offre ? "Modifier l'offre" : "Nouvelle offre"}</h1>
      {demandeId && <p><LienBouton compact variante="secondaire" href={`/recrutement/demandes#demande-${demandeId}`}>Voir la demande du manager</LienBouton></p>}
      {demandeId && offre?.statut === "brouillon" && <Banniere statut="info"><p>Le manager a rédigé une partie de l'offre (description, profil, compétences, questions). Relis : garde, modifie ou retire chaque élément, puis publie.</p></Banniere>}
      {global && (
        <Banniere ref={resume} tabIndex={-1} statut="erreur">
          <p>{global}</p>
          {Object.keys(erreurs).length > 0 && <ul>{Object.entries(erreurs).map(([k, m]) => <li key={k}>{m}</li>)}</ul>}
        </Banniere>
      )}
      {avert.map((a) => <Banniere key={a} statut="attention"><p>{a}</p></Banniere>)}
      <ol className={s.etapesFormulaire} aria-label="Étapes de l'offre">
        <li aria-current={page === 1 ? "step" : undefined} data-actif={page === 1 ? "oui" : "non"}><span>1</span> L&apos;offre</li>
        <li aria-current={page === 2 ? "step" : undefined} data-actif={page === 2 ? "oui" : "non"}><span>2</span> Kanban, coûts et diffusion</li>
      </ol>
      {erreurPage && <Banniere statut="erreur" role="alert"><p>{erreurPage}</p></Banniere>}
      <div hidden={page !== 1} className={s.pageFormulaire}>
      <section className={s.blocFiche} aria-labelledby="h-poste-ref">
        <h2 id="h-poste-ref">Partir d'un poste existant (facultatif)</h2>
        <Selecteur id="poste" libelle="Poste de référence : pré-remplit l'offre" value={v.posteReference} onChange={(e) => { maj("posteReference", e.target.value); if (e.target.value) void preRemplir(e.target.value); }} erreur={erreurs.posteReference}>
          <option value="">Aucun (partir de zéro)</option>
          {dedoublonnerPostes(listePostes).map((p) => <option key={p} value={p}>{p}</option>)}
          {v.posteReference && !listePostes.includes(v.posteReference) && <option value={v.posteReference}>{v.posteReference}</option>}
        </Selecteur>
        {ajoutPoste === null ? (
          <>
            <p>
              <Bouton type="button" variante="secondaire" compact onClick={() => setAjoutPoste("")}>Ajouter un poste de référence</Bouton>{" "}
              <Bouton type="button" variante="secondaire" compact disabled={!v.posteReference} aria-describedby="aide-suppr-poste" onClick={() => setConfirmerSuppr(true)}>Supprimer un poste de référence</Bouton>
            </p>
            <p id="aide-suppr-poste" className="legende">{v.posteReference ? "Le poste disparaît de la liste (même s'il vient d'une offre ou d'un collaborateur) ; les offres existantes ne changent pas." : "Pour supprimer un poste, choisis-le d'abord dans la liste ci-dessus."}</p>
          </>
        ) : (
          <div className={s.grille2}>
            <Champ id="poste-nouveau" libelle="Intitulé du nouveau poste" value={ajoutPoste} maxLength={120} onChange={(e) => setAjoutPoste(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void ajouterPoste(); } }} erreur={erreurAjout ?? undefined} />
            <div className={s.actions}>
              <Bouton type="button" compact onClick={() => void ajouterPoste()} disabled={ajoutPoste.trim().length < 2}>Ajouter</Bouton>
              <Bouton type="button" variante="secondaire" compact onClick={() => { setAjoutPoste(null); setErreurAjout(null); }}>Annuler</Bouton>
            </div>
          </div>
        )}
        {confirmerSuppr && (
          <FenetreConfirmation titre={`Supprimer « ${v.posteReference} » de la liste ?`} libelleConfirmer="Supprimer ce poste" libelleAnnuler="Annuler" danger onAnnuler={() => setConfirmerSuppr(false)} onConfirmer={() => void supprimerPoste()}>
            <p>Le poste disparaît de la liste des postes de référence. Les offres déjà créées gardent leur texte.</p>
          </FenetreConfirmation>
        )}
        {ajoutPoste === null && erreurAjout && <Banniere statut="attention"><p>{erreurAjout}</p></Banniere>}
        {prerempli && <Banniere statut="info"><p>{prerempli}</p></Banniere>}
      </section>
      <Champ id="intitule" libelle="Intitulé du poste" obligatoire value={v.intitule} maxLength={120} onChange={(e) => maj("intitule", e.target.value)} erreur={erreurs.intitule} />
      <div className={s.grille2}>
        <Selecteur id="service" libelle="Service" value={v.codeService} onChange={(e) => maj("codeService", e.target.value)} erreur={erreurs.codeService}>
          <option value="">À choisir</option>{CODES_SERVICE.map((c) => <option key={c} value={c}>{DOMAINES.find((d) => d.code === c)?.libelle ? `${DOMAINES.find((d) => d.code === c)!.libelle} (${c})` : c}</option>)}
        </Selecteur>
        <Selecteur id="contrat" libelle="Type de contrat" value={v.typeContrat} onChange={(e) => { maj("typeContrat", e.target.value); if (!etapesModifiees) setEtapes(parcoursContrats[e.target.value] ?? [...PARCOURS_DEFAUT]); }} erreur={erreurs.typeContrat}>
          <option value="">À choisir</option>{TYPES_CONTRAT.map((c) => <option key={c} value={c}>{c}</option>)}
        </Selecteur>
        <Selecteur id="niveau" libelle="Niveau de classification cible" value={v.niveau} onChange={(e) => maj("niveau", e.target.value)} erreur={erreurs.niveau}>
          <option value="">À choisir</option>{NIVEAUX.map((c) => <option key={c} value={c}>{c}</option>)}
        </Selecteur>
        <Champ id="cloture" type="date" libelle="Date de clôture" value={v.dateCloture} onChange={(e) => maj("dateCloture", e.target.value)} erreur={erreurs.dateCloture} />
      </div>
      {/* D-422 : le motif du CDD suit le type de contrat (avant, il s'affichait sous les boutons) */}
      {v.typeContrat === "CDD" && (
        <section className={s.blocFiche} aria-labelledby="h-cdd">
          <h2 id="h-cdd">Motif du CDD</h2>
          <p className="legende">Information interne, reprise dans l&apos;offre de contrat. Les candidats ne la voient pas.</p>
          <ChampsCdd v={vCdd} onChange={(k, val) => setVCdd((x) => ({ ...x, [k]: val }))} erreurs={erreurs} prefixe="o-cdd" salaries={salaries} />
        </section>
      )}
      {/* D-420 (RG-REC-151), D-560 : fourchette interne, jamais affichée aux candidats ; elle cadre l'entretien et la négociation de salaire. Mensuel ou annuel au choix : stockage en brut mensuel */}
      <section className={s.blocFiche} aria-labelledby="h-salaire">
        <h2 id="h-salaire">Fourchette de salaire (facultatif)</h2>
        <Selecteur id="salaire-periode" libelle="Montants en brut" ordreFixe value={periode} onChange={(e) => { const n = e.target.value as PeriodeSalaire; setSalMin((x) => changerPeriode(x, periode, n)); setSalMax((x) => changerPeriode(x, periode, n)); setPeriode(n); }}>
          <option value="mensuel">Mensuel</option>
          <option value="annuel">Annuel</option>
        </Selecteur>
        <div className={s.grille2}>
          <Champ id="salaire-min" libelle={`Fourchette de salaire : minimum (brut ${periode}, €)`} aide="Facultatif. Interne : jamais publié." inputMode="decimal" value={salMin} onChange={(e) => setSalMin(e.target.value)} erreur={erreurs.salaireMin?.trim() || undefined} />
          <Champ id="salaire-max" libelle={`Fourchette de salaire : maximum (brut ${periode}, €)`} aide="Facultatif. Interne : jamais publié." inputMode="decimal" value={salMax} onChange={(e) => setSalMax(e.target.value)} />
        </div>
        {/* D-567 : avertissement doux (jamais bloquant) si le minimum est sous le SMIC d'un temps plein en CDI / CDD */}
        {(() => {
          const n = Number(versMensuel(salMin, periode).trim().replace(/\s/g, "").replace(",", "."));
          const m = salMin.trim() && Number.isFinite(n) && n > 0 && (v.typeContrat === "CDI" || v.typeContrat === "CDD") ? messageSmic({ typeContrat: v.typeContrat, arrivee: dateDuJourParis(), taux: 1, salaireMensuel: n }) : null;
          return m ? <Banniere statut="attention" role="status"><p>{m.replace(" Augmente le salaire ou vérifie le taux de temps de travail.", "")} Tu peux garder ce minimum (c'est une fourchette de cadrage), mais le salaire d'embauche ne pourra pas être inférieur au SMIC.</p></Banniere> : null;
        })()}
      </section>
      <ChoixPersonne id="manager" libelle="Manager qui suit les candidatures" options={managers.map((m) => ({ id: m.id, libelle: libelleOffre(m) }))} value={manager} onChange={setManager} erreur={erreurs.idManager} aide="Écris les premières lettres du prénom ou du nom, puis choisis dans la liste." />
      <ZoneTexte id="description" libelle="Description du poste" value={v.description} onChange={(e) => maj("description", e.target.value)} aide={`${v.description.length} / 2 000 caractères`} erreur={erreurs.description} />
      <ZoneTexte id="profil" libelle="Profil recherché" value={v.profil} onChange={(e) => maj("profil", e.target.value)} aide={`${v.profil.length} / 2 000 caractères`} erreur={erreurs.profil} />
      {/* D-157, RG-REC-54 : liste déroulante issue du référentiel, avec ajout possible d'une compétence absente */}
      <ChoixCompetences id="competences" valeur={v.competences} onChange={(c) => maj("competences", c)} erreur={erreurs.competences} />
      <EditeurQuestions questions={qs} onChange={setQs} erreur={erreurs.questions} />
        <div className={s.actions}>
          <Bouton id="offre-suivant" type="button" onClick={suivant}>Suivant : Kanban, coûts et diffusion</Bouton>
          <Bouton variante="secondaire" enCours={occupe} onClick={() => envoyer(false)}>Enregistrer{offre?.statut === "publiee" ? "" : " en brouillon"}</Bouton>
          <Bouton variante="discret" enCours={occupe} onClick={() => routeur.push(offre ? `/recrutement/offres/${offre.id}` : "/recrutement")}>Annuler</Bouton>
        </div>
      </div>
      <div hidden={page !== 2} className={s.pageFormulaire}>
      {/* D-491 (RG-REC-161) : parcours d'entretiens, selon le type de contrat */}
      <section className={s.blocFiche} aria-labelledby="h-parcours">
        <h2 id="h-parcours">Kanban</h2>
        <EditeurParcours etapes={etapes} onChange={(e) => { setEtapes(e); setEtapesModifiees(true); }} memoriser={memoParcours} onMemoriser={setMemoParcours} typeContrat={v.typeContrat} erreur={erreurs.parcours} />
      </section>
      {/* D-490 (RG-REC-160) : canaux sous « Diffusion » ; le site carrière est toujours coché */}
      <section className={s.blocFiche} aria-labelledby="h-canaux">
        <h2 id="h-canaux">Diffusion : canaux</h2>
        <p className="legende">Le site carrière est toujours inclus. Les autres canaux servent au suivi (aucun envoi automatique) et aux statistiques.</p>
        <div className={s.actions}>
          <Bouton type="button" variante="secondaire" compact onClick={() => setCanauxChoisis(CANAUX.map((c) => c.code))}>Tout cocher</Bouton>
          <Bouton type="button" variante="discret" compact onClick={() => setCanauxChoisis(["site_carriere"])}>Tout décocher</Bouton>
        </div>
        <div className={s.canauxListe} role="group" aria-labelledby="h-canaux">
          {CANAUX.map((c) => (
            <Choix key={c.code} checked={canauxChoisis.includes(c.code)} disabled={c.code === "site_carriere"} onChange={(e) => setCanauxChoisis((x) => normaliserCanaux(e.target.checked ? [...x, c.code] : x.filter((y) => y !== c.code)))}>{c.libelle}</Choix>
          ))}
        </div>
      </section>
      {(
        <Champ id="cout-diffusion" libelle="Coût de diffusion, à renseigner si tu diffuses sur des canaux payants (facultatif)" aide="Montant HT total en euros (annonces, cabinet…). Pris en compte à l'enregistrement ; laisse vide pour effacer." inputMode="decimal" value={cout} onChange={(e) => setCout(e.target.value)} />
      )}
      {(!offre || offre.statut === "brouillon") && (
        <div>
          <Choix checked={relu} onChange={(e) => { setRelu(e.target.checked); setErreurRelu(false); }} aria-describedby={erreurRelu ? "relu-erreur" : undefined}>J'ai relu : aucun nom de personne, aucun numéro, aucune donnée interne.</Choix>
          {erreurRelu && <MessageErreurChamp id="relu-erreur">Pour publier, coche d'abord cette case : les textes de l'offre seront lisibles par tout le monde.</MessageErreurChamp>}
        </div>
      )}
        <div className={s.actions} hidden={false}>
          <Bouton type="button" variante="secondaire" onClick={() => { setPage(1); window.scrollTo(0, 0); }}>Précédent : l&apos;offre</Bouton>
        {(!offre || offre.statut === "brouillon") && <Bouton id="offre-publier" enCours={occupe} onClick={() => envoyer(true)}>Enregistrer et publier</Bouton>}
        <Bouton id="offre-enregistrer" type="submit" variante={!offre || offre.statut === "brouillon" ? "secondaire" : undefined} enCours={occupe}>Enregistrer{offre?.statut === "publiee" ? "" : " en brouillon"}</Bouton>
        <Bouton variante="secondaire" enCours={occupe} onClick={() => routeur.push(offre ? `/recrutement/offres/${offre.id}` : "/recrutement")}>Annuler</Bouton>
        </div>
      </div>
    </form>
  );
}
