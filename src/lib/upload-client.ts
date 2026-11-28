// Upload ảnh từ client qua presigned URL R2: POST /api/upload lấy link → PUT file trực tiếp lên R2.
// Trả về publicUrl để lưu vào avatarUrl / coverUrl. Không cần R2 ở client, chỉ cần API đã cấu hình.
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];
// (Giữ đồng bộ với src/lib/r2.ts — không import r2.ts ở client vì nó kéo AWS SDK server vào bundle.)

export function validateImageFile(file: File): string | null {
  if (!file.type.startsWith("image/") || !ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return "Chỉ nhận ảnh JPEG/PNG/WebP/GIF/AVIF.";
  }
  if (file.size > MAX_IMAGE_BYTES) return "Ảnh tối đa 5MB.";
  return null;
}

export async function uploadImage(file: File, kind: "avatar" | "cover" | "block"): Promise<string> {
  const r = await fetch("/api/upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ filename: file.name, contentType: file.type, size: file.size, kind }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) {
    // 503 = R2 chưa cấu hình trên server → báo rõ để user dùng URL thủ công.
    throw new Error(r.status === 503 ? "Chưa cấu hình kho ảnh R2 — hãy dán URL ảnh thủ công hoặc cấu hình R2 trên server." : (d.error ?? "Không lấy được link upload."));
  }
  const up = await fetch(d.uploadUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file });
  if (!up.ok) throw new Error("Tải ảnh lên kho thất bại, thử lại sau.");
  return d.publicUrl as string;
}
