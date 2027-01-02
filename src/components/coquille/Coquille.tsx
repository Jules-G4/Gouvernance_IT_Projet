"use client";
/**
 * Coquille de l'application connectée : C-20 barre latérale (≥ 1024 px), C-22 en-tête mobile
 * et, D-166, boutons flottants de navigation (< 1024 px, plus de barre en bas : un bouton « menu » qui déploie les entrées), M-03 astuce de Jules, pied de page (slogan).
 * Le rôle et le compteur d'incohérences sont calculés sur le serveur et transmis ici ;
 * le compteur n'existe que pour un RH_ADMIN actif (INC-01).
 */
import RetourIntelligent, { SuiviNavigation } from "@/components/ui/RetourIntelligent";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type KeyboardEvent as ClavierReact, type ReactNode } from "react";
import { JulesAvatar } from "@/components/jules/Jules";
import { Avatar, Bouton, PiedDePage } from "@/components/ui/base";
import { Icone } from "@/components/ui/Icone";
import { URL_IMPORTS, urlSuivi } from "@/lib/liens";
import { ALT_JULES, NAVIGATION, ROLES, VUE } from "@/lib/libelles";
import BoutonJules from "@/components/jules/BoutonJules";
import { FournisseurJules, type ConfigJules } from "@/components/jules/ContexteJules";
import Accompagnement from "@/components/jules/Accompagnement";
import TiroirJules from "@/components/jules/TiroirJules";
import { JULES_TIROIR } from "@/lib/libelles-jules";
import { purgerNavigateur } from "@/lib/assistant/memoire";
import GardeInactivite from "./GardeInactivite";
import GardeVue from "./GardeVue";
import Cloche from "./Cloche";
import RaccourciRecherche from "./RaccourciRecherche";
import TransitionPage from "./TransitionPage";
import SelecteurVue, { EncadreDroitsChanges, NotificationVue } from "./SelecteurVue";
import { entreesBas, entreesLaterales, estActive, type ExtrasNav, type Role } from "./navigation";
import { CLE_BARRE_LOCALE, cookieBarre, etatApresFleche, etatBarreDepuis, etatPourLargeur, LARGEURS_BARRE, SUITE, TEXTE_BARRE, type EtatBarre } from "./barre";
import jt from "@/components/jules/tiroir.module.css";
import s from "./coquille.module.css";

/** Vue active (R-18) : affichée seulement si la personne a au moins 2 vues. La bascule viendra plus tard. */
export type VueCoquille = "rh" | "manager" | "collaborateur";

export interface ProfilCoquille {
  prenom: string;
  nom: string;
  role: Role;
}

/** Titre et retour de l'en-tête mobile selon la page. */
function enTetePour(chemin: string, rh = false): { titre: string; retour: string } | null {
  if (chemin === "/") return null;
  // Point 2 de l'état des lieux UX (05/12) : ces pages ont déjà leur propre « Retour aux offres » ; pas de second retour dans l'en-tête
  if (/^\/recrutement\/(offres\/(?!nouvelle$)[^/]+|modeles-grille)$/.test(chemin)) return null;
  if (chemin === "/moi") return { titre: NAVIGATION.moi, retour: "/" };
  if (chemin === "/collaborateurs") return { titre: "", retour: "/" };
  if (/^\/collaborateurs\/[^/]+$/.test(chemin)) return { titre: "", retour: "/collaborateurs" };
  if (chemin === "/absences/nouvelle") return { titre: "", retour: "/absences" };
  if (/^\/absences\/demande\/[^/]+$/.test(chemin)) return { titre: "", retour: "/absences" };
  if (chemin.startsWith("/absences")) return { titre: rh ? NAVIGATION.tempsEtAbsences : NAVIGATION.absences, retour: "/" }; // RG-GTA-232 : « Temps et absences » en haut de page pour le RH
  if (chemin.startsWith(URL_IMPORTS)) return { titre: NAVIGATION.imports, retour: "/collaborateurs" };
  if (chemin.startsWith("/administration/import/rapports")) return { titre: "Rapport d'import", retour: urlSuivi("imports") };
  if (chemin.startsWith("/administration/import")) return { titre: NAVIGATION.import, retour: URL_IMPORTS };
  if (/^\/administration\/incoherences\/[^/]+$/.test(chemin)) return { titre: NAVIGATION.incoherences, retour: urlSuivi("incoherences") };
  return { titre: "", retour: "/" };
}

