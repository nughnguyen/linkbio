export function cn(...xs: (string | false | null | undefined)[]): string { return xs.filter(Boolean).join(" "); }
export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}tr`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}
const BOT_RE = /bot|crawl|spider|slurp|facebookexternal|twitterbot|linkedinbot|whatsapp|telegram|googlebot|bingbot|duckduck|yandex|baidu|headless|preview/i;
export function isBot(userAgent: string | null): boolean { return !!userAgent && BOT_RE.test(userAgent); }
export function deviceFromUa(ua: string | null): string {
  if (!ua) return "unknown";
  if (/mobile|android|iphone|ipad/i.test(ua)) return "mobile";
  if (/tablet/i.test(ua)) return "tablet";
  return "desktop";
}
export function countryFromHeaders(req: Request): string | undefined {
  return req.headers.get("x-vercel-ip-country") ?? req.headers.get("cf-ipcountry") ?? undefined;
}
/** URL gốc của site, đã kiểm chứng hợp lệ — giá trị NEXT_PUBLIC_APP_URL sai
 *  (vd: lỡ dán secret vào) sẽ rơi về localhost thay vì làm chết build ở `new URL()`.
 *  Thứ tự ưu tiên: NEXT_PUBLIC_APP_URL (user set tay) → domain production của
 *  project trên Vercel (tự động theo domain chính, vd gumballzbio.vercel.app)
 *  → localhost khi chạy local. */
export function siteBaseUrl(): string {
  const candidates = [
    process.env.NEXT_PUBLIC_APP_URL ?? "",
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "",
  ];
  for (const raw of candidates) {
    try {
      const u = new URL(raw.trim());
      if (u.protocol === "http:" || u.protocol === "https:") return u.toString().replace(/\/$/, "");
    } catch { /* thử ứng viên tiếp theo */ }
  }
  return "http://localhost:3000";
}
export function publicUrl(path: string): string {
  return `${siteBaseUrl()}${path}`;
}
/** Host hiển thị của trang (không scheme), lấy từ NEXT_PUBLIC_APP_URL; fallback gumballzbio.vercel.app. */
export function siteHost(): string {
  const base = siteBaseUrl();
  if (base === "http://localhost:3000") return "gumballzbio.vercel.app";
  return base.replace(/^https?:\/\//, "");
}
export function absoluteUrl(req: Request, path: string): string {
  return new URL(path, req.url).toString();
}

/** Ngày cách hôm nay n ngày (dùng trong server component thay vì Date.now() trực tiếp). */
export function daysAgo(n: number): Date { return new Date(Date.now() - n * 86400000); }
/** Chuỗi số ngẫu nhiên n chữ số (hậu tố username khi trùng). */
export function randomDigits(n: number): string { return Math.floor(Math.random() * 10 ** n).toString().padStart(n, "0"); }
