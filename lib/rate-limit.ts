import { createHmac } from "node:crypto";
import { database } from "@/lib/db";

export async function checkRateLimit(request: Request, scope: string, limit: number, windowSeconds: number) {
  if (!process.env.DATABASE_URL) return { allowed: true, retryAfter: 0 };

  const forwardedFor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const address = request.headers.get("x-real-ip")?.trim() || forwardedFor || "unknown";
  const secret = process.env.NEON_AUTH_COOKIE_SECRET;
  if (!secret) throw new Error("Rate limiting requires NEON_AUTH_COOKIE_SECRET.");
  const subjectHash = createHmac("sha256", secret).update(address).digest("hex");
  const windowMs = windowSeconds * 1000;
  const bucketStart = new Date(Math.floor(Date.now() / windowMs) * windowMs);
  const sql = database();
  const rows = await sql`
    INSERT INTO api_rate_limits (scope, subject_hash, bucket_start, hits)
    VALUES (${scope}, ${subjectHash}, ${bucketStart}, 1)
    ON CONFLICT (scope, subject_hash) DO UPDATE SET
      hits = CASE
        WHEN api_rate_limits.bucket_start = EXCLUDED.bucket_start THEN api_rate_limits.hits + 1
        ELSE 1
      END,
      bucket_start = EXCLUDED.bucket_start
    WHERE api_rate_limits.bucket_start <> EXCLUDED.bucket_start OR api_rate_limits.hits < ${limit}
    RETURNING hits
  `;

  return {
    allowed: rows.length > 0,
    retryAfter: Math.max(1, Math.ceil((bucketStart.getTime() + windowMs - Date.now()) / 1000)),
  };
}
