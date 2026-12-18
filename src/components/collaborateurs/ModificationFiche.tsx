"use client";
/**
 * Modification de la fiche (D-164, RG-FIC-01 à 08 ; D-167 : UN seul bouton « Modifier la fiche », une seule fenêtre avec une section par volet). Présentation seule : le bouton n'existe que si le serveur a indiqué des champs
 * modifiables (`fiche.modifiables`) ; à l'envoi, le serveur relit droits, vue et périmètre, contrôle chaque valeur puis écrit et trace en une opération.
 * Seuls les champs CHANGÉS sont envoyés. Salaire, soldes, profil d'accès et identifiant ne sont jamais proposés.
 */
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { actionListerRhReferents, actionModifierFiche } from "@/app/(app)/collaborateurs/actions";
import { Banniere, Bouton, Champ, Selecteur } from "@/components/ui/base";
import { FenetreConfirmation, Toast } from "@/components/ui/interactifs";
import ChoixManager from "@/components/collaborateurs/ChoixManager";
import ChoixCompetences from "@/components/recrutement/ChoixCompetences";
import type { Fiche } from "@/lib/collaborateurs/fiche";
import { CATEGORIES, CONTRATS, SERVICES, type ChampModifiable } from "@/lib/collaborateurs/modification";

export type VoletModifiable = "identite" | "poste" | "talent";
const CHAMPS_VOLET: Record<VoletModifiable, ChampModifiable[]> = {
  identite: ["nom", "prenom", "date_naissance", "adresse", "code_postal", "ville", "telephone"],
  poste: ["intitule_poste", "code_service", "categorie", "type_contrat", "taux_temps_travail", "date_embauche", "date_fin_contrat", "id_manager", "id_rh_referent"],
  talent: ["niveau_formation", "competences_cles"],
};
const SECTIONS: Record<VoletModifiable, string> = { identite: "Identité et coordonnées", poste: "Poste et contrat", talent: "Compétences et talent" };

/** Valeurs de départ lues dans la fiche (la date de naissance n'y figure jamais : champ vide = inchangée). */
function valeursDepart(f: Fiche): Record<ChampModifiable, string> {
  return {
    nom: f.nom, prenom: f.prenom, date_naissance: "", adresse: f.adresse ?? "", code_postal: f.codePostal ?? "", ville: f.ville ?? "", telephone: f.telephone ?? "",
    intitule_poste: f.poste, code_service: f.service, categorie: f.categorie ?? "Non déterminée", type_contrat: f.contrat.type,
    taux_temps_travail: String(Math.round(f.contrat.taux * 100)), date_embauche: f.contrat.dateEmbauche, date_fin_contrat: f.contrat.dateFin ?? "",
    id_manager: f.manager ? String(f.manager.id) : "", id_rh_referent: f.rhReferent != null ? String(f.rhReferent) : "",
    niveau_formation: f.niveauFormation ?? "", competences_cles: (f.competencesCles ?? "").split("|").filter(Boolean).join(", "),
  };
}

