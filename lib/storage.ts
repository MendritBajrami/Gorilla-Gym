import { S3Client } from "@aws-sdk/client-s3";

export const CV_BUCKET = "job-applications";

export function storage() {
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
  const endpoint = process.env.AWS_ENDPOINT_URL_S3;
  const region = process.env.AWS_REGION;
  if (!accessKeyId || !secretAccessKey || !endpoint || !region) {
    throw new Error("Neon Object Storage is not configured.");
  }
  return new S3Client({ endpoint, region, forcePathStyle: true, credentials: { accessKeyId, secretAccessKey } });
}
