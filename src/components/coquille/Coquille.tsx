"use client";
/**
 * Coquille de l'application connectée : C-20 barre latérale (≥ 1024 px), C-22 en-tête mobile
 * et C-21 barre du bas (< 1024 px), M-03 astuce de Jules, pied de page « données fictives ».
 * Le rôle et le compteur d'incohérences sont calculés sur le serveur et transmis ici ;
 * le compteur n'existe que pour un RH_ADMIN actif (INC-01).
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { JulesAvatar, JulesSidebarTip } from "@/components/jules/Jules";
import { Avatar, PiedDePage } from "@/components/ui/base";
import { Icone } from "@/components/ui/Icone";
import { URL_SUIVI, urlSuivi } from "@/lib/liens";
import { ALT_JULES, ASTUCES, NAVIGATION, ROLES, VUE } from "@/lib/libelles";
import GardeInactivite from "./GardeInactivite";
import SelecteurVue, { EncadreDroitsChanges, NotificationVue } from "./SelecteurVue";
import { entreesBas, entreesLaterales, estActive, type ExtrasNav, type Role } from "./navigation";
import s from "./coquille.module.css";

/** Vue active (R-18) : affichée seulement si la personne a au moins 2 vues. La bascule viendra plus tard. */
export type VueCoquille = "rh" | "manager" | "collaborateur";

export interface ProfilCoquille {
  prenom: string;
  nom: string;
  role: Role;
}

/** Astuce de la barre latérale selon la page ; null = zone sans Jules (détail d'une incohérence). */
function astucePour(chemin: string, role: Role) {
  if (/^\/administration\/incoherences\/(?!historique)[^/]+$/.test(chemin)) return null; // E-08 : données sensibles
  // Absences : jamais de Jules sur une page qui peut contenir une Maladie (liste du RH, détail, décisions) : charte §5.2
  if (chemin.startsWith("/absences/a-valider")) return role === "RH_ADMIN" ? null : { ...ASTUCES.refus, pose: "officiel" as const, alt: ALT_JULES.officiel };
  if (chemin.startsWith("/absences/demande") || chemin.startsWith("/absences/mes-decisions") || chemin.startsWith("/absences/nouvelle") || chemin.startsWith("/agenda")) return null;
  if (chemin.startsWith("/administration/delegation")) return { ...ASTUCES.delegation, pose: "officiel" as const, alt: ALT_JULES.officiel };
  if (chemin.startsWith("/absences")) return { ...ASTUCES.absences, pose: "officiel" as const, alt: ALT_JULES.officiel };
  if (chemin.startsWith(URL_SUIVI)) return { ...ASTUCES.historiques, pose: "officiel" as const, alt: ALT_JULES.officiel };
  if (chemin.startsWith("/administration")) return { ...ASTUCES.import, pose: "ordi" as const, alt: ALT_JULES.ordi };
  if (chemin.startsWith("/moi")) return { ...ASTUCES.moi, pose: "presente" as const, alt: ALT_JULES.presente };
  return { ...ASTUCES.accueil, pose: "officiel" as const, alt: ALT_JULES.officiel };
}

/** Titre et retour de l'en-tête mobile selon la page. */
function enTetePour(chemin: string): { titre: string; retour: string } | null {
  if (chemin === "/") return null;
  if (chemin === "/moi") return { titre: NAVIGATION.moi, retour: "/" };
  if (chemin === "/collaborateurs") return { titre: "", retour: "/" };
  if (/^\/collaborateurs\/[^/]+$/.test(chemin)) return { titre: "", retour: "/collaborateurs" };
  if (chemin === "/absences/nouvelle") return { titre: "", retour: "/absences" };
  if (/^\/absences\/demande\/[^/]+$/.test(chemin)) return { titre: "", retour: "/absences" };
  if (chemin.startsWith("/absences")) return { titre: NAVIGATION.absences, retour: "/" };
  if (chemin === "/agenda") return { titre: NAVIGATION.agenda, retour: "/" };
  if (chemin === "/administration/delegation") return { titre: NAVIGATION.delegation, retour: "/administration" };
  if (chemin === "/administration") return { titre: NAVIGATION.administration, retour: "/" };
  if (chemin.startsWith(URL_SUIVI)) return { titre: NAVIGATION.suivi, retour: "/administration" };
  if (chemin.startsWith("/administration/import/rapports")) return { titre: "Rapport d'import", retour: urlSuivi("imports") };
  if (chemin.startsWith("/administration/import")) return { titre: NAVIGATION.import, retour: "/administration" };
  if (/^\/administration\/incoherences\/[^/]+$/.test(chemin)) return { titre: NAVIGATION.incoherences, retour: urlSuivi("incoherences") };
  return { titre: "", retour: "/" };
}

