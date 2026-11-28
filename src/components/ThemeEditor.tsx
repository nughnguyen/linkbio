// Trình chỉnh giao diện — làm lại cho dễ dùng:
// Bước 1 chọn phong cách (thẻ xem trước thu nhỏ thật + tìm kiếm + lọc theo cảm giác),
// Bước 2 tinh chỉnh theo tab (Màu, Chữ & nút, Nền & ảnh, Hiệu ứng, Âm thanh, Bố cục,
// Theme của tôi), xem trước live trong khung điện thoại/máy tính ở cột phải (sticky),
// thanh thao tác (Lưu / Đặt lại / báo chưa lưu) dính trên cùng.
// Xem trước đổi ngay, chỉ lưu khi bấm Lưu (PATCH /api/profiles qua onSave).
// Style: Meme Me — giấy kem, viền tối 2px + hard shadow, accent hồng #FF5FA2.
"use client";
import { useEffect, useState } from "react";
import {
  PRESETS, FONT_FAMILIES, LINK_STYLES, PATTERNS, AVATAR_SHAPES, DIVIDER_STYLES, SPACINGS,
  ANIMATIONS, ANIMATION_LABELS, CLICK_EFFECTS, CLICK_EFFECT_LABELS, TOUCH_EFFECTS, TOUCH_EFFECT_LABELS,
  HOVER_EFFECTS, HOVER_EFFECT_LABELS, BG_ANIMATIONS, BG_ANIMATION_LABELS, SPEEDS, CLICK_SOUNDS,
  ACCENT_SUGGESTIONS, randomTheme, coverCss, normalizeTouchEffect,
  type ThemeToken, type LinkStyle,
} from "@/lib/theme";
import { playClickSound } from "@/lib/sound";
import { publicUrl } from "@/lib/utils";
import type { BankConfig } from "@/lib/donation";
import PublicProfile, { type PublicProfileData } from "./PublicProfile";
import type { BlockDTO } from "./BlockRenderer";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block text-sm"><span className="mb-1 block font-semibold text-[#6E6A7A]">{label}</span>{children}</label>;
}
const inputCls = "mm-input";
const checkCls = "h-5 w-5 accent-[#FF5FA2]";
const btnPink = "mm-btn mm-btn-pink px-4 py-2.5 text-sm";
const btnWhite = "mm-btn mm-btn-white px-4 py-2.5 text-sm";

/** So sánh sâu 2 JSON (không phụ thuộc thứ tự key) — dùng để báo "Chưa lưu". */
function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a as object), kb = Object.keys(b as object);
  if (ka.length !== kb.length) return false;
  return ka.every((k) => deepEqual((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]));
}

/** Bỏ dấu tiếng Việt để tìm kiếm theo tên preset không cần gõ dấu. */
const norm = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

function hexLum(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  if (Number.isNaN(n)) return 1;
  return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
}

type Vibe = "all" | "light" | "dark" | "playful" | "minimal";
/** Phân nhóm cảm giác suy ra từ dữ liệu token — không hard-code tên preset. */
function vibesOf(t: ThemeToken): Exclude<Vibe, "all">[] {
  const v: Exclude<Vibe, "all">[] = [];
  const lum = hexLum(t.colors.background);
  if (lum < 0.35) v.push("dark");
  else if (lum > 0.78) v.push("light");
  if (t.font.uppercase || t.font.headingWeight >= 800 || ["brutalist", "neon"].includes(t.link.style) || ["bounce", "pop"].includes(t.effects.animation)) v.push("playful");
  if (["minimal", "outline", "fill"].includes(t.link.style) && ["none", "fade"].includes(t.effects.animation) && t.background.animation === "none") v.push("minimal");
  return v;
}
const VIBE_CHIPS: { id: Vibe; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "light", label: "☀️ Sáng" },
  { id: "dark", label: "🌙 Tối" },
  { id: "playful", label: "🎉 Vui nhộn" },
  { id: "minimal", label: "🤍 Tối giản" },
];

