"use client";
/**
 * D-244, D-424, D-428, D-429 : formulaire de dépôt d'une demande de recrutement (manager), sur sa propre page (« Faire une demande » depuis le tableau des demandes).
 * Il ne contient que la création ; après l'envoi, retour au tableau avec un message de confirmation. Le navigateur n'envoie que ses choix ; le serveur contrôle tout.
 * RG-REC-DEM-01, 05 ; RG-REC-139 bis (salarié remplacé choisi dans l'équipe du manager).
 */
import { useRouter } from "next/navigation";
import { useRef, useEffect, useState } from "react";
import { actionCreerDemande } from "@/app/(app)/recrutement/actions";
import { Banniere, Bouton, Carte, Champ, EnTetePage, Selecteur, ZoneTexte } from "@/components/ui/base";
import ChampsCdd, { CDD_VIDE } from "./ChampsCdd";
import ChoixCompetences from "./ChoixCompetences";
import EditeurQuestions, { type QuestionBrouillon } from "./EditeurQuestions";
import { CODES_SERVICE, TYPES_CONTRAT } from "@/lib/recrutement/regles";
import s from "./recrutement.module.css";

const VIDE = { intitule: "", codeService: "", nbPostes: "1", typeContrat: "", justification: "", ...CDD_VIDE };
const PROP_VIDE = { description: "", profil: "", competences: "" };
const ERREUR_RESEAU = "Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie.";

