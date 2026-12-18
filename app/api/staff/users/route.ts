import { NextResponse } from "next/server";
import { currentGymUser } from "@/lib/auth/current-user";
import { database } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  try {
    const owner = await currentGymUser();
    if (!owner) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (owner.role !== "owner") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const sql = database();
    const users = await sql`SELECT id, full_name, email, phone, role, fitness_id FROM gym_users ORDER BY role, full_name LIMIT 500`;
    return NextResponse.json({ users });
  } catch {
    return NextResponse.json({ error: "Accounts could not be loaded." }, { status: 503 });
  }
}
