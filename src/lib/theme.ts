// GumballZ Bio — Theme engine: theme là JSON token, KHÔNG hard-code CSS theo mẫu.
// Mọi màu/font/cover/avatar/nút/bố cục/hiệu ứng/nhạc/âm thanh đều suy ra từ token.
// 22 preset, 10 font, 12 kiểu nút — tất cả đều FREE, không khóa (isVip chỉ là flag kiến trúc cho phase sau).
import { z } from "zod";

export const FONT_FAMILIES = {
  "be-vietnam": { label: "Be Vietnam Pro", stack: "'Be Vietnam Pro', system-ui, sans-serif" },
  inter: { label: "Inter", stack: "Inter, system-ui, sans-serif" },
  "space-grotesk": { label: "Space Grotesk", stack: "'Space Grotesk', system-ui, sans-serif" },
  playfair: { label: "Playfair Display", stack: "'Playfair Display', Georgia, serif" },
  roboto: { label: "Roboto", stack: "Roboto, system-ui, sans-serif" },
  montserrat: { label: "Montserrat", stack: "Montserrat, system-ui, sans-serif" },
  oswald: { label: "Oswald", stack: "Oswald, system-ui, sans-serif" },
  dancing: { label: "Dancing Script", stack: "'Dancing Script', cursive" },
  "jetbrains-mono": { label: "JetBrains Mono", stack: "'JetBrains Mono', ui-monospace, monospace" },
  nunito: { label: "Nunito", stack: "Nunito, system-ui, sans-serif" },
} as const;
export type FontFamilyId = keyof typeof FONT_FAMILIES;

export const LINK_STYLES = [
  "fill", "outline", "softShadow", "brutalist", "glass", "gradient",
  "neon", "pill", "square", "minimal", "dashed", "double",
] as const;
export type LinkStyle = (typeof LINK_STYLES)[number];

export const COVER_TYPES = ["solid", "gradient", "pattern", "image"] as const;
export const PATTERNS = ["none", "stripes", "dots", "grid", "waves", "checker"] as const;
export const AVATAR_SHAPES = ["circle", "squircle", "square"] as const;
export const DIVIDER_STYLES = ["line", "dashed", "dots", "label"] as const;
export const SPACINGS = ["compact", "comfortable", "roomy"] as const;
export const ALIGNS = ["center", "left"] as const;
export const SOCIAL_STYLES = ["circle", "pill", "square", "hidden"] as const;

export const ANIMATIONS = ["none", "fade", "slideUp", "pop", "bounce", "zoom", "flip", "stagger", "slideLeft", "slideRight", "fadeZoom"] as const;
export type AnimationId = (typeof ANIMATIONS)[number];
export const ANIMATION_LABELS: Record<AnimationId, string> = {
  none: "Không hiệu ứng", fade: "Mờ dần", slideUp: "Trượt lên", pop: "Nảy lên", bounce: "Nảy tưng",
  zoom: "Phóng to", flip: "Lật", stagger: "Lần lượt từng mục", slideLeft: "Trượt từ trái", slideRight: "Trượt từ phải",
  fadeZoom: "Mờ + phóng to",
};
export const CLICK_EFFECTS = ["none", "ripple", "scale", "sparkle", "heart", "confetti", "firework", "bubble", "star", "snow", "lightning", "magic"] as const;
export type ClickEffectId = (typeof CLICK_EFFECTS)[number];
export const CLICK_EFFECT_LABELS: Record<ClickEffectId, string> = {
  none: "Không hiệu ứng", ripple: "Gợn sóng", scale: "Nhấn xuống", sparkle: "Lấp lánh ✦", heart: "Trái tim ♥",
  confetti: "Giấy màu", firework: "Pháo hoa", bubble: "Bong bóng ○", star: "Ngôi sao ★", snow: "Tuyết rơi ❄",
  lightning: "Tia sét ⚡", magic: "Phép thuật ✧",
};
/** Kiểu hiệu ứng chạm màn hình — mỗi người dùng chọn 1 kiểu cho trang của mình. */
export const TOUCH_EFFECTS = ["none", "ripple", "beam", "sparkle", "rings", "stars"] as const;
export type TouchEffectId = (typeof TOUCH_EFFECTS)[number];
export const TOUCH_EFFECT_LABELS: Record<TouchEffectId, string> = {
  none: "Tắt",
  ripple: "Vòng lan — một vòng tròn lan ra từ điểm chạm",
  beam: "Tia sáng — chấm sáng tỏa ra như đèn pin",
  sparkle: "Lấp lánh — tia sáng nhỏ bung ra quanh điểm chạm",
  rings: "Vòng đồng tâm — 3 vòng tròn lan nối tiếp nhau",
  stars: "Ngôi sao — sao nhỏ bay ra từ điểm chạm",
};
/** Dữ liệu cũ lưu touchEffect dạng boolean: true → "ripple", false → "none". Không cần migration DB. */
export function normalizeTouchEffect(v: unknown): TouchEffectId {
  if (v === true) return "ripple";
  if (v === false) return "none";
  return (TOUCH_EFFECTS as readonly string[]).includes(v as string) ? (v as TouchEffectId) : "ripple";
}
export const HOVER_EFFECTS = ["none", "lift", "glow", "shine", "zoom", "tilt"] as const;
export type HoverEffectId = (typeof HOVER_EFFECTS)[number];
export const HOVER_EFFECT_LABELS: Record<HoverEffectId, string> = {
  none: "Không hiệu ứng", lift: "Nâng lên", glow: "Phát sáng", shine: "Ánh quét", zoom: "Phóng to nhẹ", tilt: "Nghiêng nhẹ",
};
export const BG_ANIMATIONS = ["none", "gradient", "blobs", "particles", "stars", "waves", "grid", "bubbles", "aurora", "meteor", "fireflies", "snowfall", "petals", "rain"] as const;
export type BgAnimationId = (typeof BG_ANIMATIONS)[number];
export const BG_ANIMATION_LABELS: Record<BgAnimationId, string> = {
  none: "Tắt",
  gradient: "Gradient chuyển động",
  blobs: "Vệt màu trôi",
  particles: "Hạt trôi",
  stars: "Sao nhấp nháy",
  waves: "Sóng",
  grid: "Lưới",
  bubbles: "Bong bóng nổi",
  aurora: "Cực quang",
  meteor: "Đêm sao băng 🌠",
  fireflies: "Đom đóm bay",
  snowfall: "Tuyết rơi ❄",
  petals: "Cánh hoa rơi 🌸",
  rain: "Mưa rào 🌧",
};
export const SPEEDS = ["slow", "normal", "fast"] as const;
export type SpeedId = (typeof SPEEDS)[number];
export const CLICK_SOUNDS = ["none", "pop", "click", "bubble", "chime", "whoosh"] as const;
export type ClickSoundId = (typeof CLICK_SOUNDS)[number];
export const AVATAR_POSITIONS = ["left", "center", "right"] as const;
export const SOCIAL_LAYOUTS = ["row", "column"] as const;

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Màu phải là hex #RRGGBB");

