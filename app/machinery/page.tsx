import type { Metadata } from "next";
import CatalogPage from "@/components/CatalogPage";

export const metadata: Metadata = {
  title: "Makineritë | Gorilla Gym",
  description: "Eksploro pajisjet dhe makineritë e fitnesit në Gorilla Gym, Fushë Kosovë.",
};

export default function MachineryPage() {
  return <CatalogPage kind="machinery" />;
}
