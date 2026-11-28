import { z } from "zod";
import { ThemeTokenSchema, FONT_FAMILIES } from "./theme";

export const RESERVED_USERNAMES = [
  "admin", "root", "api", "dashboard", "dang-nhap", "dang-ky", "login", "signup",
  "linkbio", "support", "help", "about", "blog", "pricing", "settings", "r",
  "static", "public", "assets", "auth", "oauth", "callback", "verify", "reset",
  "system", "moderator", "official", "null", "undefined", "www", "mail", "ftp",
];

export function isSafeUrl(raw: string): boolean {
  try {
    const u = new URL(raw);
    if (!["http:", "https:"].includes(u.protocol)) return false;
    if (u.username || u.password) return false;
    return true;
  } catch { return false; }
}

export const safeUrl = z.string().trim().url("URL không hợp lệ")
  .refine(isSafeUrl, "Chỉ cho phép http(s), cấm javascript:, data:, ...");

export const usernameSchema = z.string().trim().toLowerCase()
  .min(3, "Username tối thiểu 3 ký tự").max(30, "Username tối đa 30 ký tự")
  .regex(/^[a-z0-9._-]+$/, "Username chỉ gồm chữ thường, số, dấu . _ -")
  .refine((v) => !RESERVED_USERNAMES.includes(v), "Username này đã được giữ lại")
  .refine((v) => !v.startsWith(".") && !v.endsWith("."), "Username không bắt đầu/kết thúc bằng dấu chấm");

/** Cấu hình Ủng hộ của từng user — mặc định để trống, KHÔNG tự bịa số TK. */
export const supportConfigSchema = z.object({
  enabled: z.boolean().default(false),
  bank: z.string().trim().max(20).optional().nullable(),        // mã ngân hàng VietQR, vd: OCB
  accountNumber: z.string().trim().max(30).optional().nullable(),
  accountName: z.string().trim().max(80).optional().nullable(),
  momo: z.string().trim().max(30).optional().nullable(),        // số điện thoại MoMo
  momoName: z.string().trim().max(80).optional().nullable(),
  vietQrUrl: safeUrl.optional().nullable().or(z.literal("")),   // ảnh QR tự upload
  note: z.string().trim().max(200).optional().nullable(),
});
export type SupportConfig = z.infer<typeof supportConfigSchema>;

/** URL ảnh VietQR tự sinh từ ngân hàng + số TK (img.vietqr.io, template qr_only kiểu PayOS: QR trơn). */
export function vietQrImageUrl(cfg: SupportConfig, username: string): string | null {
  if (cfg.vietQrUrl) return cfg.vietQrUrl;
  if (cfg.bank && cfg.accountNumber) {
    const q = new URLSearchParams({ addInfo: `Ung ho ${username}`, accountName: cfg.accountName ?? "" });
    return `https://img.vietqr.io/image/${cfg.bank}-${cfg.accountNumber}-qr_only.png?${q.toString()}`;
  }
  return null;
}

export const BLOCK_TYPES = ["link", "card", "social", "divider", "text", "map", "embed", "form", "tip", "chat", "countdown", "image", "faq", "gallery", "video", "audio", "schedule", "testimonial", "price", "file"] as const;
export const CATEGORIES = ["creator", "shop", "nhac", "game", "hoc-tap", "am-thuc", "du-lich", "lam-dep", "cong-nghe", "khac"] as const;
export const profileUpdateSchema = z.object({
  username: usernameSchema.optional(),
  displayName: z.string().trim().min(1, "Tên hiển thị bắt buộc").max(60).optional(),
  bio: z.string().trim().max(200).optional().nullable(),
  avatarUrl: safeUrl.optional().nullable().or(z.literal("")),
  coverUrl: safeUrl.optional().nullable().or(z.literal("")),
  address: z.string().trim().max(200).optional().nullable(),
  openHours: z.string().trim().max(100).optional().nullable(),
  themeId: z.string().min(1).optional(),
  customTheme: ThemeTokenSchema.partial().optional().nullable(),
  gaId: z.string().trim().max(30).optional().nullable(),
  metaPixelId: z.string().trim().max(30).optional().nullable(),
  tiktokPixelId: z.string().trim().max(30).optional().nullable(),
  supportConfig: supportConfigSchema.optional().nullable(),
  isPublic: z.boolean().optional(),
  showInCommunity: z.boolean().optional(),
  hideViewCount: z.boolean().optional(),
  category: z.enum(CATEGORIES).optional().nullable(),
  tags: z.array(z.string().max(30)).max(10).optional(),
  customDomain: z.string().trim().toLowerCase().max(253).optional().nullable()
    .refine((v) => !v || /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(v), "Tên miền không hợp lệ"),
});