export const ThemeTokenSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  /** Flag kiến trúc cho phase sau — HIỆN TẠI không dùng để khóa gì, mọi preset đều free. */
  isVip: z.boolean().optional().default(false),
  colors: z.object({
    background: hex, surface: hex, text: hex, muted: hex,
    accent: hex, accentText: hex, accent2: hex.optional(),
  }),
  font: z.object({
    family: z.enum(Object.keys(FONT_FAMILIES) as [FontFamilyId, ...FontFamilyId[]]),
    headingWeight: z.number().int().min(400).max(900).default(700),
    bodyWeight: z.number().int().min(300).max(700).default(500),
    uppercase: z.boolean().default(false),
    letterSpacing: z.number().min(-0.05).max(0.2).default(0),
  }),
  cover: z.object({
    type: z.enum(COVER_TYPES),
    color: hex, color2: hex.optional(), color3: hex.optional(),
    direction: z.enum(["to right", "to bottom", "135deg", "45deg"]).default("to right"),
    pattern: z.enum(PATTERNS).default("none"),
    imageUrl: z.string().url().optional().or(z.literal("")),
  }),
  avatar: z.object({
    shape: z.enum(AVATAR_SHAPES),
    ring: z.boolean().default(false),
    ringColor: hex.optional(),
    ringWidth: z.number().int().min(0).max(6).default(3),
  }),
  link: z.object({
    style: z.enum(LINK_STYLES),
    radius: z.number().int().min(0).max(999),
    background: hex.optional(),
    textColor: hex.optional(),
    borderColor: hex.optional(),
    shadow: z.boolean().default(false),
  }),
  radius: z.number().int().min(0).max(32).default(16),
  divider: z.object({ style: z.enum(DIVIDER_STYLES), color: hex.optional() }),
  spacing: z.enum(SPACINGS).default("comfortable"),
  layout: z.object({
    avatarPosition: z.enum(AVATAR_POSITIONS).default("center"),
    columns: z.union([z.literal(1), z.literal(2)]).default(1),
    socialLayout: z.enum(SOCIAL_LAYOUTS).default("row"),
    cardRadius: z.number().int().min(0).max(32).default(16),
  }).default({ avatarPosition: "center", columns: 1, socialLayout: "row", cardRadius: 16 }),
  effects: z.object({
    animation: z.enum(ANIMATIONS).default("fade"),
    clickEffect: z.enum(CLICK_EFFECTS).default("ripple"),
    touchEffect: z.preprocess((v) => normalizeTouchEffect(v), z.enum(TOUCH_EFFECTS)).default("ripple"),
    hoverEffect: z.enum(HOVER_EFFECTS).default("lift"),
    speed: z.enum(SPEEDS).default("normal"),
  }).default({ animation: "fade", clickEffect: "ripple", touchEffect: "ripple", hoverEffect: "lift", speed: "normal" }),
  background: z.object({
    animation: z.enum(BG_ANIMATIONS).default("none"),
    speed: z.enum(SPEEDS).default("normal"),
  }).default({ animation: "none", speed: "normal" }),
  music: z.object({
    url: z.string().url().optional().or(z.literal("")),
    autoplay: z.boolean().default(false),
    loop: z.boolean().default(true),
    volume: z.number().min(0).max(1).default(0.6),
  }).default({ url: "", autoplay: false, loop: true, volume: 0.6 }),
  sound: z.object({
    enabled: z.boolean().default(false),
    clickSound: z.enum(CLICK_SOUNDS).default("pop"),
    volume: z.number().min(0).max(1).default(0.5),
  }).default({ enabled: false, clickSound: "pop", volume: 0.5 }),
  align: z.enum(ALIGNS).default("center"),
  social: z.object({ style: z.enum(SOCIAL_STYLES).default("circle") }),
});
export type ThemeToken = z.infer<typeof ThemeTokenSchema>;

