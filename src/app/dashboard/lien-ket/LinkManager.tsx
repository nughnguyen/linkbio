"use client";
// Quản lý liên kết: thêm/sửa (bottom-sheet), kéo thả LinkList, optimistic update + autosave.
// Chọn loại block bằng lưới thẻ trực quan theo nhóm; form đổi field theo loại đã chọn,
// required theo đúng blockConfigSchema — vd divider (label optional) thì tiêu đề
// không bắt buộc, không thể kẹt ở "Please fill out this field." như trước.
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { LinkItem } from "@/components/LinkList";
// dnd-kit sinh id aria-describedby bằng counter tăng dần → server và client
// lệch nhau (DndDescribedBy-13 vs -0) gây hydration mismatch. List chỉ tương
// tác bằng JS nên render client-only.
const LinkList = dynamic(() => import("@/components/LinkList"), { ssr: false });
import type { BlockType } from "@/lib/validation";
import { LINK_ANIMS, LINK_ANIM_LABELS } from "@/lib/validation";
import { CLICK_EFFECTS, CLICK_EFFECT_LABELS } from "@/lib/theme";
import { siteHost } from "@/lib/utils";

type BlockRow = { id: string; type: string; config: Record<string, unknown>; isVisible: boolean; isPinned: boolean; clicks: number };

const TYPE_LABEL: Record<string, string> = {
  link: "Liên kết", card: "Thẻ (card)", social: "Mạng xã hội", divider: "Ngăn cách", text: "Đoạn văn",
  map: "Bản đồ", embed: "Nhúng video/nhạc", form: "Form thu email", tip: "Ủng hộ (tip)", chat: "Nút chat",
  countdown: "Đếm ngược", image: "Ảnh", faq: "FAQ",
  gallery: "Thư viện ảnh", video: "Video", audio: "Audio", schedule: "Lịch / giờ mở cửa",
  testimonial: "Đánh giá / testimonial", price: "Menu giá", file: "File tải xuống",
};

// Mô tả 1 dòng cho từng loại block trong lưới chọn.
const TYPE_META: Record<BlockType, { icon: string; desc: string }> = {
  link: { icon: "🔗", desc: "Một nút bấm dẫn ra ngoài" },
  card: { icon: "🪪", desc: "Thẻ có ảnh + mô tả" },
  social: { icon: "📱", desc: "Icon tròn mạng xã hội" },
  chat: { icon: "💬", desc: "Nút nhắn Zalo, WhatsApp…" },
  file: { icon: "📎", desc: "Cho người xem tải file" },
  text: { icon: "📝", desc: "Một đoạn chữ giới thiệu" },
  image: { icon: "🖼️", desc: "Một tấm ảnh, bấm được" },
  gallery: { icon: "🖼️", desc: "Lưới nhiều ảnh" },
  video: { icon: "🎬", desc: "Video YouTube hoặc MP4" },
  audio: { icon: "🎵", desc: "Trình phát nhạc / podcast" },
  embed: { icon: "▶️", desc: "Nhúng YouTube, Spotify…" },
  map: { icon: "📍", desc: "Địa chỉ + nút chỉ đường" },
  faq: { icon: "❓", desc: "Câu hỏi – đáp mở rộng" },
  form: { icon: "✉️", desc: "Thu email người theo dõi" },
  tip: { icon: "💝", desc: "Nút ủng hộ bằng VietQR" },
  countdown: { icon: "⏳", desc: "Đồng hồ đếm ngược" },
  schedule: { icon: "🗓️", desc: "Giờ mở cửa theo ngày" },
  testimonial: { icon: "⭐", desc: "Lời khen từ khách hàng" },
  price: { icon: "🧾", desc: "Bảng giá món / dịch vụ" },
  divider: { icon: "➖", desc: "Một vạch ngăn trơn" },
};

const TYPE_GROUPS: { title: string; hl: string; types: BlockType[] }[] = [
  { title: "Liên kết", hl: "mm-hl-yellow", types: ["link", "card", "social", "chat", "file"] },
  { title: "Nội dung", hl: "mm-hl-mint", types: ["text", "image", "gallery", "video", "audio", "embed", "map", "faq"] },
  { title: "Tương tác", hl: "mm-hl-lavender", types: ["form", "tip", "countdown", "schedule", "testimonial", "price"] },
  { title: "Trang trí", hl: "mm-hl-pink", types: ["divider"] },
];

