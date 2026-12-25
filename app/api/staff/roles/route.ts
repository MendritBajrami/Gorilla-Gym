import { NextResponse } from "next/server";
import { currentGymUser } from "@/lib/auth/current-user";
import { database } from "@/lib/db";

export const runtime = "nodejs";

export async function PATCH(request: Request) {
  try {
    const owner = await currentGymUser();
    if (!owner) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (owner.role !== "owner") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    const values = body as Record<string, unknown>;
    const userId = Number(values.userId);
    const role = values.role;
    if (!Number.isInteger(userId) || userId < 1 || !(role === "member" || role === "trainer" || role === "manager" || role === "cleaner")) {
      return NextResponse.json({ error: "Choose a valid account and role." }, { status: 400 });
    }
    const sql = database();
    const result = await sql`UPDATE gym_users SET role = ${role}, updated_at = now() WHERE id = ${userId} AND role <> 'owner' RETURNING id, full_name, email, role`;
    if (!result.length) return NextResponse.json({ error: "Account not found." }, { status: 404 });
    return NextResponse.json({ user: result[0] });
  } catch {
    return NextResponse.json({ error: "Role could not be updated." }, { status: 503 });
  }
}
