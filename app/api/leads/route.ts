import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request" }, { status: 400 }); }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const lead = body as Record<string, unknown>;
  const name = typeof lead.name === "string" ? lead.name.trim().slice(0, 120) : "";
  const phone = typeof lead.phone === "string" ? lead.phone.trim().slice(0, 40) : "";
  const gender = typeof lead.gender === "string" ? lead.gender.slice(0, 40) : "";
  const plan = typeof lead.plan === "string" ? lead.plan.slice(0, 80) : "";
  if (name.length < 2 || phone.replace(/\D/g, "").length < 7) return NextResponse.json({ error: "Name and valid phone are required" }, { status: 400 });
  if (!process.env.DATABASE_URL) return NextResponse.json({ saved: false }, { status: 202 });
  try {
    const rate = await checkRateLimit(request, "lead", 10, 60 * 60);
    if (!rate.allowed) return NextResponse.json({ error: "Too many requests. Try again later." }, { status: 429, headers: { "Retry-After": String(rate.retryAfter) } });
    const sql = neon(process.env.DATABASE_URL);
    await sql`INSERT INTO leads (name, phone, gender, plan) VALUES (${name}, ${phone}, ${gender}, ${plan})`;
    return NextResponse.json({ saved: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Lead could not be saved" }, { status: 503 });
  }
}
