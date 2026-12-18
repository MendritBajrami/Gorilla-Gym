import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";

export const metadata: Metadata = { title: "Hyrje për ekipin | Gorilla Gym", robots: { index: false, follow: false } };

export default function StaffLoginPage() { return <AuthForm staffOnly />; }