// Field nào hiện + bắt buộc ra sao, theo đúng blockConfigSchema (đừng đoán):
// link/card/social/chat/file: url bắt buộc; image/video/audio/gallery: url bắt buộc
// (imageUrl/videoUrl/audioUrl/images min 1); faq: câu trả lời bắt buộc; price: giá bắt buộc;
// divider: chỉ label optional — không field nào bắt buộc.
type FieldSpec = {
  showTitle: boolean; titleLabel: string; titlePlaceholder: string; titleRequired: boolean; titleTextarea?: boolean;
  showUrl: boolean; urlLabel: string; urlPlaceholder: string; urlType?: "url" | "text";
  showExtra: boolean; extraLabel: string; extraPlaceholder: string; extraRequired: boolean; extraHint?: string; extraDatetime?: boolean; extraTextarea?: boolean;
};
const NO_EXTRA: Pick<FieldSpec, "showExtra" | "extraLabel" | "extraPlaceholder" | "extraRequired"> = { showExtra: false, extraLabel: "", extraPlaceholder: "", extraRequired: false };
const NO_URL: Pick<FieldSpec, "showUrl" | "urlLabel" | "urlPlaceholder"> = { showUrl: false, urlLabel: "", urlPlaceholder: "" };
const FIELD_SPEC: Record<BlockType, FieldSpec> = {
  link: { showTitle: true, titleLabel: "Tiêu đề", titlePlaceholder: "vd: Kênh YouTube", titleRequired: true, showUrl: true, urlLabel: "URL", urlPlaceholder: "https://...", urlType: "url", ...NO_EXTRA },
  card: { showTitle: true, titleLabel: "Tiêu đề", titlePlaceholder: "vd: Combo khai trương", titleRequired: true, showUrl: true, urlLabel: "URL", urlPlaceholder: "https://...", urlType: "url", showExtra: true, extraLabel: "Phụ đề (không bắt buộc)", extraPlaceholder: "vd: Giảm 20% hôm nay", extraRequired: false },
  social: { showTitle: true, titleLabel: "Tên hiển thị / handle", titlePlaceholder: "vd: @minhanh", titleRequired: true, showUrl: true, urlLabel: "URL trang cá nhân", urlPlaceholder: "https://instagram.com/minhanh", urlType: "url", showExtra: true, extraLabel: "Nền tảng", extraPlaceholder: "instagram", extraRequired: false, extraHint: "instagram / tiktok / youtube / facebook / x / zalo / whatsapp / telegram / messenger / linkedin / github / spotify — để trống = instagram" },
  divider: { showTitle: false, titleLabel: "", titlePlaceholder: "", titleRequired: false, ...NO_URL, ...NO_EXTRA },
  text: { showTitle: true, titleLabel: "Nội dung đoạn văn", titlePlaceholder: "Viết vài dòng giới thiệu…", titleRequired: true, titleTextarea: true, ...NO_URL, ...NO_EXTRA },
  map: { showTitle: true, titleLabel: "Địa chỉ", titlePlaceholder: "vd: 12 Nguyễn Huệ, Q.1, TP.HCM", titleRequired: true, ...NO_URL, showExtra: true, extraLabel: "Giờ mở cửa (không bắt buộc)", extraPlaceholder: "vd: 8h–22h", extraRequired: false },
  embed: { showTitle: false, titleLabel: "", titlePlaceholder: "", titleRequired: false, showUrl: true, urlLabel: "URL video / nhạc", urlPlaceholder: "https://youtube.com/watch?v=…", urlType: "url", showExtra: true, extraLabel: "Nhà cung cấp", extraPlaceholder: "youtube", extraRequired: false, extraHint: "youtube / spotify / tiktok / soundcloud — để trống = youtube" },
  form: { showTitle: true, titleLabel: "Tiêu đề form", titlePlaceholder: "vd: Nhận tin mới", titleRequired: true, ...NO_URL, showExtra: true, extraLabel: "Mô tả (không bắt buộc)", extraPlaceholder: "vd: Gửi email mỗi tuần, không spam", extraRequired: false },
  tip: { showTitle: true, titleLabel: "Tiêu đề nút ủng hộ", titlePlaceholder: "vd: Ủng hộ mình một ly cà phê", titleRequired: true, ...NO_URL, ...NO_EXTRA },
  chat: { showTitle: true, titleLabel: "Nhãn nút chat", titlePlaceholder: "vd: Chat Zalo với mình", titleRequired: true, showUrl: true, urlLabel: "URL chat", urlPlaceholder: "https://zalo.me/… hoặc https://wa.me/…", urlType: "url", showExtra: true, extraLabel: "Nền tảng", extraPlaceholder: "zalo", extraRequired: false, extraHint: "zalo / whatsapp / telegram / messenger / phone — để trống = zalo" },
  countdown: { showTitle: true, titleLabel: "Tiêu đề đếm ngược", titlePlaceholder: "vd: Mở bán sau", titleRequired: true, ...NO_URL, showExtra: true, extraLabel: "Ngày giờ đích", extraPlaceholder: "", extraRequired: false, extraHint: "Để trống = 24 giờ nữa", extraDatetime: true },
  image: { showTitle: true, titleLabel: "Chú thích ảnh (không bắt buộc)", titlePlaceholder: "vd: Ảnh bìa album mới", titleRequired: false, showUrl: true, urlLabel: "URL ảnh", urlPlaceholder: "https://…/anh.jpg", urlType: "url", ...NO_EXTRA },
  faq: { showTitle: true, titleLabel: "Câu hỏi", titlePlaceholder: "vd: Ship bao lâu thì tới?", titleRequired: true, ...NO_URL, showExtra: true, extraLabel: "Câu trả lời", extraPlaceholder: "Viết câu trả lời…", extraRequired: true, extraTextarea: true },
  gallery: { showTitle: true, titleLabel: "Chú thích (không bắt buộc)", titlePlaceholder: "vd: Ảnh tuần này", titleRequired: false, showUrl: true, urlLabel: "URL các ảnh, cách nhau bằng dấu phẩy", urlPlaceholder: "https://…/a.jpg, https://…/b.jpg", urlType: "text", ...NO_EXTRA },
  video: { showTitle: true, titleLabel: "Tiêu đề video (không bắt buộc)", titlePlaceholder: "vd: Vlog tuần 12", titleRequired: false, showUrl: true, urlLabel: "URL video", urlPlaceholder: "https://youtube.com/watch?v=… hoặc https://…/video.mp4", urlType: "url", ...NO_EXTRA },
  audio: { showTitle: true, titleLabel: "Tiêu đề audio (không bắt buộc)", titlePlaceholder: "vd: Podcast tập 3", titleRequired: false, showUrl: true, urlLabel: "URL audio", urlPlaceholder: "https://…/audio.mp3", urlType: "url", ...NO_EXTRA },
  schedule: { showTitle: true, titleLabel: "Tiêu đề", titlePlaceholder: "vd: Giờ mở cửa", titleRequired: true, ...NO_URL, showExtra: true, extraLabel: "Ngày trong tuần (không bắt buộc)", extraPlaceholder: "vd: T2–T6: 8h–22h; T7–CN: 9h–21h", extraRequired: false },
  testimonial: { showTitle: true, titleLabel: "Lời đánh giá", titlePlaceholder: "vd: Bánh ngon, giao nhanh, sẽ ủng hộ dài dài!", titleRequired: true, titleTextarea: true, ...NO_URL, showExtra: true, extraLabel: "Tác giả (không bắt buộc)", extraPlaceholder: "vd: Chị Lan — khách quen", extraRequired: false },
  price: { showTitle: true, titleLabel: "Tên món / dịch vụ", titlePlaceholder: "vd: Bánh su kem", titleRequired: true, ...NO_URL, showExtra: true, extraLabel: "Giá", extraPlaceholder: "vd: 45.000đ", extraRequired: true },
  file: { showTitle: true, titleLabel: "Tên file", titlePlaceholder: "vd: Menu-thang-12.pdf", titleRequired: true, showUrl: true, urlLabel: "URL file", urlPlaceholder: "https://…/menu.pdf", urlType: "url", showExtra: true, extraLabel: "Kích thước file (không bắt buộc)", extraPlaceholder: "vd: 2,4 MB", extraRequired: false },
};