export default function ModificationFiche({ fiche }: { fiche: Fiche }) {
  const routeur = useRouter();
  const champs = (["identite", "poste", "talent"] as VoletModifiable[]).flatMap((v) => CHAMPS_VOLET[v]).filter((c) => (fiche.modifiables ?? []).includes(c));
  const [ouvert, setOuvert] = useState(false);
  const [depart] = useState(() => valeursDepart(fiche));
  const [v, setV] = useState<Record<ChampModifiable, string>>(depart);
  const [occupe, setOccupe] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [erreurs, setErreurs] = useState<Partial<Record<ChampModifiable, string>>>({});
  const [toast, setToast] = useState<string | null>(null);
  const [listeRh, setListeRh] = useState<{ id: number; nom: string }[]>([]);
  const veutReferent = champs.includes("id_rh_referent");
  useEffect(() => {
    if (!ouvert || !veutReferent) return;
    void actionListerRhReferents().then((r) => { if (r.statut === "ok") setListeRh(r.rh); });
  }, [ouvert, veutReferent]);
  if (champs.length === 0) return null;
  const a = (c: ChampModifiable) => champs.includes(c);
  const maj = (c: ChampModifiable, val: string) => setV((x) => ({ ...x, [c]: val }));

  const ouvrir = () => { setV(valeursDepart(fiche)); setMessage(null); setErreurs({}); setOuvert(true); };
  async function enregistrer() {
    const modifies: Record<string, string> = {};
    for (const c of champs) {
      const conv = (x: string) => (c === "competences_cles" ? x.split(",").map((y) => y.trim()).filter(Boolean).join("|") : c === "taux_temps_travail" ? String(Number(x) / 100) : x);
      const val = conv(v[c]);
      const avant = conv(depart[c]);
      if (val !== avant) modifies[c] = val;
    }
    if (Object.keys(modifies).length === 0) { setMessage("Tu n'as rien modifié."); return; }
    setOccupe(true); setMessage(null); setErreurs({});
    try {
      const r = await actionModifierFiche(String(fiche.id), modifies);
      if (r.statut === "ok") { setOuvert(false); setToast("C'est enregistré : la fiche est à jour."); routeur.refresh(); return; }
      if (r.statut === "echec") { setMessage(r.message); setErreurs(r.champs ?? {}); return; }
      if (r.statut === "session") { window.location.assign("/connexion"); return; }
      setMessage(r.statut === "refuse" ? "Tu ne peux pas modifier cette fiche." : "La modification n'a pas pu être enregistrée. Rien n'a été modifié. Réessaie.");
    } catch {
      setMessage("La modification n'a pas pu être enregistrée. Rien n'a été modifié. Réessaie.");
    } finally {
      setOccupe(false);
    }
  }
  return (
    <>
      <div><Bouton variante="secondaire" onClick={ouvrir}>Modifier la fiche</Bouton></div>
      {toast && <Toast onFermer={() => setToast(null)}>{toast}</Toast>}
      {ouvert && (
        <FenetreConfirmation titre="Modifier la fiche" libelleConfirmer={occupe ? "Enregistrement…" : "Enregistrer"} libelleAnnuler="Annuler" enCours={occupe} onAnnuler={() => setOuvert(false)} onConfirmer={() => void enregistrer()}>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--jules-esp-4)" }}>
            {message && <Banniere statut="erreur"><p role="alert">{message}</p></Banniere>}
            {CHAMPS_VOLET.identite.some(a) && <h3 style={{ margin: 0 }}>{SECTIONS.identite}</h3>}
            {a("nom") && <Champ id="f-nom" libelle="Nom" value={v.nom} maxLength={255} onChange={(e) => maj("nom", e.target.value)} erreur={erreurs.nom} />}
            {a("prenom") && <Champ id="f-prenom" libelle="Prénom" value={v.prenom} maxLength={255} onChange={(e) => maj("prenom", e.target.value)} erreur={erreurs.prenom} />}
            {a("date_naissance") && <Champ id="f-naissance" type="date" libelle="Date de naissance" value={v.date_naissance} onChange={(e) => maj("date_naissance", e.target.value)} erreur={erreurs.date_naissance}
              aide="Laisse vide pour ne pas la changer (elle n'est jamais affichée ici)." />}
            {CHAMPS_VOLET.poste.some(a) && <h3 style={{ margin: 0 }}>{SECTIONS.poste}</h3>}
            {a("adresse") && <Champ id="f-adresse" libelle="Adresse" value={v.adresse} maxLength={255} autoComplete="street-address" onChange={(e) => maj("adresse", e.target.value)} erreur={erreurs.adresse} />}
            {(a("code_postal") || a("ville")) && (
              <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 2fr)", gap: "var(--jules-esp-3)" }}>
                {a("code_postal") && <Champ id="f-cp" inputMode="numeric" libelle="Code postal" value={v.code_postal} maxLength={5} autoComplete="postal-code" onChange={(e) => maj("code_postal", e.target.value)} erreur={erreurs.code_postal} />}
                {a("ville") && <Champ id="f-ville" libelle="Ville" value={v.ville} maxLength={100} autoComplete="address-level2" onChange={(e) => maj("ville", e.target.value)} erreur={erreurs.ville} />}
              </div>
            )}
            {a("telephone") && <Champ id="f-tel" type="tel" libelle="Téléphone" value={v.telephone} maxLength={20} autoComplete="tel" onChange={(e) => maj("telephone", e.target.value)} erreur={erreurs.telephone} />}
            {a("intitule_poste") && <Champ id="f-poste" libelle="Poste" value={v.intitule_poste} maxLength={255} onChange={(e) => maj("intitule_poste", e.target.value)} erreur={erreurs.intitule_poste} />}
            {a("code_service") && <Selecteur id="f-service" libelle="Service" value={v.code_service} onChange={(e) => maj("code_service", e.target.value)} erreur={erreurs.code_service}>{SERVICES.map((x) => <option key={x} value={x}>{x}</option>)}</Selecteur>}
            {a("categorie") && <Selecteur id="f-categorie" libelle="Catégorie" value={v.categorie} onChange={(e) => maj("categorie", e.target.value)} erreur={erreurs.categorie}>{CATEGORIES.map((x) => <option key={x} value={x}>{x}</option>)}</Selecteur>}
            {a("type_contrat") && <Selecteur id="f-contrat" libelle="Type de contrat" value={v.type_contrat} onChange={(e) => maj("type_contrat", e.target.value)} erreur={erreurs.type_contrat}>{CONTRATS.map((x) => <option key={x} value={x}>{x}</option>)}</Selecteur>}
            {a("taux_temps_travail") && <Champ id="f-taux" type="number" min={1} max={100} step={1} libelle="Taux de temps de travail (%)" value={v.taux_temps_travail} onChange={(e) => maj("taux_temps_travail", e.target.value)} erreur={erreurs.taux_temps_travail} />}
            {a("date_embauche") && <Champ id="f-embauche" type="date" libelle="Date d'embauche" value={v.date_embauche} onChange={(e) => maj("date_embauche", e.target.value)} erreur={erreurs.date_embauche} />}
            {a("date_fin_contrat") && <Champ id="f-fin" type="date" libelle="Fin de contrat" value={v.date_fin_contrat} onChange={(e) => maj("date_fin_contrat", e.target.value)} erreur={erreurs.date_fin_contrat} aide="Laisse vide s'il n'y a pas de fin de contrat." />}
            {a("id_manager") && <ChoixManager id="f-manager" valeur={v.id_manager} nomActuel={fiche.manager ? `${fiche.manager.prenom ?? ""} ${fiche.manager.nom ?? ""}`.trim() || `n° ${fiche.manager.id}` : null} onChange={(x) => maj("id_manager", x)} erreur={erreurs.id_manager} />}
            {a("id_rh_referent") && (
              <Selecteur id="f-rh-referent" libelle="RH référent" value={v.id_rh_referent} onChange={(e) => maj("id_rh_referent", e.target.value)} erreur={erreurs.id_rh_referent}
                aide="Les demandes de recrutement de cette personne arrivent chez ce RH. Sans référent, tous les RH les voient.">
                <option value="">Aucun (tous les RH)</option>
                {listeRh.map((x) => <option key={x.id} value={String(x.id)}>{x.nom}</option>)}
              </Selecteur>
            )}
            {CHAMPS_VOLET.talent.some(a) && <h3 style={{ margin: 0 }}>{SECTIONS.talent}</h3>}
            {a("niveau_formation") && <Champ id="f-formation" libelle="Niveau de formation" value={v.niveau_formation} maxLength={255} onChange={(e) => maj("niveau_formation", e.target.value)} erreur={erreurs.niveau_formation} />}
            {a("competences_cles") && <ChoixCompetences id="f-competences" libelle="Compétences du collaborateur" aide="Les compétences de la personne (utilisées pour l'accompagnement et les parcours). Elles ne servent pas à publier une offre." valeur={v.competences_cles} onChange={(x) => maj("competences_cles", x)} erreur={erreurs.competences_cles} />}
          </div>
        </FenetreConfirmation>
      )}
    </>
  );
}
