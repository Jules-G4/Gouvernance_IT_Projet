"use client";
/**
 * D-394 : registre des demandes de droits d'un candidat (RGPD art. 12 et 15 à 21) et copie des données, côté RH. Le navigateur n'envoie que l'identifiant de la candidature,
 * un type, une date et un statut ; droits, échéance et contenu de la copie sont calculés par le serveur.
 */
import { useCallback, useEffect, useState } from "react";
import { actionCopieDonnees, actionEnregistrerDroit, actionListerDroits, actionStatutDroit } from "@/app/(app)/recrutement/actions-carriere";
import s from "@/components/recrutement/recrutement.module.css";
import { Badge, Banniere, Bouton, Champ, Selecteur } from "@/components/ui/base";
import { LIBELLE_DROIT, LIBELLE_STATUT_DROIT, TYPES_DROIT, type StatutDroit, type TypeDroit } from "@/lib/recrutement/droits-candidat-regles";
import { dateFr } from "@/lib/recrutement/regles";

interface Ligne { id: string; type: TypeDroit; recueLe: string; echeance: string; statut: StatutDroit; traiteeLe: string | null }
const aujourdhui = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" });

export default function RegistreDroits({ carteId }: { carteId: string }) {
  const [lignes, setLignes] = useState<Ligne[] | null>(null);
  const [type, setType] = useState<TypeDroit>("acces");
  const [date, setDate] = useState(aujourdhui());
  const [occupe, setOccupe] = useState(false);
  const [message, setMessage] = useState<{ statut: "succes" | "erreur"; texte: string } | null>(null);

  const charger = useCallback(async () => {
    const r = await actionListerDroits(carteId).catch(() => null);
    setLignes(Array.isArray(r) ? (r as Ligne[]) : []);
  }, [carteId]);
  useEffect(() => { void charger(); }, [charger]);

  const enregistrer = async () => {
    setOccupe(true); setMessage(null);
    const r = await actionEnregistrerDroit(carteId, type, date).catch(() => null);
    setOccupe(false);
    if (r && "statut" in r && r.statut === "ok") { setMessage({ statut: "succes", texte: "Demande enregistrée. La réponse est due sous un mois." }); await charger(); }
    else setMessage({ statut: "erreur", texte: r && "message" in r && typeof r.message === "string" ? r.message : "La demande n'a pas pu être enregistrée. Réessaie." });
  };
  const statut = async (id: string, v: StatutDroit) => {
    setOccupe(true);
    await actionStatutDroit(carteId, id, v).catch(() => null);
    setOccupe(false);
    await charger();
  };
  const copie = async () => {
    setOccupe(true); setMessage(null);
    const r = await actionCopieDonnees(carteId).catch(() => null);
    setOccupe(false);
    if (r && "statut" in r && r.statut === "ok" && "contenu" in r) {
      const url = URL.createObjectURL(new Blob([r.contenu as string], { type: "application/json" }));
      const a = document.createElement("a"); a.href = url; a.download = r.nomFichier as string; a.click(); URL.revokeObjectURL(url);
      setMessage({ statut: "succes", texte: "Copie téléchargée. Transmets-la seulement après avoir vérifié l'identité de la personne." });
    } else setMessage({ statut: "erreur", texte: "La copie n'a pas pu être générée. Réessaie." });
  };

  return (
    <section aria-labelledby="h-registre" className={s.blocFiche}>
      <h3 id="h-registre">Droits du candidat : registre</h3>
      <p className="legende">Note ici une demande reçue (accès, rectification, effacement, opposition). Réponse due sous un mois. Le registre ne garde aucune donnée du candidat.</p>
      <div className={s.demandes}>
        <Selecteur id="droit-type" libelle="Type de demande" value={type} onChange={(e) => setType(e.target.value as TypeDroit)}>
          {TYPES_DROIT.map((t) => <option key={t} value={t}>{LIBELLE_DROIT[t]}</option>)}
        </Selecteur>
        <Champ id="droit-date" type="date" libelle="Reçue le" largeur="auto" value={date} onChange={(e) => setDate(e.target.value)} />
        <Bouton compact enCours={occupe} onClick={enregistrer}>Enregistrer la demande</Bouton>
        <Bouton compact variante="secondaire" enCours={occupe} onClick={copie}>Télécharger la copie des données</Bouton>
      </div>
      {message && <Banniere statut={message.statut} role={message.statut === "erreur" ? "alert" : "status"}><p>{message.texte}</p></Banniere>}
      {lignes && lignes.length > 0 && (
        <ul className={s.taches}>
          {lignes.map((l) => (
            <li key={l.id} className={s.tache}>
              <span>{LIBELLE_DROIT[l.type]} · reçue le {dateFr(l.recueLe)} · réponse due le {dateFr(l.echeance)}</span>
              <Badge statut={l.statut === "traitee" ? "succes" : l.statut === "refusee" ? "neutre" : l.echeance < aujourdhui() ? "erreur" : "attention"}>{LIBELLE_STATUT_DROIT[l.statut]}</Badge>
              {l.statut !== "traitee" && l.statut !== "refusee" && (
                <>
                  {l.statut === "recue" && <Bouton compact variante="secondaire" enCours={occupe} onClick={() => statut(l.id, "en_cours")}>Prendre en charge</Bouton>}
                  <Bouton compact variante="secondaire" enCours={occupe} onClick={() => statut(l.id, "traitee")}>Marquer traitée</Bouton>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      {lignes && lignes.length === 0 && <p className="legende">Aucune demande enregistrée pour ce candidat.</p>}
    </section>
  );
}
