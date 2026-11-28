// POST /api/upload { filename, contentType, kind } — trả thông tin upload Cloudinary.
// Kiểm tra: đã đăng nhập, loại ảnh cho phép, dung lượng ≤ 5MB (client gửi size để kiểm tra trước).
// Upload dùng unsigned preset nên server không ký gì cả, chỉ trả uploadUrl + preset cho client
// tự POST file lên api.cloudinary.com (xem src/lib/upload-client.ts).
import { getSessionUser, jsonError, assertSameOrigin } from "@/lib/server-helpers";
import { cloudinaryConfigured, cloudinaryUploadUrl, ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/cloudinary";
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
  if (!cloudinaryConfigured()) return jsonError("Chưa cấu hình Cloudinary (xem .env.example).", 503);
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ");
  return Response.json({
    uploadUrl: cloudinaryUploadUrl(),
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    uploadPreset: process.env.CLOUDINARY_UPLOAD_PRESET,
  });
}