export const profileSchema = z.object({
  username: usernameSchema,
  displayName: z.string().trim().min(1, "Tên hiển thị bắt buộc").max(60),
  bio: z.string().trim().max(200).optional().nullable(),
  avatarUrl: safeUrl.optional().nullable().or(z.literal("")),
  coverUrl: safeUrl.optional().nullable().or(z.literal("")),
  address: z.string().trim().max(200).optional().nullable(),
  openHours: z.string().trim().max(100).optional().nullable(),
  themeId: z.string().min(1),
  customTheme: ThemeTokenSchema.partial().optional().nullable(),
  gaId: z.string().trim().max(30).optional().nullable(),
  metaPixelId: z.string().trim().max(30).optional().nullable(),
  tiktokPixelId: z.string().trim().max(30).optional().nullable(),
  supportConfig: supportConfigSchema.optional().nullable(),
  isPublic: z.boolean().optional(),
  showInCommunity: z.boolean().optional(),
  hideViewCount: z.boolean().optional(),
  category: z.enum(CATEGORIES).optional().nullable(),
  tags: z.array(z.string().max(30)).max(10).optional(),
  customDomain: z.string().trim().toLowerCase().max(253).optional().nullable()
    .refine((v) => !v || /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(v), "Tên miền không hợp lệ"),
});

export type BlockType = (typeof BLOCK_TYPES)[number];

const baseBlock = { order: z.number().int().min(0).optional(), isVisible: z.boolean().optional(), isPinned: z.boolean().optional(), startsAt: z.string().datetime().optional().nullable(), endsAt: z.string().datetime().optional().nullable() };

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/);

/** Hiệu ứng động lặp khi chờ của block link — KHÁC hiệu ứng khi bấm (field `effect`).
 *  Block cũ không có `anim` thì mặc định tắt. Lưu ý: "none" không lưu vào DB
 *  (LinkManager chỉ lưu khi khác rỗng) — validate vẫn chấp nhận để API cũ không vỡ. */
export const LINK_ANIMS = ["none", "heartbeat", "pulse", "bounce", "shake", "glow", "wobble", "float", "shine"] as const;
export type LinkAnimId = (typeof LINK_ANIMS)[number];
export const LINK_ANIM_LABELS: Record<LinkAnimId, string> = {
  none: "Tắt",
  heartbeat: "Đập tim 💓 (nhịp kép ~2,4s)",
  pulse: "Nhịp pulse nhẹ",
  bounce: "Nảy",
  shake: "Lắc",
  glow: "Phát sáng",
  wobble: "Lắc lư",
  float: "Bay lên xuống",
  shine: "Sáng chạy qua",
};

/** Tuỳ chỉnh riêng cho block dạng nút bấm (link/chat/file/tip). Tất cả optional —
 *  block cũ không có field thì render y như trước. Màu nền gradient lấy màu 1 từ
 *  field `color` của link, màu nền tảng của chat (xem CHAT_PLATFORM_COLORS),
 *  hoặc --lb-accent (file/tip); màu 2 từ `btnColor2` (thiếu thì fallback màu 1). */