export default function DemandeFormulaire({ salaries }: { /** D-428 : équipe du manager, calculée par le serveur. */ salaries: { id: number; libelle: string }[] }) {
  const routeur = useRouter();
  const redaction = useRef<HTMLDetailsElement>(null);
  const [v, setV] = useState(VIDE);
  const [prop, setProp] = useState(PROP_VIDE); // D-424 : offre rédigée par le manager (facultative)
  const [qs, setQs] = useState<QuestionBrouillon[]>([]);
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const refMessage = useRef<HTMLDivElement>(null);
  useEffect(() => { if (message) refMessage.current?.scrollIntoView({ block: "center", behavior: "smooth" }); }, [message]);
  const maj = (k: keyof typeof VIDE, val: string) => setV((x) => ({ ...x, [k]: val }));

  useEffect(() => {
    if (redaction.current && (erreurs.description || erreurs.profil || erreurs.competences || erreurs.questions)) redaction.current.open = true;
  }, [erreurs]);

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    setOccupe(true); setMessage(null); setErreurs({});
    try {
      const r = await actionCreerDemande({ ...v, proposition: { ...prop, questions: qs.map((q) => ({ libelle: q.libelle, genre: q.genre, options: q.options, obligatoire: q.obligatoire })) } });
      if (r.statut === "session") { window.location.assign("/connexion"); return; }
      if (r.statut === "ok") { routeur.push("/recrutement/demandes?envoyee=1"); routeur.refresh(); return; }
      if (r.statut === "echec") { setErreurs(("champs" in r ? r.champs : undefined) ?? {}); setMessage(("message" in r ? r.message : undefined) ?? ERREUR_RESEAU); }
      else setMessage(r.statut === "refuse" ? "Oups, cette action n'est pas pour toi." : ERREUR_RESEAU);
    } catch { setMessage(ERREUR_RESEAU); }
    setOccupe(false);
  }

  return (
    <div className={s.pile}>
      <EnTetePage retour={{ href: "/recrutement/demandes", libelle: "Retour aux demandes" }} titre="Faire une demande de recrutement" sousTitre="Décris ton besoin : le service RH l'étudie ; s'il l'accepte, l'offre est créée avec tes informations et le RH la relit avant de publier." />
      {message && <div ref={refMessage} tabIndex={-1}><Banniere statut="erreur" role="alert"><p>{message}</p></Banniere></div>}
      <Carte as="section" aria-labelledby="h-nouvelle-demande" className={s.pile}>
        <h2 id="h-nouvelle-demande">Le besoin</h2>
        <form className={s.formulaire} onSubmit={envoyer}>
          <div className={s.grille2}>
            <Champ id="d-intitule" libelle="Poste recherché" obligatoire value={v.intitule} onChange={(e) => maj("intitule", e.target.value)} erreur={erreurs.intitule} />
            <Selecteur id="d-service" libelle="Service (facultatif)" value={v.codeService} onChange={(e) => maj("codeService", e.target.value)} erreur={erreurs.codeService}>
              <option value="">À choisir</option>{CODES_SERVICE.map((c) => <option key={c} value={c}>{c}</option>)}
            </Selecteur>
            <Champ id="d-nb" type="number" libelle="Nombre de postes" obligatoire value={v.nbPostes} onChange={(e) => maj("nbPostes", e.target.value)} erreur={erreurs.nbPostes} />
            <Selecteur id="d-contrat" libelle="Type de contrat (facultatif)" value={v.typeContrat} onChange={(e) => maj("typeContrat", e.target.value)} erreur={erreurs.typeContrat}>
              <option value="">À choisir</option>{TYPES_CONTRAT.map((c) => <option key={c} value={c}>{c}</option>)}
            </Selecteur>
          </div>
          {v.typeContrat === "CDD" && <ChampsCdd v={v} onChange={(k, val) => maj(k, val)} erreurs={erreurs} prefixe="d-cdd" salaries={salaries} />}
          {/* D-421 : pour un CDD, « Précision du motif » tient lieu de « Pourquoi ce besoin ? » (un seul champ) */}
          {v.typeContrat !== "CDD" && <ZoneTexte id="d-justification" libelle="Pourquoi ce besoin ?" obligatoire value={v.justification} onChange={(e) => maj("justification", e.target.value)} erreur={erreurs.justification} aide={`${v.justification.length} / 1 000 caractères`} />}
          {/* D-424 (RG-REC-DEM-05) : le manager rédige l'offre comme le RH ; le RH relit, garde, modifie ou retire chaque élément avant de publier */}
          <details ref={redaction} className={s.blocFiche} style={{ display: "block" }}>
            <summary style={{ cursor: "pointer", fontWeight: 700, minHeight: 44, paddingBlock: "var(--jules-esp-3)" }}>
              Proposer un texte d’offre (facultatif)
              {(prop.description.trim() || prop.profil.trim() || prop.competences.length > 0 || qs.length > 0) && <span className="legende"> · Contenu ajouté</span>}
            </summary>
            <div className={s.pile}>
            <p className="legende">Gagne du temps : décris le poste et le profil, ajoute des questions pour les candidats. Le service RH relit et peut tout modifier ou retirer avant de publier.</p>
            <ZoneTexte id="d-description" libelle="Description du poste" value={prop.description} onChange={(e) => setProp((x) => ({ ...x, description: e.target.value }))} aide={`${prop.description.length} / 2 000 caractères`} erreur={erreurs.description} />
            <ZoneTexte id="d-profil" libelle="Profil recherché" value={prop.profil} onChange={(e) => setProp((x) => ({ ...x, profil: e.target.value }))} aide={`${prop.profil.length} / 2 000 caractères`} erreur={erreurs.profil} />
            <ChoixCompetences id="d-competences" valeur={prop.competences} onChange={(c) => setProp((x) => ({ ...x, competences: c }))} erreur={erreurs.competences} />
            <EditeurQuestions questions={qs} onChange={setQs} erreur={erreurs.questions} sansReponseAttendue />
            </div>
          </details>
          <p className="legende">La demande sera transmise au service RH pour examen. L’offre ne sera pas publiée à cette étape.</p>
          <div className={s.actions}>
            <Bouton type="submit" enCours={occupe}>Envoyer la demande</Bouton>
            <Bouton variante="secondaire" enCours={occupe} onClick={() => routeur.push("/recrutement/demandes")}>Annuler</Bouton>
          </div>
        </form>
      </Carte>
    </div>
  );
}
