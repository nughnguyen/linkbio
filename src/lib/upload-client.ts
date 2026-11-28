// Upload ảnh từ client lên Cloudinary (unsigned preset): POST /api/upload lấy
// uploadUrl + preset → POST multipart FormData lên api.cloudinary.com.
// Trả về secure_url để lưu vào avatarUrl / coverUrl. Không cần secret ở client,
// chỉ cần server đã cấu hình CLOUDINARY_CLOUD_NAME + CLOUDINARY_UPLOAD_PRESET.
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];
// (Giữ đồng bộ với src/lib/cloudinary.ts — không import file server ở client.)

export function validateImageFile(file: File): string | null {
  if (!file.type.startsWith("image/") || !ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return "Chỉ nhận ảnh JPEG/PNG/WebP/GIF/AVIF.";
  }
  if (file.size > MAX_IMAGE_BYTES) return "Ảnh tối đa 5MB.";
  return null;
}

export async function uploadImage(file: File, kind: "avatar" | "cover" | "block"): Promise<string> {
  let r: Response;
  try {
    r = await fetch("/api/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ filename: file.name, contentType: file.type, size: file.size, kind }),
    });
  } catch {
    throw new Error("Không kết nối được tới máy chủ, kiểm tra mạng rồi thử lại.");
  }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) {
    // 503 = Cloudinary chưa cấu hình trên server → báo rõ để user dùng URL thủ công.
    throw new Error(r.status === 503 ? "Chưa cấu hình Cloudinary — hãy dán URL ảnh thủ công hoặc cấu hình Cloudinary trên server." : (d.error ?? "Không lấy được link upload."));
  }
  const form = new FormData();
  form.append("file", file);
  form.append("upload_preset", d.uploadPreset as string);
  // Không gửi `folder`: folder lấy theo cài đặt trong preset (nếu preset đặt Folder = linkbio
  // thì ảnh vào đó; gửi kèm có thể xung đột với folder đã khóa trong preset).
  let up: Response;
  try {
    up = await fetch(d.uploadUrl as string, { method: "POST", body: form });
  } catch {
    throw new Error("Không kết nối được tới Cloudinary, kiểm tra mạng rồi thử lại.");
  }
  const ud = await up.json().catch(() => ({}));
  if (!up.ok) {
    const msg = ud.error?.message as string | undefined;
    throw new Error(msg ? `Tải ảnh lên Cloudinary thất bại: ${msg}` : "Tải ảnh lên Cloudinary thất bại, thử lại sau.");
  }
  if (typeof ud.secure_url !== "string" || !ud.secure_url) throw new Error("Cloudinary không trả về URL ảnh, thử lại sau.");
  return ud.secure_url as string;
}