export const BTN_SIZES = ["sm", "md", "lg"] as const;
export const BTN_TEXT_SIZES = ["sm", "md", "lg"] as const;
export const BTN_BORDERS = ["none", "thin", "medium", "thick"] as const;
export const BTN_BGS = ["solid", "gradient", "outline"] as const;
export const BTN_SHADOWS = ["none", "soft", "hard"] as const;
export const BTN_ALIGNS = ["left", "center", "right"] as const;
export const BTN_ICON_POS = ["left", "right"] as const;
export const BTN_HOVERS = ["none", "zoom", "color", "lift"] as const;
export const BTN_SPACINGS = ["none", "wide", "xwide"] as const;
export const BTN_ICON_SIZES = ["sm", "md", "lg"] as const;
export const BTN_WIDTHS = ["full", "fit"] as const;
export const BTN_FONTS = Object.keys(FONT_FAMILIES) as (keyof typeof FONT_FAMILIES)[];
export const buttonStyleFields = {
  btnSize: z.enum(BTN_SIZES).optional(),
  btnTextColor: hex.optional(),
  btnRadius: z.number().int().min(0).max(60).optional(),
  btnBorder: z.enum(BTN_BORDERS).optional(),
  btnBorderColor: hex.optional(),
  btnBg: z.enum(BTN_BGS).optional(),
  btnColor2: hex.optional(),
  btnShadow: z.enum(BTN_SHADOWS).optional(),
  btnAlign: z.enum(BTN_ALIGNS).optional(),
  btnIconPos: z.enum(BTN_ICON_POS).optional(),
  btnBold: z.boolean().optional(),
  btnTextSize: z.enum(BTN_TEXT_SIZES).optional(),
  btnHover: z.enum(BTN_HOVERS).optional(),
  btnUpper: z.boolean().optional(),
  btnItalic: z.boolean().optional(),
  btnSpacing: z.enum(BTN_SPACINGS).optional(),
  btnHoverBg: hex.optional(),
  btnHoverText: hex.optional(),
  btnIconSize: z.enum(BTN_ICON_SIZES).optional(),
  btnHideIcon: z.boolean().optional(),
  btnWidth: z.enum(BTN_WIDTHS).optional(),
  btnFont: z.enum(BTN_FONTS).optional(),
  btnOpacity: z.number().int().min(50).max(100).optional(),
};
export const BTN_SIZE_LABELS: Record<string, string> = { sm: "Nhỏ", md: "Vừa", lg: "Lớn" };
export const BTN_TEXT_SIZE_LABELS: Record<string, string> = { sm: "Nhỏ", md: "Vừa", lg: "Lớn" };
export const BTN_BORDER_LABELS: Record<string, string> = { none: "Không viền", thin: "Mảnh 1px", medium: "Vừa 2px", thick: "Dày 3px" };
export const BTN_SPACING_LABELS: Record<string, string> = { none: "Mặc định", wide: "Rộng", xwide: "Rất rộng" };
export const BTN_ICON_SIZE_LABELS: Record<string, string> = { sm: "Nhỏ", md: "Vừa", lg: "Lớn" };
export const BTN_WIDTH_LABELS: Record<string, string> = { full: "Đầy đủ", fit: "Vừa nội dung" };
export const BTN_FONT_LABELS: Record<string, string> = Object.fromEntries(
  Object.entries(FONT_FAMILIES).map(([id, f]) => [id, f.label]),
);
export const BTN_BG_LABELS: Record<string, string> = { solid: "Màu đặc", gradient: "Gradient 2 màu", outline: "Chỉ viền" };
export const BTN_SHADOW_LABELS: Record<string, string> = { none: "Không bóng", soft: "Bóng mềm", hard: "Bóng cứng" };
export const BTN_ALIGN_LABELS: Record<string, string> = { left: "Trái", center: "Giữa", right: "Phải" };
export const BTN_ICON_POS_LABELS: Record<string, string> = { left: "Trái", right: "Phải" };
export const BTN_HOVER_LABELS: Record<string, string> = { none: "Không", zoom: "Phóng to nhẹ", color: "Đổi màu", lift: "Nâng lên" };

/** Tuỳ chỉnh hiệu ứng hình ảnh cho block dạng ảnh/card (image/gallery/card).
 *  Tất cả optional — block cũ không có field thì render y như trước. Ken Burns
 *  và hover zoom/tilt tách lớp (Ken Burns vào <img>, hover vào khung) để không
 *  xung đột transform; filter hover áp vào khung để cộng dồn với filter của ảnh. */
