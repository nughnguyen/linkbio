// Upload ảnh qua Cloudflare R2 (S3-compatible): ký presigned URL, client upload trực tiếp.
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];
export function r2Configured(): boolean {
  return Boolean(process.env.R2_ACCOUNT_ID && process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY && process.env.R2_BUCKET);
}
function r2Client(): S3Client {
  return new S3Client({
    region: "auto",
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID!, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY! },
  });
}
export async function presignedUploadUrl(key: string, contentType: string): Promise<{ url: string; publicUrl: string }> {
  const bucket = process.env.R2_BUCKET!;
  const url = await getSignedUrl(r2Client(), new PutObjectCommand({ Bucket: bucket, Key: key, ContentType: contentType }), { expiresIn: 600 });
  const base = (process.env.R2_PUBLIC_URL ?? "").replace(/\/$/, "");
  return { url, publicUrl: base ? `${base}/${key}` : url };
}
export function uploadKey(userId: string, kind: "avatar" | "cover" | "block", filename: string): string {
  const safe = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
  return `u/${userId}/${kind}/${Date.now()}-${safe}`;
}
