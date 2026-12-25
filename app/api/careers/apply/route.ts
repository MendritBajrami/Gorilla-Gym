import { DeleteObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { NextResponse } from "next/server";
import { database } from "@/lib/db";
import { CV_BUCKET, storage } from "@/lib/storage";
import { checkRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 30;

const roles = new Set(["receptionist", "cleaner", "trainer"]);
const maxFileSize = 4 * 1024 * 1024;

export async function POST(request: Request) {
  let objectKey: string | null = null;
  let client: ReturnType<typeof storage> | null = null;
  try {
    const form = await request.formData();
    const role = String(form.get("role") || "");
    const fullName = String(form.get("fullName") || "").trim().slice(0, 120);
    const email = String(form.get("email") || "").trim().toLowerCase().slice(0, 254);
    const phone = String(form.get("phone") || "").trim().slice(0, 40);
    const city = String(form.get("city") || "").trim().slice(0, 100);
    const experience = String(form.get("experience") || "").trim().slice(0, 4000);
    const cv = form.get("cv");
    if (
      !roles.has(role) ||
      fullName.length < 2 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      phone.replace(/\D/g, "").length < 7 ||
      city.length < 2 ||
      experience.length < 8 ||
      !(cv instanceof File) ||
      cv.size < 16 ||
      cv.size > maxFileSize
    ) {
      return NextResponse.json({ error: "Plotëso të gjitha fushat dhe ngarko CV në PDF ose DOCX (maksimumi 4 MB)." }, { status: 400 });
    }
    const extension = cv.name.toLowerCase().endsWith(".pdf") ? "pdf" : cv.name.toLowerCase().endsWith(".docx") ? "docx" : "";
    const bytes = Buffer.from(await cv.arrayBuffer());
    const isPdf = extension === "pdf" && bytes.subarray(0, 5).toString("ascii") === "%PDF-";
    const isDocx = extension === "docx" && bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04;
    if (!isPdf && !isDocx) {
      return NextResponse.json({ error: "CV duhet të jetë dokument PDF ose DOCX i vlefshëm." }, { status: 400 });
    }

    const rate = await checkRateLimit(request, "career-application", 5, 60 * 60);
    if (!rate.allowed) return NextResponse.json({ error: "Shumë aplikime nga kjo adresë. Provo përsëri më vonë." }, { status: 429, headers: { "Retry-After": String(rate.retryAfter) } });

    const contentType = isPdf
      ? "application/pdf"
      : "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    const id = crypto.randomUUID();
    objectKey = `applications/${id}/cv.${extension}`;
    client = storage();
    await client.send(new PutObjectCommand({
      Bucket: CV_BUCKET,
      Key: objectKey,
      Body: bytes,
      ContentLength: bytes.length,
      ContentType: contentType,
    }));

    const sql = database();
    await sql`INSERT INTO job_applications (id, role, full_name, email, phone, city, experience, cv_object_key)
      VALUES (${id}, ${role}, ${fullName}, ${email}, ${phone}, ${city}, ${experience}, ${objectKey})`;
    return NextResponse.json({ submitted: true }, { status: 201 });
  } catch {
    if (client && objectKey) {
      await client.send(new DeleteObjectCommand({ Bucket: CV_BUCKET, Key: objectKey })).catch(() => undefined);
    }
    return NextResponse.json({ error: "Aplikimi nuk u dërgua. Provo përsëri më vonë ose na telefono." }, { status: 503 });
  }
}