/** Ô chọn màu: swatch bấm được + ô gõ mã hex (chỉ nhận khi đủ 6 ký tự hex). */
function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [text, setText] = useState(value);
  // setTimeout để qua lint rule set-state-in-effect (như SettingsForm/ModalPortal).
  useEffect(() => { const t = setTimeout(() => setText(value), 0); return () => clearTimeout(t); }, [value]);
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-semibold text-[#6E6A7A]">{label}</span>
      <span className="flex items-center gap-2">
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} aria-label={label}
          className="h-11 w-11 shrink-0 cursor-pointer rounded-xl border-2 border-[#211D33] bg-white p-1" />
        <input value={text} spellCheck={false}
          onChange={(e) => { const v = e.target.value; setText(v); if (/^#[0-9a-fA-F]{6}$/.test(v)) onChange(v); }}
          onBlur={() => setText(value)}
          className="mm-input font-mono uppercase" />
      </span>
    </label>
  );
}

/** Thẻ preset xem trước thu nhỏ THẬT: cover + avatar + tên + 3 thanh link đúng màu/font/bo góc của preset. */
function PresetMini({ p, selected, onSelect }: { p: ThemeToken; selected: boolean; onSelect: () => void }) {
  const font = FONT_FAMILIES[p.font.family];
  const linkBg = p.link.background ?? p.colors.accent;
  const radius = p.link.radius >= 999 ? 999 : p.link.radius;
  return (
    <button type="button" onClick={onSelect} aria-pressed={selected}
      className={`overflow-hidden rounded-[20px] border-2 border-[#211D33] bg-white text-left shadow-[4px_4px_0_#211D33] transition hover:-translate-y-0.5 ${selected ? "shadow-[0_0_0_3px_#FF5FA2,6px_6px_0_#211D33]" : ""}`}>
      <span className="relative block px-2 pb-2" style={{ background: p.colors.background }}>
        <span className="mx-[-8px] block h-8" style={{ background: coverCss(p) }} />
        <span className="-mt-4 flex flex-col items-center">
          <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 text-[11px] font-black"
            style={{ background: p.colors.accent, color: p.colors.accentText, borderColor: p.avatar.ringColor ?? "#FFFFFF" }}>Aa</span>
          <span className="mt-1 text-[11px] font-bold leading-tight" style={{ color: p.colors.text, fontFamily: font.stack, fontWeight: p.font.headingWeight }}>Tên bạn</span>
          <span className="mt-0.5 text-[9px] font-medium leading-tight" style={{ color: p.colors.muted }}>Bio của bạn</span>
          {[0, 1, 2].map((i) => (
            <span key={i} className="mt-1 block h-2.5 w-full"
              style={{
                background: linkBg, borderRadius: radius,
                border: p.link.borderColor ? `1.5px solid ${p.link.borderColor}` : undefined,
                boxShadow: p.link.shadow ? "2px 2px 0 rgba(0,0,0,.35)" : undefined,
              }} />
          ))}
        </span>
        {selected && <span className="absolute right-1.5 top-1.5 whitespace-nowrap rounded-full border-2 border-[#211D33] bg-[#FF5FA2] px-2 py-0.5 text-[10px] font-black text-[#211D33] shadow-[2px_2px_0_#211D33]">✓ Đang dùng</span>}
      </span>
      <span className="flex min-h-[2.25rem] items-center justify-center px-2 py-1 text-center text-xs font-bold leading-snug text-[#211D33]">{p.name}</span>
    </button>
  );
}

/** Thanh nút mẫu cho từng kiểu nút — xem trước trực quan thay vì đọc tên kiểu. */
function styleBarStyle(s: LinkStyle, t: ThemeToken): React.CSSProperties {
  const accent = t.colors.accent, accent2 = t.colors.accent2 ?? accent;
  const bg = t.link.background ?? accent;
  const txt = t.link.textColor ?? t.colors.accentText;
  const border = t.link.borderColor ?? accent;
  const radius = t.link.radius >= 999 ? 999 : t.link.radius;
  switch (s) {
    case "outline": return { background: "transparent", color: border, border: `2px solid ${border}`, borderRadius: radius };
    case "softShadow": return { background: "#FFFFFF", color: t.colors.text, borderRadius: radius, boxShadow: "0 4px 12px rgba(0,0,0,.18)" };
    case "brutalist": return { background: "#FFFFFF", color: "#000000", border: "2px solid #000000", borderRadius: 0, boxShadow: "3px 3px 0 #000000" };
    case "glass": return { background: "rgba(0,0,0,.08)", color: t.colors.text, border: "1px solid rgba(0,0,0,.25)", borderRadius: radius };
    case "gradient": return { background: `linear-gradient(135deg, ${accent}, ${accent2})`, color: "#FFFFFF", borderRadius: radius };
    case "neon": return { background: "#111111", color: accent, border: `1.5px solid ${accent}`, borderRadius: radius, boxShadow: `0 0 10px ${accent}` };
    case "pill": return { background: bg, color: txt, borderRadius: 999 };
    case "square": return { background: bg, color: txt, borderRadius: 6 };
    case "minimal": return { background: "transparent", color: t.colors.text, borderBottom: `2px solid ${border}`, borderRadius: 0 };
    case "dashed": return { background: "transparent", color: t.colors.text, border: `2px dashed ${border}`, borderRadius: radius };
    case "double": return { background: "transparent", color: t.colors.text, border: `4px double ${border}`, borderRadius: radius };
    default: return { background: bg, color: txt, borderRadius: radius };
  }
}

const TABS = [
  { id: "color", label: "🎨 Màu sắc" },
  { id: "font", label: "🔤 Chữ & nút" },
  { id: "cover", label: "🖼️ Nền & ảnh" },
  { id: "fx", label: "✨ Hiệu ứng" },
  { id: "sound", label: "🔊 Âm thanh" },
  { id: "layout", label: "🧱 Bố cục" },
  { id: "mine", label: "💾 Theme của tôi" },
] as const;
type TabId = (typeof TABS)[number]["id"];

type SavedTheme = { id: string; name: string; theme: ThemeToken };

export default function ThemeEditor({ initial, profile, blocks, onSave }: {
  initial: ThemeToken; profile: PublicProfileData; blocks: BlockDTO[]; onSave: (t: ThemeToken) => Promise<void>;
}) {
  // Trang Giao diện gộp preset + customTheme bằng spread nông nên theme cũ có thể còn
  // touchEffect dạng boolean — chuẩn hóa 1 lần khi mở editor (true → "ripple", false → "none").
  const [theme, setTheme] = useState<ThemeToken>(() => ({
    ...initial,
    effects: { ...initial.effects, touchEffect: normalizeTouchEffect((initial.effects as { touchEffect?: unknown } | undefined)?.touchEffect) },
  }));
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [saved, setSaved] = useState<SavedTheme[]>([]);
  const [saveName, setSaveName] = useState("");
  const [search, setSearch] = useState("");
  const [vibe, setVibe] = useState<Vibe>("all");
  const [tab, setTab] = useState<TabId>("color");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState<"phone" | "desktop">("phone");
  // Bản đã lưu trên server (ban đầu = initial, cập nhật mỗi lần Lưu thành công).
  const [savedTheme, setSavedTheme] = useState<ThemeToken>(initial);
  const dirty = !deepEqual(theme, savedTheme);

  const patch = (p: Partial<ThemeToken>) => setTheme((t) => ({ ...t, ...p }));
  const patchNested = <K extends "colors" | "font" | "cover" | "avatar" | "link" | "divider" | "effects" | "background" | "music" | "sound" | "layout" | "social">(k: K, v: Partial<ThemeToken[K]>) =>
    setTheme((t) => ({ ...t, [k]: { ...t[k], ...v } }));

  useEffect(() => {
    fetch("/api/themes").then((r) => r.json()).then((d) => setSaved(d.themes ?? [])).catch(() => {});
  }, []);

  // Ngân hàng ADMIN (env BANK_*) cho nút Ủng hộ trong khung xem trước — mọi nút
  // ủng hộ đều về nhà phát triển, không dùng cấu hình của chủ trang nữa.
  const [authorBank, setAuthorBank] = useState<BankConfig | null>(null);
  useEffect(() => {
    fetch("/api/author-support").then((r) => r.json()).then((d) => {
      if (d.enabled) setAuthorBank({ bankId: d.bank, accountNo: d.accountNumber, accountName: d.accountName });
    }).catch(() => {});
  }, []);

  const save = async () => { setSaving(true); await onSave(theme); setSavedTheme(theme); setSaving(false); setMsg("Đã lưu giao diện ✓"); setTimeout(() => setMsg(""), 2500); };
  const reset = () => { setTheme(savedTheme); setMsg("Đã đặt lại về bản đã lưu."); setTimeout(() => setMsg(""), 2500); };
  const saveCurrent = async () => {
    if (!saveName.trim()) { setMsg("Nhập tên theme trước khi lưu."); return; }
    const r = await fetch("/api/themes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: saveName.trim(), theme }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { setMsg(d.error ?? "Lưu thất bại."); return; }
    setSaved((s) => [d as SavedTheme, ...s]); setSaveName(""); setMsg("Đã lưu theme riêng ✓");
  };
  const deleteSaved = async (id: string) => {
    await fetch(`/api/themes?id=${id}`, { method: "DELETE" });
    setSaved((s) => s.filter((t) => t.id !== id));
  };

  const filtered = PRESETS.filter((p) => {
    if (vibe !== "all" && !vibesOf(p).includes(vibe)) return false;
    const q = search.trim();
    if (q && !norm(p.name).includes(norm(q))) return false;
    return true;
  });
  const vibeCount = (v: Vibe) => (v === "all" ? PRESETS.length : PRESETS.filter((p) => vibesOf(p).includes(v)).length);

  return (
    <div className="space-y-4">
      {/* Thanh thao tác — dính trên cùng, luôn thấy nút Lưu */}
      <div className="mm-card mm-card-sm sticky top-3 z-20 flex flex-wrap items-center gap-3 p-3">
        <div className="w-full min-w-0 sm:w-auto sm:flex-1">
          <p className="truncate font-black">Đang chỉnh: {theme.name}</p>
          <p className={`text-sm font-semibold ${dirty ? "text-[#D6336C]" : "text-[#2ED296]"}`}>
            {dirty ? "● Chưa lưu — bấm Lưu giao diện để ghi lại." : "✓ Đã lưu — giống hệt bản trên server."}
          </p>
        </div>
        <div className="flex w-full gap-2 sm:w-auto">
          <button onClick={reset} disabled={!dirty} className={btnWhite}>Đặt lại</button>
          <button onClick={save} disabled={saving} className="mm-btn mm-btn-pink flex-1 px-6 py-3 sm:flex-none">{saving ? "Đang lưu..." : "💾 Lưu giao diện"}</button>
        </div>
      </div>
      {msg && <p className="text-center text-sm font-bold text-green-600">{msg}</p>}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_400px]">
        {/* Xem trước — mobile: lên đầu, thu gọn mặc định; desktop: cột phải, dính theo cuộn */}
        <div className="order-1 h-fit xl:order-2 xl:sticky xl:top-6">
          <button type="button" onClick={() => setPreviewOpen((v) => !v)} aria-expanded={previewOpen}
            className="mm-card mm-card-sm flex w-full items-center justify-between gap-2 p-4 text-left xl:hidden">
            <span className="font-bold">👀 Xem trước: {theme.name}</span>
            <span className="shrink-0 text-sm font-black">{previewOpen ? "▲ Ẩn" : "▼ Mở"}</span>
          </button>
          <div className={previewOpen ? "mt-3 xl:mt-0" : "hidden xl:block"}>
            {/* Tiêu đề + nút chuyển cỡ xem trước cùng 1 hàng; gợi ý xuống dòng
                riêng để không bị bóp thành 3 dòng trong cột 400px như trước. */}
            <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-black">👀 Xem trước trực tiếp</p>
              <div className="flex shrink-0 gap-1 rounded-full border-2 border-[#211D33] bg-white p-1 shadow-[2px_2px_0_#211D33]" role="group" aria-label="Cỡ xem trước">
                <button type="button" onClick={() => setPreviewMode("phone")} aria-pressed={previewMode === "phone"}
                  className={`min-h-9 rounded-full px-3 text-xs font-black ${previewMode === "phone" ? "bg-[#FF5FA2]" : "bg-transparent"}`}>📱 Điện thoại</button>
                <button type="button" onClick={() => setPreviewMode("desktop")} aria-pressed={previewMode === "desktop"}
                  className={`min-h-9 rounded-full px-3 text-xs font-black ${previewMode === "desktop" ? "bg-[#FF5FA2]" : "bg-transparent"}`}>💻 Máy tính</button>
              </div>
            </div>
            <p className="mb-2 text-xs font-medium text-[#6E6A7A]">Thử bấm nút nhạc, mở QR để xem ngay — các link trong khung chỉ để xem thử, không nhảy trang.</p>
            <div className={`overflow-hidden rounded-[28px] border-2 border-[#211D33] shadow-[6px_6px_0_#211D33] ${previewMode === "phone" ? "mx-auto w-[380px] max-w-full" : "w-full"}`}>
              {previewMode === "phone" ? (
                <div className="flex items-center justify-center bg-[#211D33] py-2"><span className="h-2 w-16 rounded-full bg-white/60" /></div>
              ) : (
                <div className="flex items-center gap-2 border-b-2 border-[#211D33] bg-[#FFF8E6] px-3 py-2">
                  <span className="h-3 w-3 rounded-full bg-[#FF5FA2]" /><span className="h-3 w-3 rounded-full bg-[#FFD53D]" /><span className="h-3 w-3 rounded-full bg-[#2ED296]" />
                  <span className="ml-1 min-w-0 flex-1 truncate rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#6E6A7A]">{publicUrl(`/${profile.username}`)}</span>
                </div>
              )}
              {/* Khung xem trước CHỈ để test giao diện: chặn mọi điều hướng khi bấm
                  link/block/nút CTA bên trong — capture-phase, preventDefault +
                  stopPropagation nên cả <a> thường lẫn Next Link đều không nhảy
                  khỏi dashboard. Hiệu ứng hover, nút nhạc, mở QR vẫn xem thử được. */}
              <div onClickCapture={(e) => {
                const t = e.target as HTMLElement | null;
                if (t && typeof t.closest === "function" && t.closest("a")) { e.preventDefault(); e.stopPropagation(); }
              }}>
                <PublicProfile compact profile={profile} authorBank={authorBank} blocks={blocks.map((b) => ({ ...b, isVisible: true, startsAt: null, endsAt: null, isPinned: false }))} theme={theme} url={publicUrl(`/${profile.username}`)} />
              </div>
            </div>
            <a href={publicUrl(`/${profile.username}`)} target="_blank" rel="noreferrer"
              className="mt-3 block text-center text-sm font-bold text-[#D6336C] hover:underline">Mở trang thật ↗</a>
          </div>
        </div>

        {/* Điều khiển */}
        <div className="order-2 min-w-0 space-y-4 xl:order-1">
          {/* Bước 1 — Chọn phong cách */}
          <section className="mm-card mm-card-sm p-4">
            <div className="mb-1 flex flex-wrap items-baseline gap-2">
              <h3 className="text-base font-black">Bước 1 · Chọn phong cách</h3>
              <span className="mm-hl mm-hl-pink text-xs">22 mẫu miễn phí</span>
            </div>
            <p className="mb-3 text-sm font-medium text-[#6E6A7A]">Bấm 1 mẫu để áp ngay — xem trước đổi liền, chưa lưu đâu, cứ thử thoải mái.</p>
            {/* Ô tìm kiếm chiếm trọn 1 hàng (trước đây chung hàng với nút Ngẫu nhiên
                nên placeholder bị cắt còn "Tìm thec"); chip lọc + Ngẫu nhiên gom
                chung 1 hàng bên dưới, cỡ nhỏ để không tốn 3 hàng dọc. */}
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="🔍 Tìm theo tên, VD: biển, neon..."
              aria-label="Tìm phong cách" className="mm-input mm-input-pill mb-2 w-full" />
            <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Lọc theo cảm giác">
              {VIBE_CHIPS.map((c) => (
                <button key={c.id} type="button" onClick={() => setVibe(c.id)} aria-pressed={vibe === c.id}
                  className={`min-h-9 rounded-full border-2 border-[#211D33] px-3 text-xs font-bold shadow-[2px_2px_0_#211D33] transition ${vibe === c.id ? "bg-[#FFD53D]" : "bg-white hover:bg-[#FFF8E6]"}`}>
                  {c.label} ({vibeCount(c.id)})
                </button>
              ))}
              <button type="button" onClick={() => setTheme(randomTheme())}
                className="min-h-9 rounded-full border-2 border-[#211D33] bg-[#FF5FA2] px-3 text-xs font-bold shadow-[2px_2px_0_#211D33] transition hover:bg-[#FF7AB3]">🎲 Ngẫu nhiên</button>
            </div>
            {filtered.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-[#211D33]/40 p-6 text-center">
                <p className="font-bold">Không tìm thấy phong cách nào 😕</p>
                <p className="mt-1 text-sm text-[#6E6A7A]">Thử từ khóa khác hoặc bỏ bộ lọc nhé.</p>
                <button type="button" onClick={() => { setSearch(""); setVibe("all"); }} className="mm-btn mm-btn-white mt-3 px-4 py-2.5 text-sm">Xóa tìm kiếm & lọc</button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {filtered.map((p) => (
                  <PresetMini key={p.id} p={p} selected={theme.id === p.id} onSelect={() => setTheme(p)} />
                ))}
              </div>
            )}
          </section>

          {/* Bước 2 — Tinh chỉnh theo tab */}
          <section className="mm-card mm-card-sm p-4">
            <h3 className="text-base font-black">Bước 2 · Tinh chỉnh <span className="mm-hl mm-hl-mint text-xs">theo ý bạn</span></h3>
            <p className="mb-3 mt-1 text-sm font-medium text-[#6E6A7A]">Đổi chỗ nào, xem trước đổi chỗ đó ngay. Nhóm hay dùng nhất ở đầu, nhóm nâng cao ở cuối.</p>
            {/* Tab xếp gói 2 hàng thay vì cuộn ngang — trước đây tab cuối bị cắt khuất ở mép phải. */}
            <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Nhóm tinh chỉnh">
              {TABS.map((t) => (
                <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
                  className={`min-h-11 shrink-0 rounded-full border-2 border-[#211D33] px-3 text-[13px] font-bold shadow-[2px_2px_0_#211D33] transition ${tab === t.id ? "bg-[#FF5FA2]" : "bg-white hover:bg-[#FFF8E6]"}`}>
                  {t.label}
                </button>
              ))}
            </div>

            {tab === "color" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <ColorField label="Màu nền" value={theme.colors.background} onChange={(v) => patchNested("colors", { background: v })} />
                <ColorField label="Màu mặt thẻ" value={theme.colors.surface} onChange={(v) => patchNested("colors", { surface: v })} />
                <ColorField label="Màu chữ" value={theme.colors.text} onChange={(v) => patchNested("colors", { text: v })} />
                <ColorField label="Màu chữ mờ" value={theme.colors.muted} onChange={(v) => patchNested("colors", { muted: v })} />
                <ColorField label="Màu nhấn" value={theme.colors.accent} onChange={(v) => patchNested("colors", { accent: v })} />
                <ColorField label="Màu nhấn 2" value={theme.colors.accent2 ?? theme.colors.accent} onChange={(v) => patchNested("colors", { accent2: v })} />
                <div className="sm:col-span-2">
                  <span className="mb-1 block text-sm font-semibold text-[#6E6A7A]">Bảng màu gợi ý — bấm để đổi màu nhấn</span>
                  <div className="flex flex-wrap gap-2">
                    {ACCENT_SUGGESTIONS.map((c) => (
                      <button key={c} type="button" onClick={() => patchNested("colors", { accent: c })} aria-label={`Accent ${c}`} className="h-11 w-11 rounded-full border-2 border-[#211D33]" style={{ background: c }} />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === "font" && (
              <div className="space-y-5">
                <div>
                  <span className="mb-2 block text-sm font-semibold text-[#6E6A7A]">Font chữ — bấm để xem chữ đổi ngay</span>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {Object.entries(FONT_FAMILIES).map(([id, f]) => (
                      <button key={id} type="button" onClick={() => patchNested("font", { family: id as ThemeToken["font"]["family"] })}
                        aria-pressed={theme.font.family === id}
                        className={`min-h-11 rounded-xl border-2 border-[#211D33] px-2 py-2 text-left shadow-[2px_2px_0_#211D33] transition ${theme.font.family === id ? "bg-[#FFD53D]" : "bg-white hover:bg-[#FFF8E6]"}`}>
                        <span className="block text-lg font-bold leading-tight" style={{ fontFamily: f.stack }}>Aa</span>
                        <span className="block truncate text-xs font-semibold text-[#6E6A7A]">{f.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={`Độ đậm tiêu đề: ${theme.font.headingWeight}`}><input type="range" min={400} max={900} step={100} value={theme.font.headingWeight} onChange={(e) => patchNested("font", { headingWeight: Number(e.target.value) })} className="w-full" /></Field>
                  <Field label={`Độ đậm chữ thường: ${theme.font.bodyWeight}`}><input type="range" min={300} max={700} step={100} value={theme.font.bodyWeight} onChange={(e) => patchNested("font", { bodyWeight: Number(e.target.value) })} className="w-full" /></Field>
                  <Field label={`Giãn chữ: ${theme.font.letterSpacing}`}><input type="range" min={-0.05} max={0.2} step={0.01} value={theme.font.letterSpacing} onChange={(e) => patchNested("font", { letterSpacing: Number(e.target.value) })} className="w-full" /></Field>
                  <Field label="Chữ hoa tiêu đề"><input type="checkbox" checked={theme.font.uppercase} onChange={(e) => patchNested("font", { uppercase: e.target.checked })} className={checkCls} /></Field>
                </div>
                <div>
                  <span className="mb-2 block text-sm font-semibold text-[#6E6A7A]">Kiểu nút liên kết — bấm để xem nút đổi ngay</span>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {LINK_STYLES.map((s) => (
                      <button key={s} type="button" onClick={() => patchNested("link", { style: s })} aria-pressed={theme.link.style === s}
                        className={`rounded-xl border-2 border-[#211D33] p-2 shadow-[2px_2px_0_#211D33] transition ${theme.link.style === s ? "bg-[#FFE3EC] shadow-[0_0_0_2px_#FF5FA2,2px_2px_0_#211D33]" : "bg-white hover:bg-[#FFF8E6]"}`}>
                        <span className="flex h-9 items-center justify-center text-xs font-bold" style={styleBarStyle(s, theme)}>Nút mẫu</span>
                        <span className="mt-1 block text-center text-xs font-semibold text-[#6E6A7A]">{s}{theme.link.style === s ? " ✓" : ""}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={`Bo góc nút: ${theme.link.radius}px`}><input type="range" min={0} max={999} value={theme.link.radius} onChange={(e) => patchNested("link", { radius: Number(e.target.value) })} className="w-full" /></Field>
                  <Field label={`Bo góc chung (thẻ): ${theme.radius}px`}><input type="range" min={0} max={32} value={theme.radius} onChange={(e) => patch({ radius: Number(e.target.value) })} className="w-full" /></Field>
                  <Field label="Đổ bóng nút"><input type="checkbox" checked={theme.link.shadow} onChange={(e) => patchNested("link", { shadow: e.target.checked })} className={checkCls} /></Field>
                  <ColorField label="Màu nền nút (để trống = theo accent)" value={theme.link.background ?? theme.colors.accent} onChange={(v) => patchNested("link", { background: v })} />
                  <ColorField label="Màu chữ nút" value={theme.link.textColor ?? theme.colors.accentText} onChange={(v) => patchNested("link", { textColor: v })} />
                  <Field label="Kiểu ngăn cách">
                    <select value={theme.divider.style} onChange={(e) => patchNested("divider", { style: e.target.value as ThemeToken["divider"]["style"] })} className={inputCls}>
                      {DIVIDER_STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </Field>
                  <Field label="Khoảng cách giữa các block">
                    <select value={theme.spacing} onChange={(e) => patch({ spacing: e.target.value as ThemeToken["spacing"] })} className={inputCls}>
                      {SPACINGS.map((s) => <option key={s} value={s}>{s === "compact" ? "Khít" : s === "comfortable" ? "Vừa" : "Rộng"}</option>)}
                    </select>
                  </Field>
                </div>
              </div>
            )}

            {tab === "cover" && (
              <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Kiểu cover">
                    <select value={theme.cover.type} onChange={(e) => patchNested("cover", { type: e.target.value as ThemeToken["cover"]["type"] })} className={inputCls}>
                      <option value="solid">Màu đơn</option><option value="gradient">Gradient</option><option value="pattern">Họa tiết</option><option value="image">Ảnh</option>
                    </select>
                  </Field>
                  <Field label="Hướng gradient">
                    <select value={theme.cover.direction} onChange={(e) => patchNested("cover", { direction: e.target.value as ThemeToken["cover"]["direction"] })} className={inputCls}>
                      <option value="to right">Ngang →</option><option value="to bottom">Dọc ↓</option><option value="135deg">Chéo 135°</option><option value="45deg">Chéo 45°</option>
                    </select>
                  </Field>
                  <ColorField label="Màu cover 1" value={theme.cover.color} onChange={(v) => patchNested("cover", { color: v })} />
                  <ColorField label="Màu cover 2" value={theme.cover.color2 ?? theme.cover.color} onChange={(v) => patchNested("cover", { color2: v })} />
                  <Field label="Họa tiết cover">
                    <select value={theme.cover.pattern} onChange={(e) => patchNested("cover", { pattern: e.target.value as ThemeToken["cover"]["pattern"] })} className={inputCls}>
                      {PATTERNS.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </Field>
                  <Field label="Ảnh cover (URL)"><input value={theme.cover.imageUrl ?? ""} onChange={(e) => patchNested("cover", { imageUrl: e.target.value })} placeholder="https://..." className={inputCls} /></Field>
                  <Field label="Nền động">
                    <select value={theme.background.animation} onChange={(e) => patchNested("background", { animation: e.target.value as ThemeToken["background"]["animation"] })} className={inputCls}>
                      {BG_ANIMATIONS.map((s) => <option key={s} value={s}>{BG_ANIMATION_LABELS[s]}</option>)}
                    </select>
                  </Field>
                  <Field label="Tốc độ nền động">
                    <select value={theme.background.speed} onChange={(e) => patchNested("background", { speed: e.target.value as ThemeToken["background"]["speed"] })} className={inputCls}>
                      {SPEEDS.map((s) => <option key={s} value={s}>{s === "slow" ? "Chậm" : s === "normal" ? "Vừa" : "Nhanh"}</option>)}
                    </select>
                  </Field>
                </div>
                <div>
                  <span className="mb-2 block text-sm font-semibold text-[#6E6A7A]">Hình avatar</span>
                  <div className="flex gap-2">
                    {AVATAR_SHAPES.map((s) => (
                      <button key={s} type="button" onClick={() => patchNested("avatar", { shape: s })} aria-pressed={theme.avatar.shape === s}
                        className={`flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border-2 border-[#211D33] px-2 py-2 text-sm font-bold shadow-[2px_2px_0_#211D33] transition ${theme.avatar.shape === s ? "bg-[#FFD53D]" : "bg-white hover:bg-[#FFF8E6]"}`}>
                        <span className="inline-block h-6 w-6 border-2 border-[#211D33]" style={{ background: theme.colors.accent, borderRadius: s === "circle" ? "50%" : s === "squircle" ? "28%" : "4px" }} />
                        {s === "circle" ? "Tròn" : s === "squircle" ? "Bo góc" : "Vuông"}{theme.avatar.shape === s ? " ✓" : ""}
                      </button>
                    ))}
                  </div>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <Field label="Viền avatar"><input type="checkbox" checked={theme.avatar.ring} onChange={(e) => patchNested("avatar", { ring: e.target.checked })} className={checkCls} /></Field>
                    <ColorField label="Màu viền avatar" value={theme.avatar.ringColor ?? theme.colors.accent} onChange={(v) => patchNested("avatar", { ringColor: v })} />
                    <Field label={`Độ dày viền: ${theme.avatar.ringWidth}px`}><input type="range" min={0} max={6} value={theme.avatar.ringWidth} onChange={(e) => patchNested("avatar", { ringWidth: Number(e.target.value) })} className="w-full" /></Field>
                  </div>
                </div>
              </div>
            )}

            {tab === "fx" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Animation vào trang">
                  <select value={theme.effects.animation} onChange={(e) => patchNested("effects", { animation: e.target.value as ThemeToken["effects"]["animation"] })} className={inputCls}>
                    {ANIMATIONS.map((s) => <option key={s} value={s}>{ANIMATION_LABELS[s]}</option>)}
                  </select>
                </Field>
                <Field label="Hiệu ứng khi bấm link">
                  <select value={theme.effects.clickEffect} onChange={(e) => patchNested("effects", { clickEffect: e.target.value as ThemeToken["effects"]["clickEffect"] })} className={inputCls}>
                    {CLICK_EFFECTS.map((s) => <option key={s} value={s}>{CLICK_EFFECT_LABELS[s]}</option>)}
                  </select>
                </Field>
                <Field label="Hiệu ứng khi hover">
                  <select value={theme.effects.hoverEffect} onChange={(e) => patchNested("effects", { hoverEffect: e.target.value as ThemeToken["effects"]["hoverEffect"] })} className={inputCls}>
                    {HOVER_EFFECTS.map((s) => <option key={s} value={s}>{HOVER_EFFECT_LABELS[s]}</option>)}
                  </select>
                </Field>
                <Field label="Tốc độ animation">
                  <select value={theme.effects.speed} onChange={(e) => patchNested("effects", { speed: e.target.value as ThemeToken["effects"]["speed"] })} className={inputCls}>
                    {SPEEDS.map((s) => <option key={s} value={s}>{s === "slow" ? "Chậm" : s === "normal" ? "Vừa" : "Nhanh"}</option>)}
                  </select>
                </Field>
                <Field label="Hiệu ứng khi chạm màn hình">
                  <select value={theme.effects.touchEffect} onChange={(e) => patchNested("effects", { touchEffect: e.target.value as ThemeToken["effects"]["touchEffect"] })} className={inputCls}>
                    {TOUCH_EFFECTS.map((s) => <option key={s} value={s}>{TOUCH_EFFECT_LABELS[s].split(" — ")[0]}</option>)}
                  </select>
                </Field>
                <p className="text-sm text-[#6E6A7A] sm:col-span-2">
                  {TOUCH_EFFECT_LABELS[theme.effects.touchEffect]} · Hiệu ứng chạm là của riêng trang bạn — mỗi người chọn 1 kiểu, không ảnh hưởng trang người khác. Bấm vào khung xem trước bên phải để thử ngay.
                </p>
                <p className="text-sm text-[#6E6A7A] sm:col-span-2">Mọi hiệu ứng tự tắt khi người xem bật chế độ giảm chuyển động (prefers-reduced-motion).</p>
              </div>
            )}

            {tab === "sound" && (
              <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Bật âm thanh click"><input type="checkbox" checked={theme.sound.enabled} onChange={(e) => patchNested("sound", { enabled: e.target.checked })} className={checkCls} /></Field>
                  <Field label="Kiểu âm thanh">
                    <select value={theme.sound.clickSound} onChange={(e) => patchNested("sound", { clickSound: e.target.value as ThemeToken["sound"]["clickSound"] })} className={inputCls}>
                      {CLICK_SOUNDS.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </Field>
                  <Field label={`Âm lượng: ${Math.round(theme.sound.volume * 100)}%`}><input type="range" min={0} max={1} step={0.1} value={theme.sound.volume} onChange={(e) => patchNested("sound", { volume: Number(e.target.value) })} className="w-full" /></Field>
                  <div className="flex items-end"><button type="button" onClick={() => playClickSound(theme.sound.clickSound, theme.sound.volume)} className={btnPink}>▶ Nghe thử</button></div>
                  <p className="text-sm text-[#6E6A7A] sm:col-span-2">Âm thanh tự sinh bằng Web Audio, không tải file ngoài. Mặc định tắt để không làm phiền người xem lần đầu.</p>
                </div>
                <div className="grid gap-4 border-t-2 border-dashed border-[#211D33]/20 pt-4 sm:grid-cols-2">
                  <Field label="Link nhạc (MP3 / Spotify / YouTube)">
                    <input value={theme.music.url ?? ""} onChange={(e) => patchNested("music", { url: e.target.value })} placeholder="https://...mp3 hoặc link Spotify" className={inputCls} />
                  </Field>
                  <Field label="Lặp lại"><input type="checkbox" checked={theme.music.loop} onChange={(e) => patchNested("music", { loop: e.target.checked })} className={checkCls} /></Field>
                  <Field label={`Âm lượng nhạc: ${Math.round(theme.music.volume * 100)}%`}><input type="range" min={0} max={1} step={0.1} value={theme.music.volume} onChange={(e) => patchNested("music", { volume: Number(e.target.value) })} className="w-full" /></Field>
                  <p className="text-sm text-[#6E6A7A] sm:col-span-2">Trình duyệt chặn tự phát có tiếng nên nhạc KHÔNG tự phát: người xem bấm nút nhạc nổi góc dưới trang mới phát. Bấm nút nhạc trong khung xem trước để nghe thử ngay.</p>
                </div>
              </div>
            )}

            {tab === "layout" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Căn lề nội dung">
                  <select value={theme.align} onChange={(e) => patch({ align: e.target.value as ThemeToken["align"] })} className={inputCls}>
                    <option value="center">Giữa</option><option value="left">Trái</option>
                  </select>
                </Field>
                <Field label="Vị trí avatar">
                  <select value={theme.layout.avatarPosition} onChange={(e) => patchNested("layout", { avatarPosition: e.target.value as ThemeToken["layout"]["avatarPosition"] })} className={inputCls}>
                    <option value="left">Trái</option><option value="center">Giữa</option><option value="right">Phải</option>
                  </select>
                </Field>
                <Field label="Số cột link (desktop)">
                  <select value={theme.layout.columns} onChange={(e) => patchNested("layout", { columns: Number(e.target.value) as 1 | 2 })} className={inputCls}>
                    <option value={1}>1 cột</option><option value={2}>2 cột</option>
                  </select>
                </Field>
                <Field label="Bố cục icon mạng xã hội">
                  <select value={theme.layout.socialLayout} onChange={(e) => patchNested("layout", { socialLayout: e.target.value as ThemeToken["layout"]["socialLayout"] })} className={inputCls}>
                    <option value="row">Hàng ngang</option><option value="column">Hàng dọc</option>
                  </select>
                </Field>
                <Field label={`Bo góc thẻ: ${theme.layout.cardRadius}px`}><input type="range" min={0} max={32} value={theme.layout.cardRadius} onChange={(e) => patchNested("layout", { cardRadius: Number(e.target.value) })} className="w-full" /></Field>
                <Field label="Kiểu icon mạng xã hội">
                  <select value={theme.social.style} onChange={(e) => patchNested("social", { style: e.target.value as ThemeToken["social"]["style"] })} className={inputCls}>
                    <option value="circle">Tròn</option><option value="pill">Viên thuốc</option><option value="square">Vuông</option><option value="hidden">Ẩn</option>
                  </select>
                </Field>
              </div>
            )}

            {tab === "mine" && (
              <div>
                <h4 className="font-bold">💾 Theme riêng của bạn ({saved.length}/5)</h4>
                <p className="mt-1 text-sm text-[#6E6A7A]">Lưu theme hiện tại để dùng lại sau — tối đa 5 theme. Bấm tên theme để áp ngay, xem trước đổi liền.</p>
                <div className="mt-3 flex gap-2">
                  <input value={saveName} onChange={(e) => setSaveName(e.target.value)} placeholder="Tên theme, VD: Mùa hè của mình" className={inputCls} />
                  <button onClick={saveCurrent} className={`${btnPink} shrink-0`}>Lưu theme này</button>
                </div>
                {saved.length > 0 && (
                  <ul className="mt-3 space-y-2">
                    {saved.map((s) => (
                      <li key={s.id} className="flex items-center justify-between gap-2 rounded-xl border-2 border-[#211D33] bg-[#FFF8E6] px-3 py-2">
                        <button onClick={() => setTheme(s.theme)} className="min-w-0 truncate font-bold text-[#D6336C] hover:underline">{s.name}</button>
                        <button onClick={() => deleteSaved(s.id)} className="shrink-0 text-sm font-semibold text-red-500 hover:underline">Xóa</button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
