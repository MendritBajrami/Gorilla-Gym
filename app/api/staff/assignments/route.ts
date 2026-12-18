import { NextResponse } from "next/server";
import { currentGymUser, hasRole } from "@/lib/auth/current-user";
import { database } from "@/lib/db";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const manager = await currentGymUser();
    if (!manager) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (!hasRole(manager, ["manager", "owner"])) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    const values = body as Record<string, unknown>;
    const trainerId = Number(values.trainerId);
    const memberId = Number(values.memberId);
    if (!Number.isInteger(trainerId) || !Number.isInteger(memberId) || trainerId < 1 || memberId < 1) {
      return NextResponse.json({ error: "Choose a trainer and member." }, { status: 400 });
    }
    const sql = database();
    const trainers = await sql`SELECT 1 FROM gym_users WHERE id = ${trainerId} AND role = 'trainer' LIMIT 1`;
    const members = await sql`SELECT 1 FROM gym_users WHERE id = ${memberId} AND role = 'member' LIMIT 1`;
    if (!trainers.length || !members.length) return NextResponse.json({ error: "Trainer or member not found." }, { status: 404 });
    await sql`INSERT INTO staff_assignments (trainer_id, member_id, assigned_by)
      VALUES (${trainerId}, ${memberId}, ${manager.id}) ON CONFLICT (trainer_id, member_id) DO NOTHING`;
    return NextResponse.json({ assigned: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Trainer assignment could not be saved." }, { status: 503 });
  }
}

export async function DELETE(request: Request) {
  try {
    const manager = await currentGymUser();
    if (!manager) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (!hasRole(manager, ["manager", "owner"])) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const { searchParams } = new URL(request.url);
    const trainerId = Number(searchParams.get("trainerId"));
    const memberId = Number(searchParams.get("memberId"));
    if (!Number.isInteger(trainerId) || !Number.isInteger(memberId)) return NextResponse.json({ error: "Invalid assignment." }, { status: 400 });
    const sql = database();
    await sql`DELETE FROM staff_assignments WHERE trainer_id = ${trainerId} AND member_id = ${memberId}`;
    return NextResponse.json({ removed: true });
  } catch {
    return NextResponse.json({ error: "Trainer assignment could not be removed." }, { status: 503 });
  }
}