export default function Coquille({
  profil, incoherences, seDeconnecter, vue, vues, roleNav, droitsChanges, extras, children,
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
  vue?: VueCoquille | null;
  incoherences: number | null;
  seDeconnecter: () => Promise<void>;
  children: ReactNode;
}) {
  const chemin = usePathname() ?? "/";
  const lat = entreesLaterales(roleNav ?? profil.role, incoherences, extras);
  const bas = entreesBas(roleNav ?? profil.role, incoherences, extras);
  const astuce = astucePour(chemin, profil.role);
  const enTete = enTetePour(chemin);
  let groupeCourant: string | undefined;

  return (
    <div className={s.app}>
      <GardeInactivite />
      <nav className={s.laterale} aria-label={NAVIGATION.etiquette}>
        <Link href="/" className={s.logo}>
          jules<span className={s.point}>.</span>
          <span className="sr-only"> — {NAVIGATION.accueil}</span>
        </Link>
        <p className={s.espace}>{NAVIGATION.espace[profil.role]}</p>
        {vue && vues && vues.length >= 2 && <SelecteurVue vue={vue} vues={vues} variante="laterale" />}
        <ul className={s.liens}>
          {lat.map((e) => {
            const titreGroupe = e.groupe && e.groupe !== groupeCourant ? e.groupe : null;
            groupeCourant = e.groupe;
            const actif = estActive(e.href, chemin, lat.map((x) => x.href));
            return (
              <li key={e.href}>
                {titreGroupe && <p className={s.groupe} aria-hidden="true">{titreGroupe}</p>}
                <Link href={e.href} className={s.lien} aria-current={actif ? "page" : undefined}>
                  <span>{e.libelle}</span>
                  {e.compteur !== undefined && (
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
          {astuce && <JulesSidebarTip titre={astuce.titre} texte={astuce.texte} pose={astuce.pose} alt={astuce.alt} />}
          <Link href="/moi" className={s.profil} aria-current={chemin === "/moi" ? "page" : undefined} aria-label={NAVIGATION.profilLien(profil.prenom, profil.nom, ROLES[profil.role])}>
            <Avatar prenom={profil.prenom} nom={profil.nom} taille={40} />
            <span className={s.profilTexte} aria-hidden="true">
              <span>{profil.prenom} {profil.nom}</span>
              <span className={s.profilRole}>{ROLES[profil.role]}</span>
            </span>
          </Link>
          <form action={seDeconnecter}>
            <button type="submit" className={s.deconnexion}>
              <Icone nom="sortie" taille={18} /> {NAVIGATION.seDeconnecter}
            </button>
          </form>
        </div>
      </nav>

      <div className={s.principal}>
        <header className={s.enTete}>
          {enTete ? (
            <>
              <Link href={enTete.retour} className={s.retour}>
                <Icone nom="retour" /> {NAVIGATION.retour}
              </Link>
              {enTete.titre && <p className={s.titreEnTete}>{enTete.titre}</p>}
            </>
          ) : (
            <>
              <JulesAvatar alt={ALT_JULES.joie} taille={48} />
              <span className={s.enTeteMarque}>
                <span className={s.logo}>jules<span className={s.point}>.</span></span>
                <span className={s.sousTitre}>{NAVIGATION.espace[profil.role]}</span>
              </span>
            </>
          )}
          {/* D-052 : le bloc nom + rôle est le point d'accès au profil et à la déconnexion (page /moi), aussi sur téléphone */}
          <Link href="/moi" className={s.profilEnTete} aria-current={chemin === "/moi" ? "page" : undefined} aria-label={NAVIGATION.profilLien(profil.prenom, profil.nom, ROLES[profil.role])}>
            <Avatar prenom={profil.prenom} nom={profil.nom} taille={40} />
            <span className={s.profilTexteEnTete} aria-hidden="true">
              <span>{profil.prenom} {profil.nom}</span>
              <span className={s.profilRole}>{ROLES[profil.role]}</span>
            </span>
          </Link>
        </header>

        <main className={s.contenu} id="contenu">
          <NotificationVue />
          {droitsChanges && vue && <EncadreDroitsChanges vue={vue} />}
          {children}
          <PiedDePage />
        </main>
      </div>

      {vue && vues && vues.length >= 2 && <SelecteurVue vue={vue} vues={vues} variante="bande" />}
      <nav className={s.barreBas} aria-label={NAVIGATION.etiquetteBas}>
        <ul>
          {bas.map((e) => {
            const actif = estActive(e.href, chemin, bas.map((x) => x.href));
            return (
              <li key={e.href}>
                <Link href={e.href} className={s.entree} aria-current={actif ? "page" : undefined}>
                  <Icone nom={e.icone} taille={22} />
                  <span>{e.libelle}</span>
                  {e.compteur !== undefined && e.compteur > 0 && (
                    <span className={s.pastille}>
                      <span aria-hidden="true">{e.compteur}</span>
                      <span className="sr-only">, {(e.texteCompteur ?? NAVIGATION.compteurAccessible)(e.compteur)}</span>
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
