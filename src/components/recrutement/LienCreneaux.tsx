"use client";
/**
 * D-303 (RG-REC-134 à 137) : bloc « Lien de créneaux » de la fiche candidat, à l'étape « Présélectionné », pour le RH gestionnaire.
 * Le RH choisit type et durée, coche 3 à 8 créneaux suggérés (agenda du jury et absences relus côté serveur), envoie le lien au candidat.
 * Le candidat choisit sans compte : l'entretien est planifié et la carte passe en « Entretien planifié ».
 */
import { useCallback, useEffect, useState, useTransition } from "react";
import { actionCreerLienCreneaux, actionLienDeCarte, actionRevoquerLienCreneaux, actionSuggestionsCreneaux } from "@/app/(app)/recrutement/actions";
import { Badge, Bouton, Choix, GroupeChoix, Selecteur } from "@/components/ui/base";
import type { LienCarteVue } from "@/lib/recrutement/liens-creneaux";
import { TYPES_ENTRETIEN } from "@/lib/recrutement/regles";
import s from "./recrutement.module.css";

const ETAT = { actif: ["Lien envoyé", "info"], expire: ["Lien expiré", "attention"], utilise: ["Créneau choisi", "succes"], revoque: ["Lien révoqué", "neutre"] } as const;
const date = (iso: string) => new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", timeZone: "Europe/Paris" }).format(new Date(iso));

export default function LienCreneaux({ carteId, onFait }: { carteId: string; onFait?: () => void }) {
  const [vue, setVue] = useState<{ lien: LienCarteVue; possible: boolean } | null>(null);
  const [type, setType] = useState<string>("Visio");
  const [duree, setDuree] = useState(45);
  const [suggestions, setSuggestions] = useState<{ iso: string; libelle: string }[] | null>(null);
  const [choisis, setChoisis] = useState<string[]>([]);
  const [message, setMessage] = useState<{ ok: boolean; texte: string } | null>(null);
  const [enCours, demarrer] = useTransition();
  const charger = useCallback(async () => {
    const r = await actionLienDeCarte(carteId);
    if (r.statut === "ok" && "possible" in r) setVue({ lien: r.lien, possible: r.possible });
  }, [carteId]);
  useEffect(() => { void charger(); }, [charger]);
  if (!vue || (!vue.possible && !vue.lien)) return null;
  const actif = vue.lien?.etat === "actif";
  const erreur = (r: object) => setMessage({ ok: false, texte: "message" in r && typeof r.message === "string" ? r.message : "Oups, ça n'a pas marché. Réessaie." });
  const proposer = () => { setMessage(null); demarrer(async () => {
    const r = await actionSuggestionsCreneaux(carteId, duree);
    if (r.statut === "ok" && "creneaux" in r) { setSuggestions(r.creneaux); setChoisis(r.creneaux.slice(0, 5).map((c) => c.iso)); } else erreur(r);
  }); };
  const envoyer = () => { setMessage(null); demarrer(async () => {
    const r = await actionCreerLienCreneaux(carteId, choisis, type, duree);
    if (r.statut === "ok") { setSuggestions(null); setMessage({ ok: true, texte: "Lien envoyé au candidat. Tu seras prévenu dès qu'il a choisi." }); await charger(); onFait?.(); } else erreur(r);
  }); };
  const revoquer = () => { setMessage(null); demarrer(async () => { const r = await actionRevoquerLienCreneaux(carteId); if (r.statut === "ok") await charger(); else erreur(r); }); };
  const basculer = (iso: string) => setChoisis((l) => (l.includes(iso) ? l.filter((x) => x !== iso) : [...l, iso]));
  return (
    <section aria-labelledby={`h-creneaux-${carteId}`} className={s.blocFiche}>
      <h3 id={`h-creneaux-${carteId}`}>Laisser le candidat choisir son créneau {vue.lien && <Badge statut={ETAT[vue.lien.etat][1]}>{ETAT[vue.lien.etat][0]}</Badge>}</h3>
      {vue.lien && <p className="legende">{actif ? `${vue.lien.creneaux} créneaux proposés, valable jusqu'au ${date(vue.lien.expireLe)}.` : vue.lien.etat === "expire" ? "Le candidat n'a pas choisi à temps : renvoie un lien ou planifie toi-même." : null}</p>}
      {actif && <Bouton variante="secondaire" compact enCours={enCours} onClick={revoquer}>Révoquer le lien</Bouton>}
      {vue.possible && !actif && !suggestions && (
        <div className={s.coutOffre}>
          <Selecteur id={`type-${carteId}`} libelle="Type" value={type} onChange={(e) => setType(e.target.value)}>
            {TYPES_ENTRETIEN.map((t) => <option key={t}>{t}</option>)}
          </Selecteur>
          <Selecteur id={`duree-${carteId}`} libelle="Durée" value={duree} onChange={(e) => setDuree(Number(e.target.value))}>
            {[30, 45, 60, 90].map((d) => <option key={d} value={d}>{d} min</option>)}
          </Selecteur>
          <Bouton variante="secondaire" enCours={enCours} onClick={proposer}>Proposer des créneaux</Bouton>
        </div>
      )}
      {suggestions && (suggestions.length === 0 ? <p className="legende">Aucun créneau libre sur les 2 prochaines semaines : planifie l&apos;entretien toi-même.</p> : (
        <>
          <GroupeChoix legende={`Créneaux libres pour toi et le manager (${choisis.length} cochés, de 3 à 8)`}>
            {suggestions.map((c) => <Choix key={c.iso} checked={choisis.includes(c.iso)} onChange={() => basculer(c.iso)}>{c.libelle}</Choix>)}
          </GroupeChoix>
          <div className={s.coutOffre}>
            <Bouton enCours={enCours} disabled={choisis.length < 3 || choisis.length > 8} onClick={envoyer}>Envoyer le lien au candidat</Bouton>
            <Bouton variante="discret" onClick={() => setSuggestions(null)}>Annuler</Bouton>
          </div>
        </>
      ))}
      {message && <p role={message.ok ? "status" : "alert"} className={message.ok ? "legende" : s.etapeAttention}>{message.texte}</p>}
    </section>
  );
}