export const IMG_KENBURNS = ["none", "zoomIn", "zoomOut", "panLeft", "panRight", "panUp", "panDown"] as const;
export const IMG_KENBURNS_SPEEDS = ["slow", "normal", "fast"] as const;
export const IMG_REVEALS = ["none", "fade", "up", "zoom", "slide"] as const;
export const IMG_HOVERS = ["none", "zoom", "color", "bright", "tilt"] as const;
export const IMG_FILTERS = ["none", "bw", "sepia", "blur", "contrast", "saturate"] as const;
export const IMG_RATIOS = ["free", "1:1", "4:3", "16:9", "3:2"] as const;
export const IMG_SHADOWS = ["none", "soft", "hard"] as const;
export const IMG_OVERLAYS = ["none", "light", "strong"] as const;
export const imageStyleFields = {
  imgKenBurns: z.enum(IMG_KENBURNS).optional(),
  imgKenBurnsSpeed: z.enum(IMG_KENBURNS_SPEEDS).optional(),
  imgReveal: z.enum(IMG_REVEALS).optional(),
  imgParallax: z.boolean().optional(),
  imgHover: z.enum(IMG_HOVERS).optional(),
  imgFilter: z.enum(IMG_FILTERS).optional(),
  imgRatio: z.enum(IMG_RATIOS).optional(),
  imgRadius: z.number().int().min(0).max(40).optional(),
  imgShadow: z.enum(IMG_SHADOWS).optional(),
  imgOverlay: z.enum(IMG_OVERLAYS).optional(),
};
export const IMG_KENBURNS_LABELS: Record<string, string> = { none: "Tắt", zoomIn: "Zoom vào", zoomOut: "Zoom ra", panLeft: "Lia trái", panRight: "Lia phải", panUp: "Lia lên", panDown: "Lia xuống" };
export const IMG_KENBURNS_SPEED_LABELS: Record<string, string> = { slow: "Chậm (20s)", normal: "Vừa (12s)", fast: "Nhanh (8s)" };
export const IMG_REVEAL_LABELS: Record<string, string> = { none: "Tắt", fade: "Mờ dần", up: "Trượt lên", zoom: "Phóng to nhẹ", slide: "Trượt ngang" };
export const IMG_HOVER_LABELS: Record<string, string> = { none: "Tắt", zoom: "Zoom to dần", color: "Xám → màu", bright: "Sáng lên", tilt: "Nghiêng 3D nhẹ" };
export const IMG_FILTER_LABELS: Record<string, string> = { none: "Không", bw: "Đen trắng", sepia: "Nâu cổ", blur: "Mờ nhẹ", contrast: "Tăng tương phản", saturate: "Tăng bão hòa" };
export const IMG_RATIO_LABELS: Record<string, string> = { free: "Tự do", "1:1": "1:1", "4:3": "4:3", "16:9": "16:9", "3:2": "3:2" };
export const IMG_SHADOW_LABELS: Record<string, string> = { none: "Không bóng", soft: "Bóng mềm", hard: "Bóng cứng" };
export const IMG_OVERLAY_LABELS: Record<string, string> = { none: "Tắt", light: "Nhẹ", strong: "Đậm" };

