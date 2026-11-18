/** Ancienne adresse (D-078) : l'agenda est un widget de l'accueil. */
import { redirect } from "next/navigation";

export default async function AncienAgenda({ searchParams }: { searchParams: Promise<{ semaine?: string }> }) {
  const { semaine } = await searchParams;
  redirect(semaine && /^\d{4}-\d{2}-\d{2}$/.test(semaine) ? `/?agenda=${semaine}` : "/");
}
