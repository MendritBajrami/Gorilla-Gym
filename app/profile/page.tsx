import type { Metadata } from "next";
import MemberProfile from "@/components/MemberProfile";

export const metadata: Metadata = { title: "Profili | Gorilla Gym", robots: { index: false, follow: false } };

export default function ProfilePage() { return <MemberProfile />; }
