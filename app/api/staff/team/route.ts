import { NextResponse } from "next/server";
import { currentGymUser, hasRole } from "@/lib/auth/current-user";
import { database } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  try {
    const staff = await currentGymUser();
    if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (!hasRole(staff, ["manager", "owner"])) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const sql = database();
    const trainers = await sql`SELECT id, full_name, email FROM gym_users WHERE role = 'trainer' ORDER BY full_name`;
    return NextResponse.json({ trainers });
  } catch {
    return NextResponse.json({ error: "Team could not be loaded." }, { status: 503 });
  }
}
