/** Toute autre adresse sous /administration : « Accès refusé » pour qui n'est pas RH_ADMIN actif,
 *  sans dire si la page existe (P-07) ; page introuvable sinon. */
import { rhAdminOuRefus } from "@/lib/refus";
import { notFound } from "next/navigation";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { rhAdminActif } from "@/lib/session";

export default async function AutreAdresseAdministration() {
  if (!(await rhAdminOuRefus("administration"))) return <AccesRefuse />;
  notFound();
}
