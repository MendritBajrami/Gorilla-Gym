import { NextResponse } from "next/server";
import { currentGymUser } from "@/lib/auth/current-user";
import { database } from "@/lib/db";

export const runtime = "nodejs";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const owner = await currentGymUser();
    if (!owner) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const configuredOwner = process.env.OWNER_EMAIL?.trim().toLowerCase();
    if (!configuredOwner || owner.email.trim().toLowerCase() !== configuredOwner || owner.role !== "owner") {
      return NextResponse.json({ error: "Only the owner can approve membership requests." }, { status: 403 });
    }
    const { id } = await context.params;
    const requestId = Number(id);
    const body: unknown = await request.json();
    const action = body && typeof body === "object" ? (body as Record<string, unknown>).action : "";
    if (!Number.isInteger(requestId) || requestId < 1 || !(action === "approve" || action === "reject")) {
      return NextResponse.json({ error: "Invalid review action." }, { status: 400 });
    }
    const sql = database();
    if (action === "reject") {
      const rows = await sql`UPDATE membership_requests SET status = 'rejected', reviewed_by = ${owner.id}, reviewed_at = now()
        WHERE id = ${requestId} AND status = 'pending' RETURNING id`;
      return rows.length ? NextResponse.json({ reviewed: "rejected" }) : NextResponse.json({ error: "Request is no longer pending." }, { status: 409 });
    }
    const rows = await sql`
      WITH approved AS (
        UPDATE membership_requests SET status = 'approved', reviewed_by = ${owner.id}, reviewed_at = now()
        WHERE id = ${requestId} AND status = 'pending'
        RETURNING member_id, plan_name, duration_days, price_eur, request_type
      ), period AS (
        SELECT approved.member_id, approved.plan_name, approved.price_eur, approved.duration_days,
          CASE WHEN approved.request_type = 'renewal' THEN GREATEST(CURRENT_DATE,
            COALESCE((SELECT MAX(ends_on) + 1 FROM memberships WHERE member_id = approved.member_id AND status = 'active'), CURRENT_DATE))
          ELSE CURRENT_DATE END AS start_date
        FROM approved
        WHERE approved.member_id IS NOT NULL
      ), inserted AS (
        INSERT INTO memberships (member_id, plan_name, price_eur, starts_on, ends_on, approved_by)
        SELECT member_id, plan_name, price_eur, start_date, start_date + duration_days, ${owner.id} FROM period
        RETURNING id
      ) SELECT id FROM approved`;
    return rows.length ? NextResponse.json({ reviewed: "approved" }) : NextResponse.json({ error: "Request is no longer pending." }, { status: 409 });
  } catch {
    return NextResponse.json({ error: "Membership request could not be reviewed." }, { status: 503 });
  }
}