/** Bảng màu gợi ý nhanh (accent) trong trình chỉnh giao diện. */
export const ACCENT_SUGGESTIONS = ["#1F1E1D", "#7C3AED", "#22D3EE", "#F9A8D4", "#FFD500", "#C9A227", "#2D6A4F", "#0284C7", "#FF7E5F", "#FF6EC7", "#000000", "#FF003C", "#FB7185", "#10B981", "#DC2626", "#EA580C", "#38BDF8", "#C084FC", "#F59E0B", "#EC4899"];

const base = (t: Parameters<typeof ThemeTokenSchema.parse>[0]): ThemeToken => ThemeTokenSchema.parse(t);

export const PRESETS: ThemeToken[] = [
  base({ id: "sang-toi-gian", name: "Sáng tối giản",
    colors: { background: "#FAF9F5", surface: "#FFFFFF", text: "#1F1E1D", muted: "#6B6A68", accent: "#1F1E1D", accentText: "#FFFFFF" },
    font: { family: "be-vietnam", headingWeight: 700, bodyWeight: 500, uppercase: false, letterSpacing: 0 },
    cover: { type: "solid", color: "#EDE8DC", pattern: "none" },
    avatar: { shape: "circle", ring: false, ringWidth: 0 },
    link: { style: "fill", radius: 999, background: "#1F1E1D", textColor: "#FFFFFF", shadow: false },
    radius: 16, divider: { style: "line" }, spacing: "comfortable",
    layout: { avatarPosition: "center", columns: 1, socialLayout: "row", cardRadius: 16 },
    effects: { animation: "fade", clickEffect: "ripple", touchEffect: "ripple", hoverEffect: "lift", speed: "normal" },
    background: { animation: "none", speed: "normal" },
    align: "center", social: { style: "circle" } }),
  base({ id: "neon-toi", name: "Neon tối",
    colors: { background: "#0B0B1A", surface: "#15152B", text: "#FFFFFF", muted: "#9CA3AF", accent: "#22D3EE", accentText: "#0B0B1A", accent2: "#7C3AED" },
    font: { family: "be-vietnam", headingWeight: 700, bodyWeight: 500, uppercase: false, letterSpacing: 0 },
    cover: { type: "gradient", color: "#7C3AED", color2: "#22D3EE", direction: "to right", pattern: "none" },
    avatar: { shape: "circle", ring: true, ringColor: "#22D3EE", ringWidth: 3 },
    link: { style: "neon", radius: 16, background: "#15152B", textColor: "#FFFFFF", borderColor: "#22D3EE", shadow: true },
    radius: 16, divider: { style: "dots" }, spacing: "comfortable",
    layout: { avatarPosition: "center", columns: 1, socialLayout: "row", cardRadius: 16 },
    effects: { animation: "pop", clickEffect: "sparkle", touchEffect: "ripple", hoverEffect: "glow", speed: "normal" },
    background: { animation: "stars", speed: "normal" },
    align: "center", social: { style: "circle" } }),
  base({ id: "keo-pastel", name: "Kẹo pastel",
    colors: { background: "#FDE7F0", surface: "#FFFFFF", text: "#5B2333", muted: "#9B7B86", accent: "#F9A8D4", accentText: "#5B2333", accent2: "#C4B5FD" },
    font: { family: "be-vietnam", headingWeight: 600, bodyWeight: 500, uppercase: false, letterSpacing: 0 },
    cover: { type: "solid", color: "#FBCFE8", pattern: "none" },
    avatar: { shape: "squircle", ring: true, ringColor: "#FFFFFF", ringWidth: 3 },
    link: { style: "softShadow", radius: 24, background: "#FFFFFF", textColor: "#5B2333", shadow: true },
    radius: 24, divider: { style: "dots" }, spacing: "roomy",
    layout: { avatarPosition: "center", columns: 1, socialLayout: "row", cardRadius: 24 },
    effects: { animation: "bounce", clickEffect: "heart", touchEffect: "ripple", hoverEffect: "lift", speed: "normal" },
    background: { animation: "blobs", speed: "slow" },
    align: "center", social: { style: "circle" } }),
  base({ id: "brutalist-vang", name: "Brutalist vàng",
    colors: { background: "#FFD500", surface: "#FFFFFF", text: "#000000", muted: "#333333", accent: "#000000", accentText: "#FFD500", accent2: "#7C3AED" },
    font: { family: "be-vietnam", headingWeight: 800, bodyWeight: 700, uppercase: true, letterSpacing: 0.02 },
    cover: { type: "pattern", color: "#FFD500", color2: "#000000", pattern: "stripes" },
    avatar: { shape: "square", ring: true, ringColor: "#000000", ringWidth: 3 },
    link: { style: "brutalist", radius: 0, background: "#FFFFFF", textColor: "#000000", borderColor: "#000000", shadow: true },
    radius: 0, divider: { style: "line" }, spacing: "comfortable",
    layout: { avatarPosition: "center", columns: 1, socialLayout: "row", cardRadius: 0 },
    effects: { animation: "none", clickEffect: "scale", touchEffect: "none", hoverEffect: "none", speed: "fast" },
    background: { animation: "grid", speed: "normal" },
    align: "center", social: { style: "square" } }),
  base({ id: "brutalist", name: "Brutalist",
    colors: { background: "#FFF9DB", surface: "#FFFFFF", text: "#000000", muted: "#5A5A5A", accent: "#FF5C00", accentText: "#FFFFFF", accent2: "#FFD500" },
    font: { family: "space-grotesk", headingWeight: 800, bodyWeight: 700, uppercase: true, letterSpacing: 0.02 },
    cover: { type: "pattern", color: "#FFD500", color2: "#000000", pattern: "grid" },
    avatar: { shape: "square", ring: true, ringColor: "#000000", ringWidth: 3 },
    link: { style: "brutalist", radius: 0, background: "#FFD500", textColor: "#000000", borderColor: "#000000", shadow: true },
    radius: 0, divider: { style: "line" }, spacing: "comfortable",
    layout: { avatarPosition: "center", columns: 1, socialLayout: "row", cardRadius: 0 },
    effects: { animation: "pop", clickEffect: "scale", touchEffect: "ripple", hoverEffect: "none", speed: "fast" },
    background: { animation: "grid", speed: "normal" },
    align: "center", social: { style: "square" } }),
  base({ id: "toi-sang", name: "Tối sang",
    colors: { background: "#111111", surface: "#1C1C1C", text: "#F5F1E8", muted: "#A8A29A", accent: "#C9A227", accentText: "#111111" },
    font: { family: "playfair", headingWeight: 600, bodyWeight: 500, uppercase: false, letterSpacing: 0.04 },
    cover: { type: "solid", color: "#111111", pattern: "none" },
    avatar: { shape: "circle", ring: true, ringColor: "#C9A227", ringWidth: 2 },
    link: { style: "outline", radius: 8, background: "#1C1C1C", textColor: "#C9A227", borderColor: "#C9A227", shadow: false },
    radius: 8, divider: { style: "line" }, spacing: "roomy",
    layout: { avatarPosition: "center", columns: 1, socialLayout: "row", cardRadius: 8 },
    effects: { animation: "fade", clickEffect: "ripple", touchEffect: "ripple", hoverEffect: "lift", speed: "slow" },
    background: { animation: "none", speed: "normal" },
    align: "center", social: { style: "circle" } }),
  base({ id: "rung-xanh", name: "Rừng xanh",
    colors: { background: "#E8F0E4", surface: "#FFFFFF", text: "#1A2E1A", muted: "#5A7355", accent: "#2D6A4F", accentText: "#FFFFFF" },
    font: { family: "be-vietnam", headingWeight: 600, bodyWeight: 500, uppercase: false, letterSpacing: 0 },
    cover: { type: "gradient", color: "#74C69D", color2: "#FFFFFF", direction: "to bottom", pattern: "none" },
    avatar: { shape: "circle", ring: true, ringColor: "#2D6A4F", ringWidth: 3 },
    link: { style: "fill", radius: 999, background: "#2D6A4F", textColor: "#FFFFFF", shadow: false },
    radius: 16, divider: { style: "line" }, spacing: "comfortable",
    layout: { avatarPosition: "center", columns: 1, socialLayout: "row", cardRadius: 16 },
    effects: { animation: "slideUp", clickEffect: "ripple", touchEffect: "ripple", hoverEffect: "lift", speed: "normal" },
    background: { animation: "waves", speed: "slow" },
    align: "center", social: { style: "circle" } }),
  base({ id: "bien", name: "Biển",
    colors: { background: "#E0F2FE", surface: "#FFFFFF", text: "#0C4A6E", muted: "#5B8CA8", accent: "#0284C7", accentText: "#FFFFFF" },
    font: { family: "be-vietnam", headingWeight: 500, bodyWeight: 500, uppercase: false, letterSpacing: 0 },
    cover: { type: "gradient", color: "#0284C7", color2: "#E0F2FE", direction: "to bottom", pattern: "waves" },
    avatar: { shape: "squircle", ring: true, ringColor: "#FFFFFF", ringWidth: 3 },
    link: { style: "softShadow", radius: 16, background: "#FFFFFF", textColor: "#0C4A6E", shadow: true },
    radius: 16, divider: { style: "line" }, spacing: "comfortable",
    layout: { avatarPosition: "center", columns: 1, socialLayout: "row", cardRadius: 16 },
    effects: { animation: "fade", clickEffect: "ripple", touchEffect: "ripple", hoverEffect: "lift", speed: "normal" },
    background: { animation: "waves", speed: "normal" },
    align: "center", social: { style: "circle" } }),
  base({ id: "bien-diu", name: "Biển dịu",
    colors: { background: "#EEF6F7", surface: "#FFFFFF", text: "#1F3D47", muted: "#6B8A94", accent: "#5B8FA3", accentText: "#FFFFFF", accent2: "#A8CBD6" },
    font: { family: "be-vietnam", headingWeight: 500, bodyWeight: 500, uppercase: false, letterSpacing: 0 },
    cover: { type: "gradient", color: "#A8CBD6", color2: "#EEF6F7", direction: "to bottom", pattern: "waves" },
    avatar: { shape: "squircle", ring: true, ringColor: "#FFFFFF", ringWidth: 3 },
    link: { style: "softShadow", radius: 16, background: "#FFFFFF", textColor: "#1F3D47", shadow: true },
    radius: 16, divider: { style: "line" }, spacing: "comfortable",
    layout: { avatarPosition: "center", columns: 1, socialLayout: "row", cardRadius: 16 },
    effects: { animation: "fade", clickEffect: "ripple", touchEffect: "ripple", hoverEffect: "lift", speed: "slow" },
    background: { animation: "waves", speed: "slow" },
    align: "center", social: { style: "circle" } }),
  base({ id: "hoang-hon", name: "Hoàng hôn",
    colors: { background: "#FF7E5F", surface: "#FFFFFF", text: "#FFFFFF", muted: "#FFE4D6", accent: "#FFFFFF", accentText: "#FF7E5F", accent2: "#FEB47B" },
    font: { family: "be-vietnam", headingWeight: 700, bodyWeight: 500, uppercase: false, letterSpacing: 0 },
    cover: { type: "gradient", color: "#FF7E5F", color2: "#FEB47B", direction: "135deg", pattern: "none" },
    avatar: { shape: "circle", ring: true, ringColor: "#FFFFFF", ringWidth: 3 },
    link: { style: "glass", radius: 999, background: "#FFFFFF", textColor: "#FFFFFF", shadow: false },
    radius: 24, divider: { style: "dots" }, spacing: "comfortable",
    layout: { avatarPosition: "center", columns: 1, socialLayout: "row", cardRadius: 24 },
    effects: { animation: "slideUp", clickEffect: "sparkle", touchEffect: "ripple", hoverEffect: "glow", speed: "normal" },
    background: { animation: "gradient", speed: "slow" },
    align: "center", social: { style: "circle" } }),
  base({ id: "retro-90s", name: "Retro 90s",
    colors: { background: "#FFF3E0", surface: "#FFFFFF", text: "#333333", muted: "#8A7B68", accent: "#FF6EC7", accentText: "#FFFFFF", accent2: "#7FFFD4" },
    font: { family: "space-grotesk", headingWeight: 700, bodyWeight: 500, uppercase: false, letterSpacing: 0 },
    cover: { type: "pattern", color: "#FFF3E0", color2: "#FF6EC7", pattern: "dots" },
    avatar: { shape: "squircle", ring: true, ringColor: "#000000", ringWidth: 2 },
    link: { style: "brutalist", radius: 12, background: "#FF6EC7", textColor: "#FFFFFF", borderColor: "#000000", shadow: true },
    radius: 12, divider: { style: "dashed" }, spacing: "comfortable",
    layout: { avatarPosition: "center", columns: 1, socialLayout: "row", cardRadius: 12 },
    effects: { animation: "pop", clickEffect: "confetti", touchEffect: "ripple", hoverEffect: "lift", speed: "normal" },
    background: { animation: "grid", speed: "normal" },
    align: "center", social: { style: "square" } }),
  base({ id: "mono-den-trang", name: "Mono đen trắng",
    colors: { background: "#FFFFFF", surface: "#FFFFFF", text: "#000000", muted: "#666666", accent: "#000000", accentText: "#FFFFFF" },
    font: { family: "be-vietnam", headingWeight: 700, bodyWeight: 400, uppercase: false, letterSpacing: 0 },
    cover: { type: "solid", color: "#FFFFFF", pattern: "none" },
    avatar: { shape: "circle", ring: false, ringWidth: 0 },
    link: { style: "outline", radius: 4, background: "#FFFFFF", textColor: "#000000", borderColor: "#000000", shadow: false },
    radius: 4, divider: { style: "line" }, spacing: "comfortable",
    layout: { avatarPosition: "center", columns: 1, socialLayout: "row", cardRadius: 4 },
    effects: { animation: "none", clickEffect: "none", touchEffect: "none", hoverEffect: "none", speed: "fast" },
    background: { animation: "none", speed: "normal" },
    align: "left", social: { style: "circle" } }),
  base({ id: "cyberpunk", name: "Cyberpunk",
    colors: { background: "#0D0221", surface: "#1A0B2E", text: "#00F0FF", muted: "#8A7FB8", accent: "#FF003C", accentText: "#FFFFFF", accent2: "#00F0FF" },
    font: { family: "jetbrains-mono", headingWeight: 700, bodyWeight: 500, uppercase: true, letterSpacing: 0.05 },
    cover: { type: "gradient", color: "#0D0221", color2: "#3B0764", direction: "to bottom", pattern: "grid" },
    avatar: { shape: "square", ring: true, ringColor: "#00F0FF", ringWidth: 2 },
    link: { style: "neon", radius: 4, background: "#1A0B2E", textColor: "#00F0FF", borderColor: "#00F0FF", shadow: true },
    radius: 4, divider: { style: "dashed" }, spacing: "compact",
    layout: { avatarPosition: "center", columns: 1, socialLayout: "row", cardRadius: 4 },
    effects: { animation: "zoom", clickEffect: "firework", touchEffect: "ripple", hoverEffect: "glow", speed: "fast" },
    background: { animation: "grid", speed: "fast" },
    align: "center", social: { style: "square" } }),
  base({ id: "giay-kraft", name: "Giấy Kraft",
    colors: { background: "#F5EFE6", surface: "#FFFDF8", text: "#4A3728", muted: "#8B7B68", accent: "#8B5E3C", accentText: "#FFFFFF" },
    font: { family: "playfair", headingWeight: 600, bodyWeight: 500, uppercase: false, letterSpacing: 0 },
    cover: { type: "pattern", color: "#F5EFE6", color2: "#D9C7A7", pattern: "dots" },
    avatar: { shape: "circle", ring: true, ringColor: "#8B5E3C", ringWidth: 2 },
    link: { style: "outline", radius: 12, background: "#FFFDF8", textColor: "#4A3728", borderColor: "#8B5E3C", shadow: false },
    radius: 12, divider: { style: "dashed" }, spacing: "roomy",
    layout: { avatarPosition: "center", columns: 1, socialLayout: "row", cardRadius: 12 },
    effects: { animation: "fade", clickEffect: "ripple", touchEffect: "ripple", hoverEffect: "lift", speed: "slow" },
    background: { animation: "none", speed: "normal" },
    align: "center", social: { style: "circle" } }),
  base({ id: "hong-dao", name: "Hồng đào",
    colors: { background: "#FFF1E6", surface: "#FFFFFF", text: "#7C2D12", muted: "#B07A5E", accent: "#FB7185", accentText: "#FFFFFF", accent2: "#FDBA74" },
    font: { family: "nunito", headingWeight: 700, bodyWeight: 500, uppercase: false, letterSpacing: 0 },
    cover: { type: "gradient", color: "#FDBA74", color2: "#F9A8D4", direction: "135deg", pattern: "none" },
    avatar: { shape: "circle", ring: true, ringColor: "#FFFFFF", ringWidth: 3 },
    link: { style: "pill", radius: 999, background: "#FB7185", textColor: "#FFFFFF", shadow: true },
    radius: 20, divider: { style: "dots" }, spacing: "comfortable",
    layout: { avatarPosition: "center", columns: 1, socialLayout: "row", cardRadius: 20 },
    effects: { animation: "bounce", clickEffect: "heart", touchEffect: "ripple", hoverEffect: "lift", speed: "normal" },
    background: { animation: "blobs", speed: "slow" },
    align: "center", social: { style: "circle" } }),
  base({ id: "tim-mong", name: "Tím mộng",
    colors: { background: "#F3E8FF", surface: "#FFFFFF", text: "#4C1D95", muted: "#8B7BB8", accent: "#A855F7", accentText: "#FFFFFF", accent2: "#EC4899" },
    font: { family: "playfair", headingWeight: 600, bodyWeight: 500, uppercase: false, letterSpacing: 0.02 },
    cover: { type: "gradient", color: "#A855F7", color2: "#EC4899", direction: "to right", pattern: "none" },
    avatar: { shape: "squircle", ring: true, ringColor: "#FFFFFF", ringWidth: 3 },
    link: { style: "gradient", radius: 16, background: "#A855F7", textColor: "#FFFFFF", shadow: true },
    radius: 16, divider: { style: "dots" }, spacing: "comfortable",
    layout: { avatarPosition: "center", columns: 1, socialLayout: "row", cardRadius: 16 },
    effects: { animation: "fade", clickEffect: "sparkle", touchEffect: "ripple", hoverEffect: "glow", speed: "normal" },
    background: { animation: "aurora", speed: "slow" },
    align: "center", social: { style: "circle" } }),
  base({ id: "xanh-mint", name: "Xanh mint",
    colors: { background: "#ECFDF5", surface: "#FFFFFF", text: "#064E3B", muted: "#5E9C86", accent: "#10B981", accentText: "#FFFFFF" },
    font: { family: "inter", headingWeight: 600, bodyWeight: 500, uppercase: false, letterSpacing: 0 },
    cover: { type: "solid", color: "#A7F3D0", pattern: "none" },
    avatar: { shape: "circle", ring: true, ringColor: "#10B981", ringWidth: 3 },
    link: { style: "fill", radius: 999, background: "#10B981", textColor: "#FFFFFF", shadow: false },
    radius: 16, divider: { style: "line" }, spacing: "comfortable",
    layout: { avatarPosition: "center", columns: 1, socialLayout: "row", cardRadius: 16 },
    effects: { animation: "slideUp", clickEffect: "ripple", touchEffect: "ripple", hoverEffect: "lift", speed: "normal" },
    background: { animation: "bubbles", speed: "normal" },
    align: "center", social: { style: "circle" } }),
  base({ id: "do-do", name: "Đỏ đô",
    colors: { background: "#450A0A", surface: "#5B1111", text: "#FEF2F2", muted: "#D8A5A5", accent: "#DC2626", accentText: "#FFFFFF", accent2: "#F59E0B" },
    font: { family: "playfair", headingWeight: 700, bodyWeight: 500, uppercase: false, letterSpacing: 0.03 },
    cover: { type: "solid", color: "#450A0A", pattern: "none" },
    avatar: { shape: "circle", ring: true, ringColor: "#F59E0B", ringWidth: 2 },
    link: { style: "outline", radius: 12, background: "#5B1111", textColor: "#FCA5A5", borderColor: "#DC2626", shadow: false },
    radius: 12, divider: { style: "line" }, spacing: "roomy",
    layout: { avatarPosition: "center", columns: 1, socialLayout: "row", cardRadius: 12 },
    effects: { animation: "fade", clickEffect: "ripple", touchEffect: "ripple", hoverEffect: "lift", speed: "slow" },
    background: { animation: "stars", speed: "slow" },
    align: "center", social: { style: "circle" } }),
  base({ id: "cam-chay", name: "Cam cháy",
    colors: { background: "#FFFBEB", surface: "#FFFFFF", text: "#431407", muted: "#9C6B4A", accent: "#EA580C", accentText: "#FFFFFF", accent2: "#F59E0B" },
    font: { family: "montserrat", headingWeight: 700, bodyWeight: 500, uppercase: false, letterSpacing: 0 },
    cover: { type: "gradient", color: "#EA580C", color2: "#F59E0B", direction: "135deg", pattern: "none" },
    avatar: { shape: "squircle", ring: true, ringColor: "#FFFFFF", ringWidth: 3 },
    link: { style: "fill", radius: 12, background: "#EA580C", textColor: "#FFFFFF", shadow: true },
    radius: 12, divider: { style: "line" }, spacing: "comfortable",
    layout: { avatarPosition: "center", columns: 1, socialLayout: "row", cardRadius: 12 },
    effects: { animation: "pop", clickEffect: "sparkle", touchEffect: "ripple", hoverEffect: "lift", speed: "normal" },
    background: { animation: "waves", speed: "normal" },
    align: "center", social: { style: "circle" } }),
  base({ id: "xanh-navy", name: "Xanh navy",
    colors: { background: "#0F172A", surface: "#1E293B", text: "#F1F5F9", muted: "#94A3B8", accent: "#38BDF8", accentText: "#0F172A", accent2: "#818CF8" },
    font: { family: "space-grotesk", headingWeight: 600, bodyWeight: 500, uppercase: false, letterSpacing: 0 },
    cover: { type: "gradient", color: "#1E3A8A", color2: "#0F172A", direction: "to bottom", pattern: "grid" },
    avatar: { shape: "square", ring: true, ringColor: "#38BDF8", ringWidth: 2 },
    link: { style: "outline", radius: 8, background: "#1E293B", textColor: "#38BDF8", borderColor: "#38BDF8", shadow: false },
    radius: 8, divider: { style: "line" }, spacing: "comfortable",
    layout: { avatarPosition: "center", columns: 1, socialLayout: "row", cardRadius: 8 },
    effects: { animation: "fade", clickEffect: "ripple", touchEffect: "ripple", hoverEffect: "glow", speed: "normal" },
    background: { animation: "grid", speed: "slow" },
    align: "center", social: { style: "circle" } }),
  base({ id: "galaxy", name: "Galaxy",
    colors: { background: "#050510", surface: "#141432", text: "#E0E7FF", muted: "#8B8BB8", accent: "#C084FC", accentText: "#FFFFFF", accent2: "#22D3EE" },
    font: { family: "space-grotesk", headingWeight: 700, bodyWeight: 500, uppercase: false, letterSpacing: 0 },
    cover: { type: "gradient", color: "#4C1D95", color2: "#050510", direction: "to bottom", pattern: "none" },
    avatar: { shape: "circle", ring: true, ringColor: "#C084FC", ringWidth: 3 },
    link: { style: "gradient", radius: 16, background: "#7C3AED", textColor: "#FFFFFF", borderColor: "#22D3EE", shadow: true },
    radius: 16, divider: { style: "dots" }, spacing: "comfortable",
    layout: { avatarPosition: "center", columns: 1, socialLayout: "row", cardRadius: 16 },
    effects: { animation: "zoom", clickEffect: "firework", touchEffect: "ripple", hoverEffect: "glow", speed: "normal" },
    background: { animation: "particles", speed: "slow" },
    align: "center", social: { style: "circle" } }),
  base({ id: "giang-sinh", name: "Giáng sinh",
    colors: { background: "#14532D", surface: "#166534", text: "#FEFCE8", muted: "#BBF7D0", accent: "#DC2626", accentText: "#FFFFFF", accent2: "#16A34A" },
    font: { family: "nunito", headingWeight: 700, bodyWeight: 600, uppercase: false, letterSpacing: 0 },
    cover: { type: "pattern", color: "#14532D", color2: "#DC2626", pattern: "dots" },
    avatar: { shape: "square", ring: true, ringColor: "#FDE68A", ringWidth: 3 },
    link: { style: "fill", radius: 12, background: "#DC2626", textColor: "#FFFFFF", shadow: true },
    radius: 12, divider: { style: "dots" }, spacing: "comfortable",
    layout: { avatarPosition: "center", columns: 1, socialLayout: "row", cardRadius: 12 },
    effects: { animation: "bounce", clickEffect: "confetti", touchEffect: "ripple", hoverEffect: "lift", speed: "normal" },
    background: { animation: "bubbles", speed: "slow" },
    align: "center", social: { style: "circle" } }),
];