function titleOf(b: BlockRow): string {
  const c = b.config as Record<string, unknown>;
  const items = Array.isArray(c.items) ? (c.items as Record<string, unknown>[]) : [];
  const v = c.title ?? c.label ?? c.content ?? c.handle ?? c.address ?? c.caption ?? c.fileName ?? c.quote ?? items[0]?.name ?? items[0]?.q ?? c.platform ?? "";
  return String(v) || TYPE_LABEL[b.type] || b.type;
}
function subtitleOf(b: BlockRow): string {
  const c = b.config;
  return String(c.url ?? c.handle ?? c.address ?? c.provider ?? c.imageUrl ?? c.videoUrl ?? c.audioUrl ?? c.fileUrl ?? "");
}

// ISO datetime (UTC) → giá trị cho input datetime-local (giờ địa phương).
function toLocalInput(iso: unknown): string {
  if (typeof iso !== "string" || !iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

// Field "kiểu hiển thị" riêng từng loại (theo blockConfigSchema) — chỉ hiện control
// nào loại đó dùng; đổi loại thì reset về rỗng, trừ lúc mở sửa thì prefill từ block cũ.
type StyleState = {
  thumbUrl: string; color: string; badge: string; icon: string; effect: string; anim: string; utm: boolean;
  cardImage: string; cardPrice: string; mapsUrl: string; collectPhone: boolean; buttonText: string;
  tipDesc: string; note: string; imgLink: string; role: string; priceDesc: string;
  divStyle: string;
};
const EMPTY_STYLE: StyleState = {
  thumbUrl: "", color: "", badge: "", icon: "", effect: "", anim: "", utm: false,
  cardImage: "", cardPrice: "", mapsUrl: "", collectPhone: false, buttonText: "",
  tipDesc: "", note: "", imgLink: "", role: "", priceDesc: "",
  divStyle: "",
};
const COLOR_SWATCHES = ["#FF5FA2", "#FFD53D", "#2ED296", "#3B4DFF", "#D8CFFF", "#FF8A5C", "#211D33", "#FFFFFF"];
const BADGE_OPTIONS = ["", "Mới", "Hot", "Giảm giá"];
const ICON_SUGGESTIONS = ["🔗", "🎬", "🛒", "📷", "🎵", "💬", "📍", "⭐", "🎁", "📚", "🎮", "💰"];
// Kiểu vạch cho divider: "" = theo theme của trang (block cũ không có style cũng vậy).
const DIVIDER_STYLE_OPTIONS = [
  { id: "", name: "Theo theme" },
  { id: "solid", name: "Vạch liền" },
  { id: "dashed", name: "Đứt nét" },
  { id: "dotted", name: "Chấm tròn" },
  { id: "double", name: "Vạch đôi" },
  { id: "dots", name: "Ba chấm" },
  { id: "stars", name: "Ngôi sao" },
  { id: "label", name: "Chữ ở giữa" },
];
// Vẽ thu nhỏ đúng kiểu vạch trong ô chọn.
function DividerPreview({ style }: { style: string }) {
  if (style === "") return <span className="text-[11px] font-bold text-[#6E6A7A]">Theo theme</span>;
  if (style === "dots") return <span className="text-sm font-bold tracking-[0.3em]">•••</span>;
  if (style === "stars") return <span className="text-sm font-bold tracking-[0.15em]">✦ ✦ ✦</span>;
  if (style === "label") return <span className="flex w-full items-center gap-1.5"><span className="h-px flex-1 bg-[#211D33]" /><span className="text-[10px] font-black uppercase tracking-wider">Chữ</span><span className="h-px flex-1 bg-[#211D33]" /></span>;
  const borderCls = style === "dashed" ? "border-dashed" : style === "dotted" ? "border-dotted" : style === "double" ? "border-double border-t-4" : "border-solid";
  return <span className={`block w-full border-t-2 border-[#211D33] ${borderCls}`} />;
}

function prefillStyleFor(row: BlockRow): StyleState {
  const c = row.config as Record<string, unknown>;
  const s = (v: unknown) => (typeof v === "string" ? v : "");
  const firstItem = Array.isArray(c.items) ? (c.items[0] as Record<string, unknown> | undefined) : undefined;
  const base = { ...EMPTY_STYLE };
  switch (row.type as BlockType) {
    case "link": return { ...base, thumbUrl: s(c.thumbnailUrl), color: s(c.color), badge: s(c.badge), icon: s(c.icon), effect: s(c.effect), anim: s(c.anim) === "none" ? "" : s(c.anim), utm: c.utm === true };
    case "card": return { ...base, cardImage: s(c.imageUrl), cardPrice: s(c.price) };
    case "map": return { ...base, mapsUrl: s(c.mapsUrl) };
    case "form": return { ...base, collectPhone: c.collectPhone === true, buttonText: s(c.buttonText) };
    case "tip": return { ...base, tipDesc: s(c.description) };
    case "countdown": return { ...base, note: s(c.note) };
    case "image": return { ...base, imgLink: s(c.url) };
    case "schedule": return { ...base, note: s(c.note) };
    case "testimonial": return { ...base, role: s(c.role) };
    case "price": return { ...base, priceDesc: s(firstItem?.desc) };
    case "divider": return { ...base, divStyle: s(c.style) };
    default: return base;
  }
}

// Prefill đúng field cho từng loại khi sửa block cũ (config mỗi loại đặt field khác nhau).
function prefillFor(row: BlockRow): { title: string; url: string; extra: string } {  const c = row.config as Record<string, unknown>;
  const s = (v: unknown) => (typeof v === "string" ? v : "");
  const firstItem = Array.isArray(c.items) ? (c.items[0] as Record<string, unknown> | undefined) : undefined;
  switch (row.type as BlockType) {
    case "card": return { title: s(c.title), url: s(c.url), extra: s(c.subtitle) };
    case "social": return { title: s(c.handle), url: s(c.url), extra: s(c.platform) };
    case "divider": return { title: s(c.label), url: "", extra: "" };
    case "text": return { title: s(c.content), url: "", extra: "" };
    case "map": return { title: s(c.address), url: "", extra: s(c.openHours) };
    case "embed": return { title: "", url: s(c.url), extra: s(c.provider) };
    case "form": return { title: s(c.title), url: "", extra: s(c.description) };
    case "tip": return { title: s(c.title), url: "", extra: "" };
    case "chat": return { title: s(c.label), url: s(c.url), extra: s(c.platform) };
    case "countdown": return { title: s(c.title), url: "", extra: toLocalInput(c.targetAt) };
    case "image": return { title: s(c.caption), url: s(c.imageUrl), extra: "" };
    case "faq": return { title: s(firstItem?.q), url: "", extra: s(firstItem?.a) };
    case "gallery": return { title: s(c.caption), url: Array.isArray(c.images) ? (c.images as string[]).join(", ") : "", extra: "" };
    case "video": return { title: s(c.title), url: s(c.videoUrl), extra: "" };
    case "audio": return { title: s(c.title), url: s(c.audioUrl), extra: "" };
    case "schedule": return { title: s(c.title), url: "", extra: s(c.days) };
    case "testimonial": return { title: s(c.quote), url: "", extra: s(c.author) };
    case "price": return { title: s(firstItem?.name), url: "", extra: s(firstItem?.price) };
    case "file": return { title: s(c.fileName), url: s(c.fileUrl), extra: s(c.fileSize) };
    default: return { title: s(c.title), url: s(c.url), extra: "" };
  }
}

export default function LinkManager({ initial, username }: { initial: BlockRow[]; username: string }) {
  const [items, setItems] = useState<BlockRow[]>(initial);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<BlockRow | null>(null);
  const [type, setType] = useState<BlockType>("link");
  const [title, setTitle] = useState(""); const [url, setUrl] = useState("");
  const [extra, setExtra] = useState("");
  const [style, setStyle] = useState<StyleState>(EMPTY_STYLE);
  const setS = (k: keyof StyleState, v: string | boolean) => setStyle((s) => ({ ...s, [k]: v }));
  const [startsAt, setStartsAt] = useState(""); const [endsAt, setEndsAt] = useState("");
  const [msg, setMsg] = useState("");

  // Kênh phát tín hiệu cho tab trang công khai: tạo 1 lần, đóng khi unmount.
  const bcRef = useRef<BroadcastChannel | null>(null);
  useEffect(() => {
    const bc = new BroadcastChannel("linkbio-blocks");
    bcRef.current = bc;
    return () => { bc.close(); bcRef.current = null; };
  }, []);
  // Chỉ phát khi API đã thành công (gọi sau await api, không gọi trong catch).
  const notifyBlocksChanged = () => { bcRef.current?.postMessage({ type: "blocks-changed", username }); };

  // Đổi loại: reset field kiểu của loại cũ (không để rò sang loại mới); bấm lại
  // đúng loại đang chọn thì giữ nguyên. Field chính (tiêu đề/URL/thêm) giữ lại.
  const pickType = (t: BlockType) => { if (t !== type) { setType(t); setStyle(EMPTY_STYLE); } };

  const api = async (path: string, method: string, body?: unknown) => {
    const r = await fetch(path, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error ?? "Lỗi");
    return d;
  };

  const openAdd = () => { setEditing(null); setType("link"); setTitle(""); setUrl(""); setExtra(""); setStyle(EMPTY_STYLE); setStartsAt(""); setEndsAt(""); setFormOpen(true); };
  const openEdit = (it: LinkItem) => {
    const row = items.find((i) => i.id === it.id)!;
    setEditing(row); setType(row.type as BlockType);
    const p = prefillFor(row);
    setTitle(p.title); setUrl(p.url); setExtra(p.extra);
    setStyle(prefillStyleFor(row));
    setStartsAt(""); setEndsAt(""); setFormOpen(true);
  };

  const buildConfig = (): Record<string, unknown> => {
    switch (type) {
      case "link": return { type, title, url,
        ...(style.thumbUrl ? { thumbnailUrl: style.thumbUrl } : {}),
        ...(style.utm ? { utm: true } : {}),
        ...(style.color ? { color: style.color } : {}),
        ...(style.badge ? { badge: style.badge } : {}),
        ...(style.icon ? { icon: style.icon } : {}),
        ...(style.effect ? { effect: style.effect } : {}),
        ...(style.anim && style.anim !== "none" ? { anim: style.anim } : {}) };
      case "card": return { type, title, url, subtitle: extra,
        ...(style.cardImage ? { imageUrl: style.cardImage } : {}),
        ...(style.cardPrice ? { price: style.cardPrice } : {}) };
      case "social": return { type, platform: extra || "instagram", handle: title, url };
      case "divider": return { type, label: title, ...(style.divStyle ? { style: style.divStyle } : {}) };
      case "text": return { type, content: title };
      case "map": return { type, address: title, openHours: extra, ...(style.mapsUrl ? { mapsUrl: style.mapsUrl } : {}) };
      case "embed": return { type, provider: extra || "youtube", url };
      case "form": return { type, title, description: extra,
        ...(style.collectPhone ? { collectPhone: true } : {}),
        ...(style.buttonText ? { buttonText: style.buttonText } : {}) };
      case "tip": return { type, title,
        ...(style.tipDesc ? { description: style.tipDesc } : {}) };
      case "chat": return { type, platform: extra || "zalo", label: title, url };
      case "countdown": return { type, title, targetAt: new Date(extra || Date.now() + 86400000).toISOString(), ...(style.note ? { note: style.note } : {}) };
      case "image": return { type, imageUrl: url, caption: title, ...(style.imgLink ? { url: style.imgLink } : {}) };
      case "faq": return { type, items: [{ q: title, a: extra }] };
      case "gallery": return { type, images: url.split(",").map((s) => s.trim()).filter(Boolean), caption: title };
      case "video": return { type, videoUrl: url, title };
      case "audio": return { type, audioUrl: url, title };
      case "schedule": return { type, title, days: extra, ...(style.note ? { note: style.note } : {}) };
      case "testimonial": return { type, quote: title, author: extra, ...(style.role ? { role: style.role } : {}) };
      case "price": return { type, items: [{ name: title, price: extra, ...(style.priceDesc ? { desc: style.priceDesc } : {}) }] };
      case "file": return { type, fileUrl: url, fileName: title, fileSize: extra };
      default: return { type, title, url };
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    // Schema bắt color là hex 6 ký tự — chặn sớm với thông báo rõ thay vì lỗi zod chung.
    if (type === "link" && style.color && !/^#[0-9a-fA-F]{6}$/.test(style.color)) { setMsg("Màu phải là mã hex 6 ký tự, vd #FF5FA2"); return; }
    try {
      const config = buildConfig();
      const payload = { type, config, startsAt: startsAt || null, endsAt: endsAt || null };
      if (editing) {
        const d = await api(`/api/blocks/${editing.id}`, "PATCH", payload);
        setItems((xs) => xs.map((x) => (x.id === editing.id ? { ...x, type, config, clicks: x.clicks } : x)));
        void d;
      } else {
        const d = await api("/api/blocks", "POST", payload);
        setItems((xs) => [...xs, { id: d.id, type, config, isVisible: true, isPinned: false, clicks: 0 }]);
      }
      notifyBlocksChanged();
      setFormOpen(false); setMsg("Đã lưu ✓"); setTimeout(() => setMsg(""), 2000);
    } catch (err) { setMsg(err instanceof Error ? err.message : "Lỗi khi lưu"); }
  };

  const toggle = async (id: string, v: boolean) => {
    setItems((xs) => xs.map((x) => (x.id === id ? { ...x, isVisible: v } : x))); // optimistic
    try { await api(`/api/blocks/${id}`, "PATCH", { isVisible: v }); notifyBlocksChanged(); } catch { setItems((xs) => xs.map((x) => (x.id === id ? { ...x, isVisible: !v } : x))); }
  };
  const remove = async (id: string) => {
    if (!confirm("Xóa block này?")) return;
    const prev = items;
    setItems((xs) => xs.filter((x) => x.id !== id));
    try { await api(`/api/blocks/${id}`, "DELETE"); notifyBlocksChanged(); } catch { setItems(prev); }
  };
  const reorder = async (ids: string[]) => {
    try { await api("/api/blocks/reorder", "POST", { ids }); notifyBlocksChanged(); } catch { /* giữ thứ tự local */ }
  };

  const listItems: LinkItem[] = items.map((b) => ({ id: b.id, type: b.type, title: titleOf(b), subtitle: subtitleOf(b), clicks: b.clicks, isVisible: b.isVisible, isPinned: b.isPinned }));
  const spec = FIELD_SPEC[type];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black"><span className="mm-hl mm-hl-yellow">Liên kết</span></h1>
          <p className="mt-1 text-sm font-semibold text-[#6E6A7A]">{siteHost()}/{username} — kéo thả để sắp xếp (mobile: nút ▲ ▼)</p>
        </div>
        <button onClick={openAdd} className="mm-btn mm-btn-pink px-5 py-3">+ Thêm liên kết</button>
      </div>
      {msg && <p className="text-sm font-bold text-[#2ED296]">{msg}</p>}
      <LinkList initial={listItems} onReorder={reorder} onToggle={toggle} onEdit={openEdit} onDelete={remove} />
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-3 sm:items-center sm:p-4" onClick={() => setFormOpen(false)}>
          <form onSubmit={save} onClick={(e) => e.stopPropagation()} className="mm-card link-modal-form relative max-h-[90vh] w-full max-w-6xl overflow-y-auto p-4 sm:p-5">
            <button type="button" onClick={() => setFormOpen(false)} aria-label="Đóng" className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#211D33] bg-white text-xl font-black leading-none shadow-[2px_2px_0_#211D33] transition hover:bg-[#FFE3EC]">×</button>
            <h2 className="pr-12 text-lg font-bold lg:text-base">{editing ? "Sửa block" : "Thêm block mới"}</h2>
            {/* 2 cột trên desktop (≥1024px): trái = danh sách loại block, phải = option
                của loại đang chọn. Mobile xếp dọc: loại ở trên, option ở dưới. */}
            <div className="mt-4 lg:grid lg:grid-cols-[2fr_3fr] lg:gap-6">
              <div className="space-y-3 lg:space-y-2.5">
              {/* Mô tả của loại đang chọn — một dòng duy nhất trên desktop (bỏ mô tả
                  dưới từng pill để danh sách gọn, đủ 20 loại trong khung modal). */}
              <p className="hidden text-xs font-semibold leading-snug text-[#6E6A7A] lg:block">
                <span aria-hidden>{TYPE_META[type].icon}</span> {TYPE_LABEL[type]} — {TYPE_META[type].desc}
              </p>
              {TYPE_GROUPS.map((g) => (
                <div key={g.title}>
                  <p className="text-xs font-black uppercase tracking-wider"><span className={`mm-hl ${g.hl}`}>{g.title}</span></p>
                  <div className="mt-2 space-y-2.5 lg:mt-1.5 lg:grid lg:grid-cols-2 lg:gap-1.5 lg:space-y-0">
                    {g.types.map((t) => {
                      const selected = type === t;
                      return (
                        <div key={t}>
                          <button type="button" aria-pressed={selected} onClick={() => pickType(t)}
                            className={`inline-flex max-w-full items-center gap-1.5 overflow-hidden whitespace-nowrap rounded-full border-2 border-[#211D33] px-2.5 py-1.5 text-xs font-black leading-none shadow-[3px_3px_0_#211D33] transition hover:-translate-y-0.5 lg:py-1 ${selected ? "bg-[#FF5FA2] text-white" : "bg-white"}`}>
                            {selected && <span aria-hidden className="shrink-0">✓</span>}
                            <span aria-hidden className="shrink-0">{TYPE_META[t].icon}</span>
                            <span className="min-w-0 truncate">{TYPE_LABEL[t]}</span>
                          </button>
                          <p className="mt-1 pl-1 text-xs font-semibold leading-snug text-[#6E6A7A] lg:hidden">{TYPE_META[t].desc}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
              </div>
              <div className="mt-6 space-y-3 lg:mt-0 lg:space-y-2">
              {/* Kiểu hiển thị riêng theo loại đang chọn — chỉ hiện control loại đó dùng. */}
              {["link", "card", "map", "form", "tip", "countdown", "image", "schedule", "testimonial", "price", "divider"].includes(type) && (
                <div className="space-y-2 border-t-2 border-dashed border-[#211D33]/20 pt-2">
                  <p className="text-xs font-black uppercase tracking-wider"><span className="mm-hl mm-hl-pink">Kiểu hiển thị</span></p>
                  <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-x-4 lg:gap-y-1.5">
                  {type === "link" && (<>
                    <div className="lg:col-span-2">
                    <label className="block text-sm font-semibold">Ảnh thumbnail (không bắt buộc)
                      <input type="url" value={style.thumbUrl} onChange={(e) => setS("thumbUrl", e.target.value)} placeholder="https://…/thumb.jpg" className="mm-input mt-1" />
                    </label>
                    {style.thumbUrl.startsWith("http") && <img src={style.thumbUrl} alt="Xem trước thumbnail" className="mt-2 h-14 w-14 rounded-xl border-2 border-[#211D33] object-cover" onError={(e) => { e.currentTarget.style.display = "none"; }} />}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Màu riêng của nút</p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 lg:flex-nowrap lg:gap-1">
                        {COLOR_SWATCHES.map((hex) => {
                          const sel = style.color.toUpperCase() === hex;
                          return (
                            <button key={hex} type="button" aria-label={`Màu ${hex}`} aria-pressed={sel} onClick={() => setS("color", sel ? "" : hex)}
                              className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#211D33] lg:h-6 lg:w-6 ${sel ? "shadow-[2px_2px_0_#211D33]" : ""}`} style={{ background: hex }}>
                              {sel && <span className="text-xs font-black" style={{ color: ["#FFFFFF", "#FFD53D", "#D8CFFF", "#2ED296"].includes(hex) ? "#211D33" : "#fff" }}>✓</span>}
                            </button>
                          );
                        })}
                        <input value={style.color} onChange={(e) => setS("color", e.target.value)} placeholder="#FF5FA2" maxLength={7} className="mm-input w-20" aria-label="Mã màu hex" />
                        {style.color && <button type="button" onClick={() => setS("color", "")} className="text-xs font-bold underline">Không màu</button>}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Nhãn (badge)</p>
                      <div className="mt-1 flex flex-wrap gap-2">
                        {BADGE_OPTIONS.map((b) => (
                          <button key={b || "none"} type="button" aria-pressed={style.badge === b} onClick={() => setS("badge", b)}
                            className={`rounded-full border-2 border-[#211D33] px-3 py-1.5 text-xs font-black shadow-[2px_2px_0_#211D33] lg:px-2.5 lg:py-1 ${style.badge === b ? "bg-[#FF5FA2]" : "bg-white"}`}>{b || "Không có"}</button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Icon trước tiêu đề</p>
                      <div className="mt-1 flex flex-wrap gap-1.5 lg:gap-1">
                        {ICON_SUGGESTIONS.map((ic) => (
                          <button key={ic} type="button" aria-pressed={style.icon === ic} onClick={() => setS("icon", style.icon === ic ? "" : ic)}
                            className={`flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#211D33] text-base lg:h-5 lg:w-5 lg:text-sm ${style.icon === ic ? "bg-[#FFD53D]" : "bg-white"}`}>{ic}</button>
                        ))}
                      </div>
                      <input value={style.icon} onChange={(e) => setS("icon", e.target.value)} placeholder="vd: 🔗 (tối đa 8 ký tự)" maxLength={8} className="mm-input mt-2" aria-label="Icon tùy chọn" />
                    </div>
                    <label className="block text-sm font-semibold">Hiệu ứng khi bấm
                      <select value={style.effect} onChange={(e) => setS("effect", e.target.value)} className="mm-input mt-1">
                        <option value="">Theo theme của trang</option>
                        {CLICK_EFFECTS.map((fx) => <option key={fx} value={fx}>{CLICK_EFFECT_LABELS[fx]}</option>)}
                      </select>
                    </label>
                    <label className="block text-sm font-semibold">Hiệu ứng động (lặp khi chờ)
                      <select value={style.anim} onChange={(e) => setS("anim", e.target.value)} className="mm-input mt-1" aria-label="Hiệu ứng động lặp khi chờ">
                        <option value="">Tắt</option>
                        {LINK_ANIMS.filter((a) => a !== "none").map((a) => <option key={a} value={a}>{LINK_ANIM_LABELS[a]}</option>)}
                      </select>
                    </label>
                    {style.anim && (
                      <div className={`lb-link lb-anim-${style.anim} relative pointer-events-none lg:col-span-2`} style={{ background: "#FF5FA2", color: "#fff", "--lb-accent": "#FF5FA2" } as React.CSSProperties}>
                        <span>Xem trước: nút sẽ chuyển động như thế này</span>
                      </div>
                    )}
                    <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold lg:self-center">
                      <input type="checkbox" checked={style.utm} onChange={(e) => setS("utm", e.target.checked)} className="h-5 w-5 accent-[#FF5FA2]" />
                      Thêm UTM tự động (utm_source=gumballzbio)
                    </label>
                  </>)}
                  {type === "card" && (<>
                    <div className="lg:col-span-2">
                    <label className="block text-sm font-semibold">Ảnh bìa (không bắt buộc)
                      <input type="url" value={style.cardImage} onChange={(e) => setS("cardImage", e.target.value)} placeholder="https://…/anh-bia.jpg" className="mm-input mt-1" />
                    </label>
                    {style.cardImage.startsWith("http") && <img src={style.cardImage} alt="Xem trước ảnh bìa" className="mt-2 h-20 w-full rounded-xl border-2 border-[#211D33] object-cover" onError={(e) => { e.currentTarget.style.display = "none"; }} />}
                    </div>
                    <label className="block text-sm font-semibold">Giá (không bắt buộc)
                      <input value={style.cardPrice} onChange={(e) => setS("cardPrice", e.target.value)} placeholder="vd: 99.000đ" maxLength={30} className="mm-input mt-1" />
                    </label>
                  </>)}
                  {type === "map" && (
                    <label className="block text-sm font-semibold lg:col-span-2">Link Google Maps (không bắt buộc)
                      <input type="url" value={style.mapsUrl} onChange={(e) => setS("mapsUrl", e.target.value)} placeholder="https://maps.google.com/…" className="mm-input mt-1" />
                      <span className="mt-1 block text-xs font-medium text-[#6E6A7A]">Để trống thì bấm vào địa chỉ sẽ mở Google Maps tìm theo tên.</span>
                    </label>
                  )}
                  {type === "form" && (<>
                    <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold lg:self-center">
                      <input type="checkbox" checked={style.collectPhone} onChange={(e) => setS("collectPhone", e.target.checked)} className="h-5 w-5 accent-[#FF5FA2]" />
                      Thu cả số điện thoại
                    </label>
                    <label className="block text-sm font-semibold">Chữ trên nút (không bắt buộc)
                      <input value={style.buttonText} onChange={(e) => setS("buttonText", e.target.value)} placeholder="Mặc định: Đăng ký" maxLength={30} className="mm-input mt-1" />
                    </label>
                  </>)}
                  {type === "tip" && (
                    <label className="block text-sm font-semibold lg:col-span-2">Mô tả (không bắt buộc)
                      <input value={style.tipDesc} onChange={(e) => setS("tipDesc", e.target.value)} placeholder="vd: Ủng hộ để mình ra video mới" maxLength={200} className="mm-input mt-1" />
                    </label>
                  )}
                  {type === "countdown" && (
                    <label className="block text-sm font-semibold lg:col-span-2">Ghi chú dưới đồng hồ (không bắt buộc)
                      <input value={style.note} onChange={(e) => setS("note", e.target.value)} placeholder="vd: Giảm giá 20% ngày đầu" maxLength={120} className="mm-input mt-1" />
                    </label>
                  )}
                  {type === "image" && (<>
                    <div className="lg:col-span-2">
                    <label className="block text-sm font-semibold">Link khi bấm vào ảnh (không bắt buộc)
                      <input type="url" value={style.imgLink} onChange={(e) => setS("imgLink", e.target.value)} placeholder="https://…" className="mm-input mt-1" />
                    </label>
                    {url.startsWith("http") && <img src={url} alt="Xem trước ảnh" className="mt-2 h-20 w-full rounded-xl border-2 border-[#211D33] object-cover" onError={(e) => { e.currentTarget.style.display = "none"; }} />}
                    </div>
                  </>)}
                  {type === "schedule" && (
                    <label className="block text-sm font-semibold lg:col-span-2">Ghi chú thêm (không bắt buộc)
                      <input value={style.note} onChange={(e) => setS("note", e.target.value)} placeholder="vd: Nghỉ lễ 30/4 – 1/5" maxLength={200} className="mm-input mt-1" />
                    </label>
                  )}
                  {type === "testimonial" && (
                    <label className="block text-sm font-semibold lg:col-span-2">Chức vụ / vai trò (không bắt buộc)
                      <input value={style.role} onChange={(e) => setS("role", e.target.value)} placeholder="vd: Khách quen" maxLength={80} className="mm-input mt-1" />
                    </label>
                  )}
                  {type === "price" && (
                    <label className="block text-sm font-semibold lg:col-span-2">Mô tả món (không bắt buộc)
                      <input value={style.priceDesc} onChange={(e) => setS("priceDesc", e.target.value)} placeholder="vd: Ngọt nhẹ, ít đá" maxLength={120} className="mm-input mt-1" />
                    </label>
                  )}
                  {type === "divider" && (<>
                    <div className="lg:col-span-2">
                      <p className="text-sm font-semibold">Kiểu vạch</p>
                      <div className="mt-2 grid grid-cols-4 gap-2">
                        {DIVIDER_STYLE_OPTIONS.map((o) => {
                          const selected = style.divStyle === o.id;
                          return (
                            <button key={o.id} type="button" aria-pressed={selected} onClick={() => setS("divStyle", o.id)}
                              className={`mm-card mm-card-sm relative flex h-14 flex-col items-center justify-center gap-1 p-2 ${selected ? "mm-card-pink" : ""}`}>
                              {selected && <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#211D33] bg-[#FFD53D] text-[10px] font-black shadow-[2px_2px_0_#211D33]" aria-hidden>✓</span>}
                              <span className="flex w-full items-center px-1"><DividerPreview style={o.id} /></span>
                              <span className="text-[10px] font-black leading-none">{o.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    {style.divStyle === "label" && (
                      <label className="block text-sm font-semibold lg:col-span-2">Chữ ở giữa (không bắt buộc)
                        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="vd: Theo dõi mình tại..." maxLength={60} className="mm-input mt-1" />
                      </label>
                    )}
                  </>)}
                  </div>
                </div>
              )}
              <div className="space-y-2 border-t-2 border-dashed border-[#211D33]/20 pt-2">
                {spec.showTitle && (
                  <label className="block text-sm font-semibold">{spec.titleLabel}
                    {spec.titleTextarea ? (
                      <textarea required={spec.titleRequired} rows={3} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={spec.titlePlaceholder} className="mm-input mt-1" />
                    ) : (
                      <input required={spec.titleRequired} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={spec.titlePlaceholder} className="mm-input mt-1" />
                    )}
                  </label>
                )}
                {spec.showUrl && (
                  <label className="block text-sm font-semibold">{spec.urlLabel}
                    <input required type={spec.urlType ?? "url"} value={url} onChange={(e) => setUrl(e.target.value)} placeholder={spec.urlPlaceholder} className="mm-input mt-1" />
                  </label>
                )}
                {spec.showExtra && (
                  <label className="block text-sm font-semibold">{spec.extraLabel}
                    {spec.extraDatetime ? (
                      <input type="datetime-local" value={extra} onChange={(e) => setExtra(e.target.value)} className="mm-input mt-1" />
                    ) : spec.extraTextarea ? (
                      <textarea required={spec.extraRequired} rows={3} value={extra} onChange={(e) => setExtra(e.target.value)} placeholder={spec.extraPlaceholder} className="mm-input mt-1" />
                    ) : (
                      <input required={spec.extraRequired} value={extra} onChange={(e) => setExtra(e.target.value)} placeholder={spec.extraPlaceholder} className="mm-input mt-1" />
                    )}
                    {spec.extraHint && <span className="mt-1 block text-xs font-medium text-[#6E6A7A]">{spec.extraHint}</span>}
                  </label>
                )}
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <label className="block text-sm font-semibold">Hiện từ<input type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} className="mm-input mt-1" /></label>
                  <label className="block text-sm font-semibold">Ẩn sau<input type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} className="mm-input mt-1" /></label>
                </div>
              </div>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <button type="submit" className="mm-btn mm-btn-pink flex-1 py-2.5">Lưu</button>
              <button type="button" onClick={() => setFormOpen(false)} className="mm-btn mm-btn-white px-6 py-2.5">Hủy</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
