"use client";
/**
 * C-39 / C-40 Sélecteur de vue (RG-GTA-95 à 99). Affiché seulement avec au moins 2 vues ; seules les vues AUTORISÉES
 * (calculées par le serveur) y figurent. Un clic sur une autre vue demande au serveur de la changer : le serveur relit
 * le profil et refuse une vue non autorisée. Le navigateur n'envoie que le nom de la vue souhaitée.
 * Après le changement, la page est rechargée en entier sur l'accueil de la nouvelle vue (QC-06) : aucune donnée de la vue
 * précédente ne reste affichée.
 */
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { actionChangerVue } from "@/app/(app)/collaborateurs/actions";
import { Banniere, Bouton } from "@/components/ui/base";
import { FenetreConfirmation, Toast } from "@/components/ui/interactifs";
import { Icone, type NomIcone } from "@/components/ui/Icone";
import type { Vue } from "@/lib/collaborateurs/acces";
import { VUE } from "@/lib/libelles";
import { purgerNavigateur } from "@/lib/assistant/memoire";
import { formulairesModifies } from "./formulaires";
import s from "./coquille.module.css";

export const CLE_NOTIFICATION_VUE = "jules.vue-changee";
const ICONES: Record<Vue, NomIcone> = { rh: "reglages", manager: "personne", collaborateur: "maison" };

