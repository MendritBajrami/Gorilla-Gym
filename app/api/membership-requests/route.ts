import { NextResponse } from "next/server";
import { currentGymUser, hasRole } from "@/lib/auth/current-user";
import { database } from "@/lib/db";
import { business } from "@/lib/data";

export const runtime = "nodejs";

async function ensureMembershipRequestSchema(sql: ReturnType<typeof database>) {
  await sql`ALTER TABLE membership_requests ADD COLUMN IF NOT EXISTS prospect_name TEXT NOT NULL DEFAULT ''`;
  await sql`ALTER TABLE membership_requests ADD COLUMN IF NOT EXISTS prospect_email TEXT NOT NULL DEFAULT ''`;
  await sql`ALTER TABLE membership_requests ADD COLUMN IF NOT EXISTS prospect_personal_id TEXT NOT NULL DEFAULT ''`;
  await sql`ALTER TABLE membership_requests ALTER COLUMN member_id DROP NOT NULL`;
}

export async function GET() {
  try {
    const user = await currentGymUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const sql = database();
    let hasProspectColumns = true;
    try {
      await ensureMembershipRequestSchema(sql);
    } catch {
      hasProspectColumns = false;
    }

    if (user.role === "member") {
      const rows = hasProspectColumns
        ? await sql`SELECT r.id, r.request_type, r.plan_name, r.duration_days, r.price_eur, r.status,
                           r.created_at, g.full_name AS member_name, g.email AS member_email, g.fitness_id,
                           COALESCE(r.prospect_name, '') AS prospect_name,
                           COALESCE(r.prospect_email, '') AS prospect_email,
                           COALESCE(r.prospect_personal_id, '') AS prospect_personal_id
                    FROM membership_requests r LEFT JOIN gym_users g ON g.id = r.member_id
                    WHERE r.member_id = ${user.id} ORDER BY r.created_at DESC LIMIT 30`
        : await sql`SELECT r.id, r.request_type, r.plan_name, r.duration_days, r.price_eur, r.status,
                           r.created_at, g.full_name AS member_name, g.email AS member_email, g.fitness_id,
                           '' AS prospect_name, '' AS prospect_email, '' AS prospect_personal_id
                    FROM membership_requests r JOIN gym_users g ON g.id = r.member_id
                    WHERE r.member_id = ${user.id} ORDER BY r.created_at DESC LIMIT 30`;
      return NextResponse.json({ requests: rows });
    }

    if (user.role === "trainer") {
      const rows = hasProspectColumns
        ? await sql`SELECT r.id, r.request_type, r.plan_name, r.duration_days, r.price_eur, r.status,
                           r.created_at, g.full_name AS member_name, g.email AS member_email, g.fitness_id,
                           COALESCE(r.prospect_name, '') AS prospect_name,
                           COALESCE(r.prospect_email, '') AS prospect_email,
                           COALESCE(r.prospect_personal_id, '') AS prospect_personal_id
                    FROM membership_requests r LEFT JOIN gym_users g ON g.id = r.member_id
                    JOIN staff_assignments sa ON sa.member_id = r.member_id
                    WHERE sa.trainer_id = ${user.id} ORDER BY r.created_at DESC LIMIT 100`
        : await sql`SELECT r.id, r.request_type, r.plan_name, r.duration_days, r.price_eur, r.status,
                           r.created_at, g.full_name AS member_name, g.email AS member_email, g.fitness_id,
                           '' AS prospect_name, '' AS prospect_email, '' AS prospect_personal_id
                    FROM membership_requests r JOIN gym_users g ON g.id = r.member_id
                    JOIN staff_assignments sa ON sa.member_id = g.id
                    WHERE sa.trainer_id = ${user.id} ORDER BY r.created_at DESC LIMIT 100`;
      return NextResponse.json({ requests: rows });
    }

    if (!hasRole(user, ["manager", "owner"])) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const rows = hasProspectColumns
      ? await sql`SELECT r.id, r.request_type, r.plan_name, r.duration_days, r.price_eur, r.status,
                         r.created_at, g.full_name AS member_name, g.email AS member_email, g.fitness_id,
                         COALESCE(r.prospect_name, '') AS prospect_name,
                         COALESCE(r.prospect_email, '') AS prospect_email,
                         COALESCE(r.prospect_personal_id, '') AS prospect_personal_id,
                         requester.full_name AS requested_by_name
                  FROM membership_requests r LEFT JOIN gym_users g ON g.id = r.member_id
                  JOIN gym_users requester ON requester.id = r.requested_by
                  ORDER BY CASE WHEN r.status = 'pending' THEN 0 ELSE 1 END, r.created_at DESC LIMIT 200`
      : await sql`SELECT r.id, r.request_type, r.plan_name, r.duration_days, r.price_eur, r.status,
                         r.created_at, g.full_name AS member_name, g.email AS member_email, g.fitness_id,
                         '' AS prospect_name, '' AS prospect_email, '' AS prospect_personal_id,
                         requester.full_name AS requested_by_name
                  FROM membership_requests r JOIN gym_users g ON g.id = r.member_id
                  JOIN gym_users requester ON requester.id = r.requested_by
                  ORDER BY CASE WHEN r.status = 'pending' THEN 0 ELSE 1 END, r.created_at DESC LIMIT 200`;
    return NextResponse.json({ requests: rows });
  } catch {
    // Final fallback for older schema where prospect columns do not exist.
    try {
      const user = await currentGymUser();
      if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      const sql = database();
      if (user.role === "member") {
        const rows = await sql`SELECT r.id, r.request_type, r.plan_name, r.duration_days, r.price_eur, r.status,
                                     r.created_at, g.full_name AS member_name, g.email AS member_email, g.fitness_id,
                                     '' AS prospect_name, '' AS prospect_email, '' AS prospect_personal_id
                              FROM membership_requests r JOIN gym_users g ON g.id = r.member_id
                              WHERE r.member_id = ${user.id} ORDER BY r.created_at DESC LIMIT 30`;
        return NextResponse.json({ requests: rows });
      }
      if (user.role === "trainer") {
        const rows = await sql`SELECT r.id, r.request_type, r.plan_name, r.duration_days, r.price_eur, r.status,
                                     r.created_at, g.full_name AS member_name, g.email AS member_email, g.fitness_id,
                                     '' AS prospect_name, '' AS prospect_email, '' AS prospect_personal_id
                              FROM membership_requests r JOIN gym_users g ON g.id = r.member_id
                              JOIN staff_assignments sa ON sa.member_id = g.id
                              WHERE sa.trainer_id = ${user.id} ORDER BY r.created_at DESC LIMIT 100`;
        return NextResponse.json({ requests: rows });
      }
      if (!hasRole(user, ["manager", "owner"])) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      const rows = await sql`SELECT r.id, r.request_type, r.plan_name, r.duration_days, r.price_eur, r.status,
                                   r.created_at, g.full_name AS member_name, g.email AS member_email, g.fitness_id,
                                   '' AS prospect_name, '' AS prospect_email, '' AS prospect_personal_id,
                                   requester.full_name AS requested_by_name
                            FROM membership_requests r JOIN gym_users g ON g.id = r.member_id
                            JOIN gym_users requester ON requester.id = r.requested_by
                            ORDER BY CASE WHEN r.status = 'pending' THEN 0 ELSE 1 END, r.created_at DESC LIMIT 200`;
      return NextResponse.json({ requests: rows });
    } catch {
      return NextResponse.json({ error: "Requests could not be loaded." }, { status: 503 });
    }
  }
}