export const blockConfigSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("link"), title: z.string().min(1).max(80), url: safeUrl, thumbnailUrl: safeUrl.optional().or(z.literal("")), utm: z.boolean().optional(), color: hex.optional(), badge: z.enum(["Mới", "Hot", "Giảm giá"]).optional(), icon: z.string().max(8).optional(), effect: z.string().max(20).optional(), anim: z.enum(LINK_ANIMS).optional(), ...buttonStyleFields }),
  z.object({ type: z.literal("card"), title: z.string().min(1).max(80), subtitle: z.string().max(120).optional(), url: safeUrl, imageUrl: safeUrl.optional().or(z.literal("")), price: z.string().max(30).optional(), ...imageStyleFields }),
  z.object({ type: z.literal("social"), platform: z.enum(["instagram", "tiktok", "youtube", "facebook", "x", "zalo", "whatsapp", "telegram", "messenger", "linkedin", "github", "spotify"]), handle: z.string().min(1).max(100), url: safeUrl }),
  z.object({ type: z.literal("divider"), label: z.string().max(60).optional(), style: z.enum(["solid", "dashed", "dotted", "double", "dots", "stars", "label"]).optional() }),
  z.object({ type: z.literal("text"), content: z.string().min(1).max(2000) }),
  z.object({ type: z.literal("map"), address: z.string().min(1).max(200), openHours: z.string().max(100).optional(), mapsUrl: safeUrl.optional().or(z.literal("")) }),
  z.object({ type: z.literal("embed"), provider: z.enum(["youtube", "spotify", "tiktok", "soundcloud"]), url: safeUrl }),
  z.object({ type: z.literal("form"), title: z.string().min(1).max(80), description: z.string().max(200).optional(), collectPhone: z.boolean().optional(), buttonText: z.string().max(30).optional() }),
  z.object({ type: z.literal("tip"), title: z.string().min(1).max(80), description: z.string().max(200).optional(), qrUrl: safeUrl.optional().or(z.literal("")), bankInfo: z.string().max(200).optional(), ...buttonStyleFields }),
  z.object({ type: z.literal("chat"), platform: z.enum(["zalo", "whatsapp", "telegram", "messenger", "phone"]), label: z.string().min(1).max(60), url: safeUrl, ...buttonStyleFields }),
  z.object({ type: z.literal("countdown"), title: z.string().min(1).max(80), targetAt: z.string().datetime(), note: z.string().max(120).optional() }),
  z.object({ type: z.literal("image"), imageUrl: safeUrl, caption: z.string().max(200).optional(), url: safeUrl.optional().or(z.literal("")), ...imageStyleFields }),
  z.object({ type: z.literal("faq"), items: z.array(z.object({ q: z.string().min(1).max(200), a: z.string().min(1).max(1000) })).min(1).max(10) }),
  z.object({ type: z.literal("gallery"), images: z.array(safeUrl).min(1).max(12), caption: z.string().max(200).optional(), ...imageStyleFields }),
  z.object({ type: z.literal("video"), videoUrl: safeUrl, title: z.string().max(80).optional() }),
  z.object({ type: z.literal("audio"), audioUrl: safeUrl, title: z.string().max(80).optional() }),
  z.object({ type: z.literal("schedule"), title: z.string().min(1).max(80), days: z.string().max(200).optional(), note: z.string().max(200).optional() }),
  z.object({ type: z.literal("testimonial"), quote: z.string().min(1).max(500), author: z.string().max(80).optional(), role: z.string().max(80).optional() }),
  z.object({ type: z.literal("price"), items: z.array(z.object({ name: z.string().min(1).max(80), price: z.string().max(30), desc: z.string().max(120).optional() })).min(1).max(12) }),
  z.object({ type: z.literal("file"), fileUrl: safeUrl, fileName: z.string().min(1).max(100), fileSize: z.string().max(20).optional(), ...buttonStyleFields }),
]);

export const blockCreateSchema = z.object({ ...baseBlock, type: z.enum(BLOCK_TYPES), config: z.record(z.string(), z.unknown()) })
  .superRefine((v, ctx) => {
    const r = blockConfigSchema.safeParse(v.config);
    if (!r.success) r.error.issues.forEach((i) => ctx.addIssue({ ...i, path: ["config", ...(i.path as string[])] }));
  });
// Không dùng .partial() ở đây: Zod 4 cấm partial() trên schema chứa refinement
// (baseBlock có z.string().datetime()) — viết tường minh từng field optional.
export const blockUpdateSchema = z.object({
  type: z.enum(BLOCK_TYPES).optional(),
  config: z.record(z.string(), z.unknown()).optional(),
  order: z.number().int().min(0).optional(),
  isVisible: z.boolean().optional(),
  isPinned: z.boolean().optional(),
  startsAt: z.string().datetime().optional().nullable(),
  endsAt: z.string().datetime().optional().nullable(),
});
export const blockOrderSchema = z.object({ ids: z.array(z.string().min(1)).min(1).max(200) });
export const subscriberSchema = z.object({ email: z.string().email("Email không hợp lệ"), phone: z.string().max(20).optional() });

/** Block có đang trong lịch hiển thị không (lên lịch + hết hạn). */
export function isBlockActive(b: { isVisible: boolean; startsAt: Date | null; endsAt: Date | null }, now = new Date()): boolean {
  if (!b.isVisible) return false;
  if (b.startsAt && b.startsAt > now) return false;
  if (b.endsAt && b.endsAt < now) return false;
  return true;
}

/** Thêm UTM tự động cho link (utm_source=gumballzbio...). */
export function withUtm(url: string, username: string): string {
  try {
    const u = new URL(url);
    u.searchParams.set("utm_source", "gumballzbio");
    u.searchParams.set("utm_medium", "bio");
    u.searchParams.set("utm_campaign", username);
    return u.toString();
  } catch { return url; }
}