export function getPreset(id: string): ThemeToken {
  return PRESETS.find((p) => p.id === id) ?? PRESETS[0];
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** Deep-merge 2 object thuần (mảng ghi đè, không merge từng phần tử). */
function deepMerge(base: Record<string, unknown>, over: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(over)) {
    out[k] = isPlainObject(v) && isPlainObject(out[k]) ? deepMerge(out[k] as Record<string, unknown>, v) : v;
  }
  return out;
}

/** Token người dùng: preset + customTheme (deep-merge thật, custom thắng từng lá).
 *  Merge xong validate toàn bộ bằng ThemeTokenSchema — sai (VD màu không phải hex) thì trả preset. */
export function resolveTheme(themeId: string, customTheme: unknown): ThemeToken {
  const preset = getPreset(themeId);
  if (!isPlainObject(customTheme)) return preset;
  const parsed = ThemeTokenSchema.safeParse(deepMerge(preset as unknown as Record<string, unknown>, customTheme));
  return parsed.success ? parsed.data : preset;
}

/** Random theme: preset ngẫu nhiên + accent/ngẫu nhiên vài token — nút "Ngẫu nhiên" trong Giao diện. */
export function randomTheme(): ThemeToken {
  const preset = PRESETS[Math.floor(Math.random() * PRESETS.length)];
  const accent = ACCENT_SUGGESTIONS[Math.floor(Math.random() * ACCENT_SUGGESTIONS.length)];
  const linkStyle = LINK_STYLES[Math.floor(Math.random() * LINK_STYLES.length)];
  const bg = BG_ANIMATIONS[Math.floor(Math.random() * BG_ANIMATIONS.length)];
  return {
    ...preset,
    id: preset.id,
    colors: { ...preset.colors, accent },
    link: { ...preset.link, style: linkStyle },
    background: { ...preset.background, animation: bg },
  };
}

