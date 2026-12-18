import type { Metadata } from "next";
import StaffDashboard from "@/components/StaffDashboard";

export const metadata: Metadata = { title: "Paneli i ekipit | Gorilla Gym", robots: { index: false, follow: false } };

export default function StaffPage() { return <StaffDashboard />; }
