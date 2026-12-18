import { NextResponse } from "next/server";
import { currentGymUser, hasRole } from "@/lib/auth/current-user";
import { database } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  try {
    const staff = await currentGymUser();
    if (!staff || !hasRole(staff, ["trainer", "manager", "owner"])) return NextResponse.json({ error: "Forbidden" }, { status: staff ? 403 : 401 });
    const sql = database();
    const rows = staff.role === "trainer"
      ? await sql`SELECT g.id, g.auth_user_id, g.full_name, g.email, g.phone, g.fitness_id,
                         m.plan_name, m.ends_on, GREATEST(0, m.ends_on - CURRENT_DATE)::int AS days_left
                  FROM staff_assignments sa JOIN gym_users g ON g.id = sa.member_id
                  LEFT JOIN LATERAL (SELECT plan_name, ends_on FROM memberships WHERE member_id = g.id AND status = 'active' AND ends_on >= CURRENT_DATE ORDER BY ends_on DESC LIMIT 1) m ON true
                  WHERE sa.trainer_id = ${staff.id} ORDER BY g.full_name`
      : await sql`SELECT g.id, g.auth_user_id, g.full_name, g.email, g.phone, g.fitness_id,
                         m.plan_name, m.ends_on, GREATEST(0, m.ends_on - CURRENT_DATE)::int AS days_left,
                         g.role
                  FROM gym_users g
                  LEFT JOIN LATERAL (SELECT plan_name, ends_on FROM memberships WHERE member_id = g.id AND status = 'active' AND ends_on >= CURRENT_DATE ORDER BY ends_on DESC LIMIT 1) m ON true
                  WHERE g.role = 'member' ORDER BY g.full_name LIMIT 300`;
    return NextResponse.json({ members: rows });
  } catch {
    return NextResponse.json({ error: "Members could not be loaded." }, { status: 503 });
  }
}
