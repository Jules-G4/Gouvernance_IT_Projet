/** Ancienne adresse (D-076) : redirige vers la page « Imports » en gardant l'onglet demandé (anciens noms acceptés). */
import { redirect } from "next/navigation";
import { ongletDepuis, urlImports } from "@/lib/liens";

export default async function AncienSuiviImports({ searchParams }: { searchParams: Promise<{ onglet?: string | string[] }> }) {
  redirect(urlImports(ongletDepuis((await searchParams).onglet)));
}
