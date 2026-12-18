import type { Metadata } from "next";
import CareersPage from "@/components/CareersPage";

export const metadata: Metadata = {
  title: "Punësohu te ne | Gorilla Gym",
  description: "Apliko për pozitat e hapura në Gorilla Gym, Fushë Kosovë.",
};

export default function Careers() { return <CareersPage />; }
