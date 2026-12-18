import { NextResponse } from "next/server";
import { currentGymUser, hasRole } from "@/lib/auth/current-user";
import { database } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  try {
    const manager = await currentGymUser();
    if (!manager) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (!hasRole(manager, ["manager", "owner"])) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const sql = database();
    const applications = await sql`SELECT id, role, full_name, email, phone, city, experience, status, created_at
      FROM job_applications ORDER BY created_at DESC LIMIT 200`;
    return NextResponse.json({ applications });
  } catch {
    return NextResponse.json({ error: "Aplikimet nuk u ngarkuan." }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  try {
    const manager = await currentGymUser();
    if (!manager) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (!hasRole(manager, ["manager", "owner"])) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const body: unknown = await request.json();
    const values = body && typeof body === "object" ? body as Record<string, unknown> : {};
    const id = typeof values.id === "string" ? values.id : "";
    const status = values.status;
    if (!/^[0-9a-f-]{36}$/i.test(id) || !(status === "new" || status === "reviewing" || status === "accepted" || status === "rejected")) {
      return NextResponse.json({ error: "Invalid application status." }, { status: 400 });
    }
    const sql = database();
    const rows = await sql`UPDATE job_applications SET status = ${status} WHERE id = ${id} RETURNING id`;
    return rows.length ? NextResponse.json({ updated: true }) : NextResponse.json({ error: "Application not found." }, { status: 404 });
  } catch {
    return NextResponse.json({ error: "Application status could not be updated." }, { status: 503 });
  }
}
