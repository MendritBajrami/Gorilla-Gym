import { GetObjectCommand } from "@aws-sdk/client-s3";
import { NextResponse } from "next/server";
import { currentGymUser, hasRole } from "@/lib/auth/current-user";
import { database } from "@/lib/db";
import { CV_BUCKET, storage } from "@/lib/storage";

export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const staff = await currentGymUser();
    if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (!hasRole(staff, ["manager", "owner"])) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const { id } = await context.params;
    if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Invalid application." }, { status: 400 });
    const sql = database();
    const rows = await sql`SELECT cv_object_key FROM job_applications WHERE id = ${id} LIMIT 1`;
    if (!rows.length) return NextResponse.json({ error: "Application not found." }, { status: 404 });
    const result = await storage().send(new GetObjectCommand({ Bucket: CV_BUCKET, Key: String(rows[0].cv_object_key) }));
    const data = await result.Body?.transformToByteArray();
    if (!data) return NextResponse.json({ error: "CV could not be opened." }, { status: 404 });
    const contentType = result.ContentType || "application/octet-stream";
    const responseBytes = new Uint8Array(data.length);
    responseBytes.set(data);
    return new Response(responseBytes.buffer as ArrayBuffer, { headers: {
      "Content-Type": contentType,
      "Content-Disposition": contentType === "application/pdf" ? "inline; filename=application-cv.pdf" : "attachment; filename=application-cv.docx",
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    } });
  } catch {
    return NextResponse.json({ error: "CV could not be opened." }, { status: 503 });
  }
}
