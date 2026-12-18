import type { Metadata } from "next";
import CatalogPage from "@/components/CatalogPage";

export const metadata: Metadata = {
  title: "Suplementet | Gorilla Gym",
  description: "Zbulo suplementet dhe artikujt e ushqimit sportiv në Gorilla Gym, Fushë Kosovë.",
};

export default function SupplementsPage() {
  return <CatalogPage kind="supplements" />;
}