export async function POST(request: Request) {
  try {
    const staff = await currentGymUser();
    if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (!hasRole(staff, ["member", "trainer", "manager", "owner"])) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    const values = body as Record<string, unknown>;
    const requestType = values.requestType;
    const gender = values.gender;
    const durationDays = Number(values.durationDays);
    const plan = (gender === "men" || gender === "women")
      ? business.prices[gender].find((item) => item.days === durationDays)
      : undefined;
    if (!(requestType === "new" || requestType === "renewal" || requestType === "upgrade") || !plan) {
      return NextResponse.json({ error: "Choose a valid membership option." }, { status: 400 });
    }
    if (staff.role === "member") {
      const sql = database();
      const active = await sql`SELECT 1 FROM memberships WHERE member_id = ${staff.id} AND status = 'active' AND ends_on >= CURRENT_DATE LIMIT 1`;
      const hasActive = active.length > 0;
      if (!hasActive && requestType !== "new") return NextResponse.json({ error: "No active plan found. Choose a new membership." }, { status: 400 });
      if (hasActive && requestType === "new") return NextResponse.json({ error: "You already have an active plan." }, { status: 400 });
      // Members use the gender saved on their profile.
      const savedGender = (staff as typeof staff & { gender?: string }).gender;
      if (savedGender !== "women" && savedGender !== "men") return NextResponse.json({ error: "Set your gender in your profile first." }, { status: 400 });
      if (gender !== savedGender) return NextResponse.json({ error: "Gender does not match your profile." }, { status: 400 });
    }

    let memberId: number | null = staff.id;
    let prospectName = "";
    let prospectEmail = "";
    let prospectPersonalId = "";
    if (staff.role !== "member") {
      if (requestType === "new") {
        prospectName = typeof values.prospectName === "string" ? values.prospectName.trim().slice(0, 100) : "";
        prospectEmail = typeof values.prospectEmail === "string" ? values.prospectEmail.trim().toLowerCase().slice(0, 254) : "";
        prospectPersonalId = typeof values.prospectPersonalId === "string" ? values.prospectPersonalId.trim().slice(0, 30) : "";
        if (prospectName.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(prospectEmail) || prospectPersonalId.length < 4) {
          return NextResponse.json({ error: "Enter name, surname, email, and personal ID for the new member." }, { status: 400 });
        }
        memberId = null;
      } else {
        const requested = Number(values.memberId);
        if (!Number.isInteger(requested) || requested < 1) return NextResponse.json({ error: "Choose a member." }, { status: 400 });
        const sql = database();
        const targets = await sql`SELECT id FROM gym_users WHERE id = ${requested} AND role = 'member' LIMIT 1`;
        if (!targets.length) return NextResponse.json({ error: "Member was not found." }, { status: 404 });
        if (staff.role === "trainer") {
          const assigned = await sql`SELECT 1 FROM staff_assignments WHERE trainer_id = ${staff.id} AND member_id = ${requested} LIMIT 1`;
          if (!assigned.length) return NextResponse.json({ error: "You can only request plans for assigned members." }, { status: 403 });
        }
        memberId = requested;
      }
    }
    const note = typeof values.note === "string" ? values.note.trim().slice(0, 500) : "";
    const localizedDuration = durationDays === 365 ? "12 months" : durationDays === 180 ? "6 months" : durationDays === 90 ? "3 months" : `${durationDays} days`;
    const genderLabel = gender === "women" ? "Women" : "Men";
    const planName = `${genderLabel} ? ${localizedDuration}`;
    const sql = database();
    try { await ensureMembershipRequestSchema(sql); } catch { /* best effort; insert below will fail clearly if schema is incompatible */ }
    const rows = await sql`INSERT INTO membership_requests
        (member_id, requested_by, request_type, plan_name, duration_days, price_eur, note, prospect_name, prospect_email, prospect_personal_id)
      VALUES (${memberId}, ${staff.id}, ${requestType}, ${planName}, ${durationDays}, ${plan.price}, ${note}, ${prospectName}, ${prospectEmail}, ${prospectPersonalId})
      RETURNING id, status, plan_name, price_eur`;
    return NextResponse.json({ request: rows[0] }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Membership request could not be sent." }, { status: 503 });
  }
}
