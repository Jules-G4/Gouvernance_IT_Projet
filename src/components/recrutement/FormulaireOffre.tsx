"use client";
/** RB-04 : créer ou modifier une offre (RG-REC-01, 05, 06). Les valeurs saisies sont conservées après une erreur. */
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { actionEnregistrerOffre, actionPublierOffre } from "@/app/(app)/recrutement/actions";
import { Banniere, Bouton, Champ, LienBouton, Selecteur, ZoneTexte } from "@/components/ui/base";
import { CODES_SERVICE, NIVEAUX, TYPES_CONTRAT } from "@/lib/recrutement/regles";
import type { OffreVue, PersonneChoix } from "@/lib/recrutement/offres";
import s from "./recrutement.module.css";

interface Props {
  offre: OffreVue | null;
  managers: PersonneChoix[];
  postes: string[];
  /** Date de clôture : seule modification possible hors brouillon avec les autres champs (RG-REC-03 pt 4). */
}

export default function FormulaireOffre({ offre, managers, postes }: Props) {
  const routeur = useRouter();
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [global, setGlobal] = useState<string | null>(null);
  const [avert, setAvert] = useState<string[]>([]);
  const [occupe, setOccupe] = useState(false);
  const resume = useRef<HTMLDivElement>(null);
  const [v, setV] = useState({
    intitule: offre?.intitule ?? "", codeService: offre?.codeService ?? "", typeContrat: offre?.typeContrat ?? "", niveau: offre?.niveau ?? "",
    description: offre?.description ?? "", profil: offre?.profil ?? "", competences: (offre?.competences ?? []).join(", "),
    posteReference: offre?.posteReference ?? "", idManager: "", dateCloture: offre?.dateCloture ?? "",
    datePublication: offre?.datePublication ?? "", // RG-REC-53 : vide = aujourd'hui (le serveur la renseigne)
  });
  const publicationFigee = offre !== null && offre.statut !== "brouillon";
  const [manager, setManager] = useState<string>(offre?.idManager && managers.some((m) => m.id === offre.idManager) ? String(offre.idManager) : "");
  const maj = (k: keyof typeof v, val: string) => setV((x) => ({ ...x, [k]: val }));

  async function envoyer(publier: boolean) {
    setOccupe(true);
    setGlobal(null);
    setErreurs({});
    const r = await actionEnregistrerOffre(offre?.id ?? null, { ...v, idManager: manager });
    if (!("statut" in r) || r.statut === "session") { setOccupe(false); window.location.assign("/connexion"); return; }
    if (r.statut === "erreur" || r.statut === "refuse") { setOccupe(false); setGlobal("Oups, ça n'a pas marché : rien n'a été modifié. Vérifie ta connexion, puis réessaie."); return; }
    if (r.statut === "echec") {
      setOccupe(false);
      setErreurs(r.champs ?? {});
      setGlobal(r.message);
      resume.current?.focus();
      return;
    }
    setAvert(r.avertissements);
    if (publier) {
      const p = await actionPublierOffre(r.id);
      if (!("statut" in p) || p.statut !== "ok") {
        setOccupe(false);
        setGlobal("message" in p && typeof p.message === "string" ? p.message : "Oups, ça n'a pas marché.");
        if (offre === null) routeur.replace(`/recrutement/offres/${r.id}/modifier`);
        return;
      }
    }
    routeur.push("/recrutement");
    routeur.refresh();
  }

  const libelleOffre = (m: PersonneChoix) => `${m.prenom} ${m.nom} (${m.service})`;
  return (
    <form className={s.formulaire} onSubmit={(e) => { e.preventDefault(); envoyer(false); }} noValidate>
      <h1>{offre ? "Modifier l'offre" : "Nouvelle offre"}</h1>
      {global && (
        <Banniere ref={resume} tabIndex={-1} statut="erreur">
          <p>{global}</p>
          {Object.keys(erreurs).length > 0 && <ul>{Object.entries(erreurs).map(([k, m]) => <li key={k}>{m}</li>)}</ul>}
        </Banniere>
      )}
      {avert.map((a) => <Banniere key={a} statut="attention"><p>{a}</p></Banniere>)}
      <p className="legende">Pour un brouillon, seul l'intitulé est obligatoire. Pour publier, tout le reste l'est aussi (sauf le poste de référence). La date de publication est inscrite par l'application à la publication.</p>
      <Champ id="intitule" libelle="Intitulé du poste" obligatoire value={v.intitule} maxLength={120} onChange={(e) => maj("intitule", e.target.value)} erreur={erreurs.intitule} />
      <div className={s.grille2}>
        <Selecteur id="service" libelle="Service" value={v.codeService} onChange={(e) => maj("codeService", e.target.value)} erreur={erreurs.codeService}>
          <option value="">À choisir</option>{CODES_SERVICE.map((c) => <option key={c} value={c}>{c}</option>)}
        </Selecteur>
        <Selecteur id="contrat" libelle="Type de contrat" value={v.typeContrat} onChange={(e) => maj("typeContrat", e.target.value)} erreur={erreurs.typeContrat}>
          <option value="">À choisir</option>{TYPES_CONTRAT.map((c) => <option key={c} value={c}>{c}</option>)}
        </Selecteur>
        <Selecteur id="niveau" libelle="Niveau de classification cible" value={v.niveau} onChange={(e) => maj("niveau", e.target.value)} erreur={erreurs.niveau}>
          <option value="">À choisir</option>{NIVEAUX.map((c) => <option key={c} value={c}>{c}</option>)}
        </Selecteur>
        <Champ
          id="publication" type="date" libelle="Date de publication" value={v.datePublication} disabled={publicationFigee}
          aide={publicationFigee ? "Fixée à la publication." : "Vide : la date du jour."} onChange={(e) => maj("datePublication", e.target.value)} erreur={erreurs.datePublication}
        />
        <Champ id="cloture" type="date" libelle="Date de clôture" value={v.dateCloture} onChange={(e) => maj("dateCloture", e.target.value)} erreur={erreurs.dateCloture} />
      </div>
      <Selecteur id="manager" libelle="Manager qui suit les candidatures" value={manager} onChange={(e) => setManager(e.target.value)} erreur={erreurs.idManager}>
        <option value="">À choisir</option>{managers.map((m) => <option key={m.id} value={m.id}>{libelleOffre(m)}</option>)}
      </Selecteur>
      <ZoneTexte id="description" libelle="Description du poste" value={v.description} onChange={(e) => maj("description", e.target.value)} aide={`${v.description.length} / 2 000 caractères`} erreur={erreurs.description} />
      <ZoneTexte id="profil" libelle="Profil recherché" value={v.profil} onChange={(e) => maj("profil", e.target.value)} aide={`${v.profil.length} / 2 000 caractères`} erreur={erreurs.profil} />
      <Champ id="competences" libelle="Compétences souhaitées" value={v.competences} onChange={(e) => maj("competences", e.target.value)} aide="Sépare les compétences par des virgules (20 au plus, 50 caractères chacune)." erreur={erreurs.competences} />
      <Selecteur id="poste" libelle="Poste de référence (pour le comparatif de compétences)" value={v.posteReference} onChange={(e) => maj("posteReference", e.target.value)} erreur={erreurs.posteReference}>
        <option value="">Aucun</option>
        {postes.map((p) => <option key={p} value={p}>{p}</option>)}
        {v.posteReference && !postes.includes(v.posteReference) && <option value={v.posteReference}>{v.posteReference}</option>}
      </Selecteur>
      <div className={s.actions}>
        <Bouton type="submit" disabled={occupe}>Enregistrer{offre?.statut === "publiee" ? "" : " en brouillon"}</Bouton>
        {(!offre || offre.statut === "brouillon") && <Bouton variante="secondaire" disabled={occupe} onClick={() => envoyer(true)}>Enregistrer et publier</Bouton>}
        <LienBouton href="/recrutement" variante="discret">Annuler</LienBouton>
      </div>
    </form>
  );
}
