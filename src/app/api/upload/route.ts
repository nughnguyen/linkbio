// POST /api/upload { filename, contentType, kind } — trả presigned URL R2.
// Kiểm tra: đã đăng nhập, loại ảnh cho phép, dung lượng ≤ 5MB (client gửi size để kiểm tra trước).
import { getSessionUser, jsonError, assertSameOrigin } from "@/lib/server-helpers";
import { presignedUploadUrl, uploadKey, r2Configured, ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/r2";
import { z } from "zod";

const schema = z.object({
  filename: z.string().min(1).max(120),
  contentType: z.string().refine((t) => ALLOWED_IMAGE_TYPES.includes(t), "Chỉ nhận ảnh JPEG/PNG/WebP/GIF/AVIF"),
  size: z.number().int().positive().max(MAX_IMAGE_BYTES, "Ảnh tối đa 5MB"),
  kind: z.enum(["avatar", "cover", "block"]),
});

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return jsonError("Chưa đăng nhập", 401);
  if (!assertSameOrigin(req)) return jsonError("CSRF", 403);
  if (!r2Configured()) return jsonError("Chưa cấu hình R2 (xem .env.example).", 503);
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ");
  const key = uploadKey(user.id, parsed.data.kind, parsed.data.filename);
  const { url, publicUrl } = await presignedUploadUrl(key, parsed.data.contentType);
  return Response.json({ uploadUrl: url, publicUrl, key });
}
