import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JobApplicationForm from "@/components/JobApplicationForm";

export const metadata: Metadata = { title: "Aplikim për punë | Gorilla Gym", robots: { index: false, follow: false } };

const roles = new Set(["receptionist", "cleaner", "trainer"]);

export default async function ApplyForRole({ params }: { params: Promise<{ role: string }> }) {
  const { role } = await params;
  if (!roles.has(role)) notFound();
  return <JobApplicationForm role={role as "receptionist" | "cleaner" | "trainer"} />;
}