export const SPACING_MAP = {
  compact: { gap: "10px", pad: "12px" },
  comfortable: { gap: "14px", pad: "16px" },
  roomy: { gap: "20px", pad: "24px" },
} as const;

export const SPEED_MS: Record<SpeedId, { anim: string; bg: string }> = {
  slow: { anim: "0.9s", bg: "26s" },
  normal: { anim: "0.55s", bg: "14s" },
  fast: { anim: "0.3s", bg: "7s" },
};

export function coverCss(t: ThemeToken): string {
  const c = t.cover;
  if (c.type === "image" && c.imageUrl) return `url(${c.imageUrl}) center/cover no-repeat`;
  if (c.type === "gradient") return `linear-gradient(${c.direction}, ${c.color}, ${c.color2 ?? c.color}${c.color3 ? `, ${c.color3}` : ""})`;
  if (c.type === "pattern") {
    const a = c.color, b = c.color2 ?? c.color;
    switch (c.pattern) {
      case "stripes": return `repeating-linear-gradient(45deg, ${a} 0 14px, ${b} 14px 28px)`;
      case "dots": return `radial-gradient(${b} 2px, transparent 2.5px) 0 0/22px 22px, ${a}`;
      case "grid": return `linear-gradient(${b}22 1px, transparent 1px) 0 0/24px 24px, linear-gradient(90deg, ${b}22 1px, transparent 1px) 0 0/24px 24px, ${a}`;
      case "checker": return `conic-gradient(${a} 25%, ${b} 0 50%, ${a} 0 75%, ${b} 0) 0 0/32px 32px`;
      case "waves": return `radial-gradient(circle at 50% 0%, ${b}55 0 40%, transparent 41%), ${a}`;
      default: return a;
    }
  }
  return c.color;
}

