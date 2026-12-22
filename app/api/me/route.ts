import { NextResponse } from "next/server";
import { currentGymUser } from "@/lib/auth/current-user";
import { database } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  try {
    const user = await currentGymUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const sql = database();
    const [memberships, history, requests] = await Promise.all([
      sql`SELECT plan_name, price_eur, starts_on, ends_on,
                 GREATEST(0, ends_on - CURRENT_DATE)::int AS days_left
          FROM memberships
          WHERE member_id = ${user.id} AND status = 'active' AND ends_on >= CURRENT_DATE
          ORDER BY ends_on DESC LIMIT 1`,
      sql`SELECT plan_name, price_eur, starts_on, ends_on, status
          FROM memberships WHERE member_id = ${user.id}
          ORDER BY ends_on DESC LIMIT 12`,
      sql`SELECT id, request_type, plan_name, duration_days, price_eur, status, created_at
          FROM membership_requests WHERE member_id = ${user.id}
          ORDER BY created_at DESC LIMIT 10`,
    ]);
    return NextResponse.json({ user, currentMembership: memberships[0] ?? null, history, requests });
  } catch {
    return NextResponse.json({ error: "Could not load your profile." }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await currentGymUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid profile." }, { status: 400 });
    const values = body as Record<string, unknown>;
    const fullName = typeof values.fullName === "string" ? values.fullName.trim().slice(0, 100) : "";
    const phone = typeof values.phone === "string" ? values.phone.trim().slice(0, 40) : "";
    const gender = values.gender === "women" || values.gender === "men" ? values.gender : "";
    if (fullName.length < 2 || phone.replace(/\D/g, "").length < 7) {
      return NextResponse.json({ error: "Enter your name and a valid phone number." }, { status: 400 });
    }
    const sql = database();
    await sql`ALTER TABLE gym_users ADD COLUMN IF NOT EXISTS gender TEXT NOT NULL DEFAULT ''`;
    if (gender) {
      await sql`UPDATE gym_users
        SET full_name = ${fullName},
            phone = ${phone},
            gender = CASE WHEN gender IN ('women','men') THEN gender ELSE ${gender} END,
            updated_at = now()
        WHERE id = ${user.id}`;
    } else {
      await sql`UPDATE gym_users SET full_name = ${fullName}, phone = ${phone}, updated_at = now() WHERE id = ${user.id}`;
    }
    return NextResponse.json({ saved: true });
  } catch {
    return NextResponse.json({ error: "Profile could not be saved." }, { status: 503 });
  }
}