export default function SelecteurVue({
  vue, vues, variante, ouvertInitial = false,
}: {
  vue: Vue;
  vues: Vue[];
  /** « laterale » (ordinateur) : pastille + menu déroulant ; « bande » (téléphone, tablette verticale) : bande de 44 px + feuille. */
  variante: "laterale" | "bande";
  /** Menu ouvert au départ (tests de l'écran). */
  ouvertInitial?: boolean;
}) {
  const id = useId();
  const [ouvert, setOuvert] = useState(ouvertInitial);
  const [attente, setAttente] = useState<Vue | null>(null); // fenêtre « sans enregistrer » en cours pour cette vue
  const [erreur, setErreur] = useState<string | null>(null);
  const [encours, setEncours] = useState(false);
  const bouton = useRef<HTMLButtonElement>(null);
  const [actif, setActif] = useState(Math.max(0, vues.indexOf(vue)));

  useEffect(() => {
    if (!ouvert) return;
    const clic = (e: MouseEvent) => {
      const cible = e.target as HTMLElement | null;
      if (cible && !cible.closest(`[data-selecteur="${id}"]`)) setOuvert(false);
    };
    document.addEventListener("mousedown", clic);
    return () => document.removeEventListener("mousedown", clic);
  }, [ouvert, id]);

  const changer = async (cible: Vue) => {
    setEncours(true);
    setErreur(null);
    try {
      const r = await actionChangerVue(cible);
      if (r.statut === "ok") {
        purgerNavigateur(); // changement de vue : le tiroir de Jules est vidé, aucune question d'une autre vue ne reste (D-101)
        try { sessionStorage.setItem(CLE_NOTIFICATION_VUE, cible); } catch { /* notification impossible : le changement reste valide */ }
        window.location.assign("/"); // rechargement complet sur l'accueil de la nouvelle vue
        return;
      }
      setErreur(r.statut === "refuse" ? VUE.indisponible : r.statut === "session" ? VUE.perimee : VUE.erreurChangement);
    } catch {
      setErreur(VUE.erreurChangement);
    }
    setEncours(false);
    setOuvert(false);
  };

  const choisir = (cible: Vue) => {
    if (cible === vue || encours) return;
    if (formulairesModifies().length > 0) {
      setOuvert(false);
      setAttente(cible);
    } else void changer(cible);
  };

  const clavier = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "Escape") {
      setOuvert(false);
      bouton.current?.focus();
    } else if (e.key === "ArrowDown") { e.preventDefault(); setActif((a) => (a + 1) % vues.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActif((a) => (a - 1 + vues.length) % vues.length); }
  };

  const menu = (
    <ul role="menu" aria-label={VUE.changer} className={variante === "bande" ? s.feuilleVue : s.menuVue} onKeyDown={clavier} id={`${id}-menu`}>
      {vues.map((v, i) => (
        <li key={v} role="none">
          <button
            type="button" role="menuitemradio" aria-checked={v === vue} data-vue={v} tabIndex={i === actif ? 0 : -1}
            className={s.choixVue} disabled={v === vue || encours} autoFocus={i === actif && !ouvertInitial}
            onClick={() => choisir(v)}
          >
            <span className={s.choixVueTitre}>
              <Icone nom={ICONES[v]} taille={18} /> {v === vue && <span aria-hidden="true">✔ </span>}{VUE.noms[v]}
              {v === vue && <span className={s.vueActuelle}> {VUE.actuelle}</span>}
            </span>
            <span className={s.choixVueAide}>{VUE.explications[v]}</span>
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <div className={variante === "bande" ? s.bandeVue : s.selecteurVue} data-selecteur={id} data-vue={vue}>
      <button
        ref={bouton} type="button" className={variante === "bande" ? s.declencheurBande : s.pastilleVue} data-vue={vue}
        aria-haspopup="menu" aria-expanded={ouvert} aria-controls={`${id}-menu`} aria-label={VUE.ouvrirMenu(VUE.noms[vue])}
        onClick={() => setOuvert((o) => !o)}
      >
        <Icone nom={ICONES[vue]} taille={16} /> <span>{VUE.noms[vue]}</span>
        <span aria-hidden="true" className={s.chevron}>{variante === "bande" ? (ouvert ? "▾" : "▴") : "▾"}</span>
        {variante === "bande" && <span className={s.changerTexte}>{VUE.changer}</span>}
      </button>
      {ouvert && menu}
      {erreur && <p className={s.erreurVue} role="alert">{erreur}</p>}
      {attente && (
        <FenetreConfirmation
          titre={VUE.fenetreTitre}
          libelleAnnuler={VUE.fenetreRester} libelleConfirmer={VUE.fenetreChanger}
          onAnnuler={() => setAttente(null)} onConfirmer={() => { const v = attente; setAttente(null); void changer(v); }}
          enCours={encours}
        >
          <p>{VUE.fenetreTexte(formulairesModifies().join(", "))}</p>
        </FenetreConfirmation>
      )}
    </div>
  );
}

/** Notification de 6 s « Tu es passé(e) en Vue … » au premier affichage après un changement (M-VUE-06). Rien n'est mémorisé ensuite. */
export function NotificationVue() {
  const [nom, setNom] = useState<string | null>(null);
  useEffect(() => {
    try {
      const v = sessionStorage.getItem(CLE_NOTIFICATION_VUE);
      if (v) {
        sessionStorage.removeItem(CLE_NOTIFICATION_VUE);
        if (VUE.noms[v]) setNom(VUE.noms[v]);
      }
    } catch { /* mémoire de l'onglet indisponible */ }
  }, []);
  if (!nom) return null;
  return <Toast type="info" onFermer={() => setNom(null)}>{VUE.passe(nom)}</Toast>;
}

/** Encadré « Tes droits ont changé » (RG-GTA-99 point 2, M-VUE-03) : ne se ferme pas tout seul ; « J'ai compris » ne mémorise rien. */
export function EncadreDroitsChanges({ vue }: { vue: Vue }) {
  const [ferme, setFerme] = useState(false);
  if (ferme) return null;
  return (
    <Banniere
      statut="attention" role="alert" icone="attention"
      action={<Bouton variante="secondaire" onClick={() => setFerme(true)}>{VUE.compris}</Bouton>}
    >
      <p><strong>{VUE.droitsChanges(VUE.noms[vue])}</strong> {VUE.droitsChangesAide}</p>
    </Banniere>
  );
}