/** Chuyển token → CSS variables để component dùng (không hard-code theo preset). */
export function themeToCssVars(t: ThemeToken): Record<string, string> {
  const sp = SPACING_MAP[t.spacing];
  const avatarRadius = t.avatar.shape === "circle" ? "50%" : t.avatar.shape === "squircle" ? "28%" : "8px";
  const speed = SPEED_MS[t.effects.speed];
  const bgSpeed = SPEED_MS[t.background.speed];
  return {
    "--lb-bg": t.colors.background,
    "--lb-surface": t.colors.surface,
    "--lb-text": t.colors.text,
    "--lb-muted": t.colors.muted,
    "--lb-accent": t.colors.accent,
    "--lb-accent-text": t.colors.accentText,
    "--lb-accent2": t.colors.accent2 ?? t.colors.accent,
    "--lb-font": FONT_FAMILIES[t.font.family].stack,
    "--lb-heading-weight": String(t.font.headingWeight),
    "--lb-body-weight": String(t.font.bodyWeight),
    "--lb-uppercase": t.font.uppercase ? "uppercase" : "none",
    "--lb-letter-spacing": `${t.font.letterSpacing}em`,
    "--lb-cover": coverCss(t),
    "--lb-avatar-radius": avatarRadius,
    "--lb-avatar-ring": t.avatar.ring ? `${t.avatar.ringWidth}px solid ${t.avatar.ringColor ?? t.colors.accent}` : "none",
    "--lb-link-bg": t.link.background ?? t.colors.accent,
    "--lb-link-text": t.link.textColor ?? t.colors.accentText,
    "--lb-link-border": t.link.borderColor ?? "transparent",
    "--lb-link-radius": `${t.link.radius}px`,
    "--lb-radius": `${t.radius}px`,
    "--lb-card-radius": `${t.layout.cardRadius}px`,
    "--lb-gap": sp.gap,
    "--lb-pad": sp.pad,
    "--lb-align": t.align,
    "--lb-anim-duration": speed.anim,
    "--lb-bg-duration": bgSpeed.bg,
    "--lb-columns": String(t.layout.columns),
  };
}

