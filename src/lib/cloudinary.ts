// Upload ảnh qua Cloudinary (gói Free, không cần thẻ) với unsigned upload preset:
// client upload trực tiếp lên api.cloudinary.com, server chỉ làm cổng kiểm tra đăng nhập.
// Không dùng API secret ở đâu cả. Cloud name + tên preset lấy từ env (xem .env.example).
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];
export function cloudinaryConfigured(): boolean {
  return Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_UPLOAD_PRESET);
}
export function cloudinaryUploadUrl(): string {
  return `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`;
}