const CONFIG_JULES_VIDE: ConfigJules = { exemples: [], jeton: null, vue: "", catalogue: [] };

export default function Coquille({
  profil, incoherences, seDeconnecter, vue, vues, roleNav, droitsChanges, extras, barreInitiale = "ouvert", jules = CONFIG_JULES_VIDE, children,
}: {
  profil: ProfilCoquille;
  /** Vues autorisées (au moins 2, sinon null : pas de sélecteur) ; la vue active est `vue`. */
  vues?: VueCoquille[] | null;
  /** Rôle de la vue active : la navigation ne propose que ce que la vue permet (les pages revérifient quand même). */
  roleNav?: Role;
  /** Le serveur vient de ramener la personne à une autre vue (RG-GTA-99 point 2) : encadré « Tes droits ont changé ». */
  droitsChanges?: boolean;
  /** Pastille « à valider » et rubrique de délégation, calculées sur le serveur. */
  extras?: ExtrasNav;
  /** État mémorisé de la barre, lu par le serveur avant le premier affichage (pas de flash). */
  barreInitiale?: EtatBarre;
  /** Tiroir de Jules (D-100) : ce que le serveur sait de cette personne (questions d'exemple de son rôle et de sa vue). */
  jules?: ConfigJules;
  vue?: VueCoquille | null;
  incoherences: number | null;
  seDeconnecter: () => Promise<void>;
  children: ReactNode;
}) {
  const chemin = usePathname() ?? "/";
  useEffect(() => { setMenuFlottant(false); }, [chemin]);
  // Barre latérale à 3 états (D-080), mémorisée dans le navigateur de l'appareil ; sans effet sous 1024 px (barre du bas inchangée)
  const [barre, setBarre] = useState<EtatBarre>(barreInitiale);
  const [menuFlottant, setMenuFlottant] = useState(false);
  const appliquer = (n: EtatBarre) => {
    setBarre(n);
    try { document.cookie = cookieBarre(n); } catch { /* mémorisation impossible : l'état reste valable pour la page */ }
    try { window.localStorage.setItem(CLE_BARRE_LOCALE, n); } catch { /* sans stockage : état par défaut à chaque visite */ }
  };
  const basculer = () => appliquer(SUITE[barre]);
  // Mémoire du navigateur : relue au premier affichage (une valeur parmi 3 ; toute autre est ignorée)
  useEffect(() => {
    try {
      const v = window.localStorage.getItem(CLE_BARRE_LOCALE);
      if (v === "ouvert" || v === "compact" || v === "ferme") setBarre(etatBarreDepuis(v));
    } catch { /* stockage indisponible */ }
  }, []);
  const clavierPoignee = (e: ClavierReact<HTMLDivElement>) => {
    const n = etatApresFleche(barre, e.key);
    if (n !== barre) { e.preventDefault(); appliquer(n); }
  };
  const tirer = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const bouger = (ev: PointerEvent) => setBarre(etatPourLargeur(ev.clientX));
    const finir = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", bouger);
      window.removeEventListener("pointerup", finir);
      appliquer(etatPourLargeur(ev.clientX));
    };
    window.addEventListener("pointermove", bouger);
    window.addEventListener("pointerup", finir);
  };
  const lat = entreesLaterales(roleNav ?? profil.role, incoherences, extras);
  const bas = entreesBas(roleNav ?? profil.role, incoherences, extras);
  const enTete = enTetePour(chemin, (roleNav ?? profil.role) === "RH_ADMIN");
  const secondaires = lat.filter((e) => !bas.some((b) => b.href === e.href));
  const boutonMenu = useRef<HTMLButtonElement>(null);
  const listeMenu = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (!menuFlottant) return;
    const large = window.matchMedia("(min-width: 1024px)");
    const fermer = () => setMenuFlottant(false);
    large.addEventListener("change", fermer);
    listeMenu.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    return () => large.removeEventListener("change", fermer);
  }, [menuFlottant]);

  return (
    <FournisseurJules config={jules}>
    <div className={`${s.app} ${barre === "compact" ? s.compact : barre === "ferme" ? s.ferme : ""}`}>
      <GardeInactivite />
      {vue && <GardeVue vue={vue} />}
      <TransitionPage />
      {(roleNav ?? profil.role) !== "COLLABORATEUR" && <RaccourciRecherche />}
      <button type="button" className={s.bascule} data-bascule-menu onClick={basculer} aria-label={TEXTE_BARRE[barre]} title={TEXTE_BARRE[barre]} aria-expanded={barre !== "ferme"}>
        <Icone nom="menu" taille={20} />
      </button>
      <nav className={s.laterale} aria-label={NAVIGATION.etiquette}>
        <Link href="/" className={s.logo}>
          jules<span className={s.point}>.</span>
          <span className="sr-only"> — {NAVIGATION.accueil}</span>
        </Link>
        <p className={s.espace}>{NAVIGATION.espace[roleNav ?? profil.role]}</p>
        {vue && vues && vues.length >= 2 && <SelecteurVue vue={vue} vues={vues} variante="laterale" />}
        <ul className={s.liens}>
          {lat.map((e, index) => {
            const titreGroupe = e.groupe !== lat[index - 1]?.groupe ? e.groupe : null;
            const actif = estActive(e.href, chemin, lat.map((x) => x.href));
            return (
              <li key={e.href}>
                {titreGroupe && <h2 className={s.groupe}>{titreGroupe}</h2>}
                <Link href={e.href} className={s.lien} title={e.libelle} aria-current={actif ? "page" : undefined}>
                  <span className={s.iconeLien} aria-hidden="true"><Icone nom={e.icone} taille={20} /></span>
                  <span className={barre === "compact" ? "sr-only" : s.texteLien}>{e.libelle}</span>
                  {e.compteur !== undefined && e.compteur > 0 && (
                    <span className={s.compteur}>
                      <span aria-hidden="true">({e.compteur})</span>
                      <span className="sr-only">, {(e.texteCompteur ?? NAVIGATION.compteurAccessible)(e.compteur)}</span>
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
        <div className={s.basLaterale}>
          <Link href="/moi" className={s.profil} aria-current={chemin === "/moi" ? "page" : undefined} aria-label={NAVIGATION.profilLien(profil.prenom, profil.nom, ROLES[profil.role])}>
            <Avatar prenom={profil.prenom} nom={profil.nom} taille={40} />
            <span className={s.profilTexte} aria-hidden="true">
              <span>{profil.prenom} {profil.nom}</span>
              <span className={s.profilRole}>{ROLES[profil.role]}</span>
            </span>
          </Link>
          <form action={seDeconnecter} onSubmit={() => purgerNavigateur()}>
            <Bouton type="submit" variante="discret" pleineLargeur className={s.deconnexion}>
              <Icone nom="sortie" taille={18} /> {NAVIGATION.seDeconnecter}
            </Bouton>
          </form>
        </div>
      </nav>

      {barre !== "ferme" && (
        <div
          role="separator" aria-orientation="vertical" tabIndex={0} className={s.poignee} aria-label={JULES_TIROIR.poignee}
          aria-valuemin={0} aria-valuemax={LARGEURS_BARRE.ouvert} aria-valuenow={LARGEURS_BARRE[barre]} onKeyDown={clavierPoignee} onPointerDown={tirer}
        />
      )}
      <Suspense fallback={null}><SuiviNavigation /></Suspense>
      <div className={s.principal}>
        <div className={jt.barreHaute}><Cloche /><BoutonJules variante="bureau" /></div>
        <header className={s.enTete} data-a-retour={enTete ? "oui" : undefined}>
          {enTete ? (
            <>
              <RetourIntelligent href={enTete.retour} className={s.retour}>
                <Icone nom="retour" /> {NAVIGATION.retour}
              </RetourIntelligent>
              {enTete.titre && <p className={s.titreEnTete}>{enTete.titre}</p>}
            </>
          ) : (
            <>
              <JulesAvatar alt={ALT_JULES.joie} taille={48} />
              <span className={s.enTeteMarque}>
                <span className={s.logo}>jules<span className={s.point}>.</span></span>
                <span className={s.sousTitre}>{NAVIGATION.espace[roleNav ?? profil.role]}</span>
              </span>
            </>
          )}
          <Cloche />
          <BoutonJules variante="mobile" />
          {/* D-052 : le bloc nom + rôle est le point d'accès au profil et à la déconnexion (page /moi), aussi sur téléphone */}
          <Link href="/moi" className={s.profilEnTete} aria-current={chemin === "/moi" ? "page" : undefined} aria-label={NAVIGATION.profilLien(profil.prenom, profil.nom, ROLES[profil.role])}>
            <Avatar prenom={profil.prenom} nom={profil.nom} taille={40} />
            <span className={s.profilTexteEnTete} aria-hidden="true">
              <span>{profil.prenom} {profil.nom}</span>
              <span className={s.profilRole}>{ROLES[profil.role]}</span>
            </span>
          </Link>
        </header>

        <main className={s.contenu} id="contenu" tabIndex={-1}>
          <NotificationVue />
          {droitsChanges && vue && <EncadreDroitsChanges vue={vue} />}
          {children}
          {/* D-235 : le slogan ne reste que sur l'accueil (D-094 modifiée) : plus de bruit sur les écrans de travail */}
          <PiedDePage avecSlogan={chemin === "/"} />
        </main>
      </div>

      {vue && vues && vues.length >= 2 && <SelecteurVue vue={vue} vues={vues} variante="bande" />}
      {/* D-166 : plus de barre en bas ; un bouton flottant « menu » déploie les entrées en boutons flottants (< 1024 px) */}
      {menuFlottant && <div className={s.flottantsVoile} onClick={() => setMenuFlottant(false)} aria-hidden="true" />}
      <nav
        className={s.flottants}
        aria-label={NAVIGATION.etiquetteBas}
        onKeyDown={(event) => {
          if (event.key === "Tab" && menuFlottant) {
            const premier = listeMenu.current?.querySelector<HTMLAnchorElement>("a");
            if (event.shiftKey && event.target === premier) {
              event.preventDefault();
              boutonMenu.current?.focus();
            } else if (!event.shiftKey && event.target === boutonMenu.current) {
              event.preventDefault();
              premier?.focus();
            }
          }
          if (event.key === "Escape" && menuFlottant) {
            event.preventDefault();
            boutonMenu.current?.focus();
            setMenuFlottant(false);
          }
        }} data-bande={vue && vues && vues.length >= 2 ? "oui" : undefined}>
        {menuFlottant && (
          <ul ref={listeMenu} id="menu-flottant" className={s.flottantsListe}>
            {bas.map((e) => {
              const actif = estActive(e.href, chemin, lat.map((x) => x.href));
              return (
                <li key={e.href}>
                  <Link href={e.href} className={s.flottantLien} onClick={() => setMenuFlottant(false)} aria-current={actif ? "page" : undefined}>
                    <span className={s.flottantLibelle}>{e.libelle}</span>
                    <span className={s.flottantRond}>
                      <Icone nom={e.icone} taille={22} />
                      {e.compteur !== undefined && e.compteur > 0 && (
                        <span className={s.pastille}>
                          <span aria-hidden="true">{e.compteur}</span>
                          <span className="sr-only">, {(e.texteCompteur ?? NAVIGATION.compteurAccessible)(e.compteur)}</span>
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
            {secondaires.length > 0 && (
              <li>
                <details className={s.autres}
                  onToggle={(ev) => {
                    // En paysage, rendre les liens visibles sans déplacer la page derrière le menu.
                    const liste = listeMenu.current;
                    if (liste && ev.currentTarget.open && ev.currentTarget.contains(document.activeElement)) {
                      liste.scrollTop = liste.scrollHeight;
                    }
                  }}
                  open={secondaires.some((e) => estActive(e.href, chemin, lat.map((x) => x.href)))}>
                  <summary>{NAVIGATION.autresRubriques}</summary>
                  {secondaires.map((e) => (
                    <Link key={e.href} href={e.href} onClick={() => setMenuFlottant(false)}
                      aria-current={estActive(e.href, chemin, lat.map((x) => x.href)) ? "page" : undefined}>
                      {e.libelle}
                    </Link>
                  ))}
                </details>
              </li>
            )}
          </ul>
        )}
        <button
          ref={boutonMenu} type="button" className={s.flottantPrincipal} aria-expanded={menuFlottant} aria-controls={menuFlottant ? "menu-flottant" : undefined}
          aria-label={menuFlottant ? NAVIGATION.fermerNavigation : NAVIGATION.ouvrirNavigation} onClick={() => setMenuFlottant((o) => !o)}
        >
          <Icone nom={menuFlottant ? "croix" : "menu"} taille={26} />
        </button>
      </nav>
      <TiroirJules />
      <Accompagnement />
    </div>
    </FournisseurJules>
  );
}