/** Class cho từng kiểu nút — suy ra từ token, không theo preset. */
export function linkStyleClass(t: ThemeToken): string {
  const baseCls = "lb-link";
  switch (t.link.style) {
    case "outline": return `${baseCls} lb-link-outline`;
    case "softShadow": return `${baseCls} lb-link-soft`;
    case "brutalist": return `${baseCls} lb-link-brutalist`;
    case "glass": return `${baseCls} lb-link-glass`;
    case "gradient": return `${baseCls} lb-link-gradient`;
    case "neon": return `${baseCls} lb-link-neon`;
    case "pill": return `${baseCls} lb-link-pill`;
    case "square": return `${baseCls} lb-link-square`;
    case "minimal": return `${baseCls} lb-link-minimal`;
    case "dashed": return `${baseCls} lb-link-dashed`;
    case "double": return `${baseCls} lb-link-double`;
    default: return `${baseCls} lb-link-fill`;
  }
}

export function avatarRadius(t: ThemeToken): string {
  return t.avatar.shape === "circle" ? "50%" : t.avatar.shape === "squircle" ? "28%" : "8px";
}

/** Class animation vào trang theo token (stagger qua --lb-anim-delay từng item). */
export function entranceClass(t: ThemeToken): string {
  switch (t.effects.animation) {
    case "fade": return "lb-enter-fade";
    case "slideUp": return "lb-enter-slide";
    case "pop": return "lb-enter-pop";
    case "bounce": return "lb-enter-bounce";
    case "zoom": return "lb-enter-zoom";
    case "flip": return "lb-enter-flip";
    case "stagger": return "lb-enter-stagger";
    case "slideLeft": return "lb-enter-slide-left";
    case "slideRight": return "lb-enter-slide-right";
    case "fadeZoom": return "lb-enter-fade-zoom";
    default: return "";
  }
}

export function hoverClass(t: ThemeToken): string {
  switch (t.effects.hoverEffect) {
    case "lift": return "lb-hover-lift";
    case "glow": return "lb-hover-glow";
    case "shine": return "lb-hover-shine";
    case "zoom": return "lb-hover-zoom";
    case "tilt": return "lb-hover-tilt";
    default: return "";
  }
}
