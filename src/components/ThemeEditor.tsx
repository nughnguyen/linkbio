// Trình chỉnh giao diện: 22 preset + chỉnh từng token theo nhóm có thể cuộn
// (Màu, Font, Nền, Nút, Avatar, Hiệu ứng, Âm thanh, Nhạc, Bố cục) + xem trước live.
// Nút Random theme + Đặt lại + lưu tối đa 5 theme riêng (đặt tên, đổi qua lại, xóa).
// Style: tối giản như trang chủ — nền trung tính, viền mỏng, bóng mờ nhẹ, accent ocean #4E8A9B.
"use client";
import { useEffect, useState } from "react";
import {
  PRESETS, FONT_FAMILIES, LINK_STYLES, PATTERNS, AVATAR_SHAPES, DIVIDER_STYLES, SPACINGS,
  ANIMATIONS, ANIMATION_LABELS, CLICK_EFFECTS, CLICK_EFFECT_LABELS, TOUCH_EFFECTS, TOUCH_EFFECT_LABELS,
  HOVER_EFFECTS, HOVER_EFFECT_LABELS, BG_ANIMATIONS, SPEEDS, CLICK_SOUNDS,
  ACCENT_SUGGESTIONS, randomTheme, coverCss, normalizeTouchEffect, type ThemeToken,
} from "@/lib/theme";
import { playClickSound } from "@/lib/sound";
import { publicUrl } from "@/lib/utils";
import PublicProfile, { type PublicProfileData } from "./PublicProfile";
import type { BlockDTO } from "./BlockRenderer";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block text-sm"><span className="mb-1 block font-semibold text-neutral-600">{label}</span>{children}</label>;
}
const inputCls = "min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 outline-none transition focus:border-[#4E8A9B] focus:ring-2 focus:ring-[#4E8A9B]/20";
const checkCls = "h-5 w-5 accent-[#4E8A9B]";
const btnOcean = "flex min-h-11 items-center justify-center rounded-full bg-[#4E8A9B] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#3E7282]";
const btnGhost = "flex min-h-11 items-center justify-center rounded-full border border-neutral-200 bg-white px-4 py-2.5 text-sm font-bold shadow-sm transition hover:shadow";

function Section({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  return (
    <details open={defaultOpen} className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.05),0_8px_24px_rgba(0,0,0,0.05)] sm:p-5">
      <summary className="min-h-11 cursor-pointer py-2.5 text-base font-bold marker:text-neutral-400">{title}</summary>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">{children}</div>
    </details>
  );
}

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

  const patch = (p: Partial<ThemeToken>) => setTheme((t) => ({ ...t, ...p }));
  const patchNested = <K extends "colors" | "font" | "cover" | "avatar" | "link" | "divider" | "effects" | "background" | "music" | "sound" | "layout" | "social">(k: K, v: Partial<ThemeToken[K]>) =>
    setTheme((t) => ({ ...t, [k]: { ...t[k], ...v } }));

  useEffect(() => {
    fetch("/api/themes").then((r) => r.json()).then((d) => setSaved(d.themes ?? [])).catch(() => {});
  }, []);

  const save = async () => { setSaving(true); await onSave(theme); setSaving(false); setMsg("Đã lưu giao diện ✓"); setTimeout(() => setMsg(""), 2500); };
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

  return (
    <div className="space-y-5">
      {/* Chọn mẫu — full chiều rộng để lưới preset đủ chỗ hiện tên đầy đủ */}
      <section className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.05),0_8px_24px_rgba(0,0,0,0.05)] sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold">Chọn mẫu có sẵn</h3>
            <p className="text-sm text-neutral-500">{PRESETS.length} phong cách — đều miễn phí. Bấm để áp ngay, xem trước đổi liền.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setTheme(randomTheme())} className={btnOcean}>🎲 Random theme</button>
            <button onClick={() => setTheme(initial)} className={btnGhost}>Đặt lại</button>
            <a href="#xem-truoc" className={`${btnGhost} xl:hidden`}>👀 Xem trước ↓</a>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {PRESETS.map((p) => {
            const selected = theme.id === p.id;
            return (
              <button key={p.id} onClick={() => setTheme(p)} aria-pressed={selected}
                className={`overflow-hidden rounded-2xl border bg-white text-center transition hover:-translate-y-0.5 hover:shadow-md ${selected ? "border-[#4E8A9B] shadow-[0_0_0_2px_rgba(78,138,155,0.25),0_8px_20px_rgba(0,0,0,0.08)]" : "border-neutral-200 shadow-sm hover:border-[#4E8A9B]/50"}`}>
                <div className="relative h-20" style={{ background: coverCss(p) }}>
                  <div className="absolute left-1/2 top-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/80 shadow-sm" style={{ background: p.colors.accent }} />
                  {selected && <span className="absolute right-2 top-2 rounded-full bg-[#4E8A9B] px-2 py-0.5 text-[11px] font-bold text-white shadow-sm">✓ Đang dùng</span>}
                </div>
                <p className="flex min-h-[2.75rem] items-center justify-center px-2 py-2 text-[13px] font-semibold leading-snug text-neutral-800">{p.name}</p>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-4">
          <Section title="🎨 Màu sắc" defaultOpen>
            <Field label="Màu nền"><input type="color" value={theme.colors.background} onChange={(e) => patchNested("colors", { background: e.target.value })} className="h-11 w-full" /></Field>
            <Field label="Màu mặt thẻ"><input type="color" value={theme.colors.surface} onChange={(e) => patchNested("colors", { surface: e.target.value })} className="h-11 w-full" /></Field>
            <Field label="Màu chữ"><input type="color" value={theme.colors.text} onChange={(e) => patchNested("colors", { text: e.target.value })} className="h-11 w-full" /></Field>
            <Field label="Màu chữ mờ"><input type="color" value={theme.colors.muted} onChange={(e) => patchNested("colors", { muted: e.target.value })} className="h-11 w-full" /></Field>
            <Field label="Màu nhấn (accent)"><input type="color" value={theme.colors.accent} onChange={(e) => patchNested("colors", { accent: e.target.value })} className="h-11 w-full" /></Field>
            <Field label="Màu nhấn 2 (gradient)"><input type="color" value={theme.colors.accent2 ?? theme.colors.accent} onChange={(e) => patchNested("colors", { accent2: e.target.value })} className="h-11 w-full" /></Field>
            <div className="sm:col-span-2">
              <span className="mb-1 block text-sm font-semibold text-neutral-600">Bảng màu gợi ý</span>
              <div className="flex flex-wrap gap-2">
                {ACCENT_SUGGESTIONS.map((c) => (
                  <button key={c} onClick={() => patchNested("colors", { accent: c })} aria-label={`Accent ${c}`} className="h-11 w-11 rounded-full border" style={{ background: c }} />
                ))}
              </div>
            </div>
          </Section>

          <Section title="🔤 Font chữ">
            <Field label="Font chữ">
              <select value={theme.font.family} onChange={(e) => patchNested("font", { family: e.target.value as ThemeToken["font"]["family"] })} className={inputCls}>
                {Object.entries(FONT_FAMILIES).map(([id, f]) => <option key={id} value={id}>{f.label}</option>)}
              </select>
            </Field>
            <Field label={`Độ đậm tiêu đề: ${theme.font.headingWeight}`}><input type="range" min={400} max={900} step={100} value={theme.font.headingWeight} onChange={(e) => patchNested("font", { headingWeight: Number(e.target.value) })} className="w-full" /></Field>
            <Field label={`Độ đậm chữ thường: ${theme.font.bodyWeight}`}><input type="range" min={300} max={700} step={100} value={theme.font.bodyWeight} onChange={(e) => patchNested("font", { bodyWeight: Number(e.target.value) })} className="w-full" /></Field>
            <Field label={`Giãn chữ: ${theme.font.letterSpacing}`}><input type="range" min={-0.05} max={0.2} step={0.01} value={theme.font.letterSpacing} onChange={(e) => patchNested("font", { letterSpacing: Number(e.target.value) })} className="w-full" /></Field>
            <Field label="Chữ hoa tiêu đề"><input type="checkbox" checked={theme.font.uppercase} onChange={(e) => patchNested("font", { uppercase: e.target.checked })} className={checkCls} /></Field>
          </Section>

          <Section title="🖼️ Nền & Cover">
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
            <Field label="Màu cover 1"><input type="color" value={theme.cover.color} onChange={(e) => patchNested("cover", { color: e.target.value })} className="h-11 w-full" /></Field>
            <Field label="Màu cover 2"><input type="color" value={theme.cover.color2 ?? theme.cover.color} onChange={(e) => patchNested("cover", { color2: e.target.value })} className="h-11 w-full" /></Field>
            <Field label="Họa tiết cover">
              <select value={theme.cover.pattern} onChange={(e) => patchNested("cover", { pattern: e.target.value as ThemeToken["cover"]["pattern"] })} className={inputCls}>
                {PATTERNS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="Ảnh cover (URL)"><input value={theme.cover.imageUrl ?? ""} onChange={(e) => patchNested("cover", { imageUrl: e.target.value })} placeholder="https://..." className={inputCls} /></Field>
            <Field label="Nền động">
              <select value={theme.background.animation} onChange={(e) => patchNested("background", { animation: e.target.value as ThemeToken["background"]["animation"] })} className={inputCls}>
                {BG_ANIMATIONS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="Tốc độ nền động">
              <select value={theme.background.speed} onChange={(e) => patchNested("background", { speed: e.target.value as ThemeToken["background"]["speed"] })} className={inputCls}>
                {SPEEDS.map((s) => <option key={s} value={s}>{s === "slow" ? "Chậm" : s === "normal" ? "Vừa" : "Nhanh"}</option>)}
              </select>
            </Field>
          </Section>

          <Section title="🔘 Nút liên kết">
            <Field label="Kiểu nút">
              <select value={theme.link.style} onChange={(e) => patchNested("link", { style: e.target.value as ThemeToken["link"]["style"] })} className={inputCls}>
                {LINK_STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </Field>
            <Field label={`Bo góc nút: ${theme.link.radius}px`}><input type="range" min={0} max={999} value={theme.link.radius} onChange={(e) => patchNested("link", { radius: Number(e.target.value) })} className="w-full" /></Field>
            <Field label={`Bo góc chung (thẻ): ${theme.radius}px`}><input type="range" min={0} max={32} value={theme.radius} onChange={(e) => patchNested("link", { radius: Number(e.target.value) })} className="w-full" /></Field>
            <Field label="Đổ bóng nút"><input type="checkbox" checked={theme.link.shadow} onChange={(e) => patchNested("link", { shadow: e.target.checked })} className={checkCls} /></Field>
            <Field label="Màu nền nút (để trống = theo accent)"><input type="color" value={theme.link.background ?? theme.colors.accent} onChange={(e) => patchNested("link", { background: e.target.value })} className="h-11 w-full" /></Field>
            <Field label="Màu chữ nút"><input type="color" value={theme.link.textColor ?? theme.colors.accentText} onChange={(e) => patchNested("link", { textColor: e.target.value })} className="h-11 w-full" /></Field>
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
          </Section>

          <Section title="👤 Avatar">
            <Field label="Hình avatar">
              <select value={theme.avatar.shape} onChange={(e) => patchNested("avatar", { shape: e.target.value as ThemeToken["avatar"]["shape"] })} className={inputCls}>
                {AVATAR_SHAPES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="Viền avatar"><input type="checkbox" checked={theme.avatar.ring} onChange={(e) => patchNested("avatar", { ring: e.target.checked })} className={checkCls} /></Field>
            <Field label="Màu viền avatar"><input type="color" value={theme.avatar.ringColor ?? theme.colors.accent} onChange={(e) => patchNested("avatar", { ringColor: e.target.value })} className="h-11 w-full" /></Field>
            <Field label={`Độ dày viền: ${theme.avatar.ringWidth}px`}><input type="range" min={0} max={6} value={theme.avatar.ringWidth} onChange={(e) => patchNested("avatar", { ringWidth: Number(e.target.value) })} className="w-full" /></Field>
          </Section>

          <Section title="✨ Hiệu ứng">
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
            <p className="text-sm text-neutral-500 sm:col-span-2">
              {TOUCH_EFFECT_LABELS[theme.effects.touchEffect]} · Hiệu ứng chạm là của riêng trang bạn — mỗi người chọn 1 kiểu, không ảnh hưởng trang người khác. Bấm vào khung xem trước bên phải để thử ngay.
            </p>
            <p className="text-sm text-neutral-500 sm:col-span-2">Mọi hiệu ứng tự tắt khi người xem bật chế độ giảm chuyển động (prefers-reduced-motion).</p>
          </Section>

          <Section title="🔊 Âm thanh khi bấm">
            <Field label="Bật âm thanh click"><input type="checkbox" checked={theme.sound.enabled} onChange={(e) => patchNested("sound", { enabled: e.target.checked })} className={checkCls} /></Field>
            <Field label="Kiểu âm thanh">
              <select value={theme.sound.clickSound} onChange={(e) => patchNested("sound", { clickSound: e.target.value as ThemeToken["sound"]["clickSound"] })} className={inputCls}>
                {CLICK_SOUNDS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </Field>
            <Field label={`Âm lượng: ${Math.round(theme.sound.volume * 100)}%`}><input type="range" min={0} max={1} step={0.1} value={theme.sound.volume} onChange={(e) => patchNested("sound", { volume: Number(e.target.value) })} className="w-full" /></Field>
            <div className="flex items-end"><button type="button" onClick={() => playClickSound(theme.sound.clickSound, theme.sound.volume)} className={btnOcean}>▶ Nghe thử</button></div>
            <p className="text-sm text-neutral-500 sm:col-span-2">Âm thanh tự sinh bằng Web Audio, không tải file ngoài. Mặc định tắt để không làm phiền người xem lần đầu.</p>
          </Section>

          <Section title="🎵 Nhạc nền">
            <Field label="Link nhạc (MP3 / Spotify / YouTube)">
              <input value={theme.music.url ?? ""} onChange={(e) => patchNested("music", { url: e.target.value })} placeholder="https://...mp3 hoặc link Spotify" className={inputCls} />
            </Field>
            <Field label="Lặp lại"><input type="checkbox" checked={theme.music.loop} onChange={(e) => patchNested("music", { loop: e.target.checked })} className={checkCls} /></Field>
            <Field label={`Âm lượng nhạc: ${Math.round(theme.music.volume * 100)}%`}><input type="range" min={0} max={1} step={0.1} value={theme.music.volume} onChange={(e) => patchNested("music", { volume: Number(e.target.value) })} className="w-full" /></Field>
            <p className="text-sm text-neutral-500 sm:col-span-2">Trình duyệt chặn tự phát có tiếng nên nhạc KHÔNG tự phát: người xem bấm nút nhạc nổi góc dưới trang mới phát. Bấm nút nhạc trong khung xem trước để nghe thử ngay.</p>
          </Section>

          <Section title="🧱 Bố cục trang">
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
          </Section>

          <section className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.05),0_8px_24px_rgba(0,0,0,0.05)] sm:p-5">
            <h3 className="font-bold">💾 Theme riêng của bạn ({saved.length}/5)</h3>
            <p className="mt-1 text-sm text-neutral-500">Lưu theme hiện tại để dùng lại sau — tối đa 5 theme.</p>
            <div className="mt-3 flex gap-2">
              <input value={saveName} onChange={(e) => setSaveName(e.target.value)} placeholder="Tên theme, VD: Mùa hè của mình" className={inputCls} />
              <button onClick={saveCurrent} className={`${btnOcean} shrink-0`}>Lưu theme này</button>
            </div>
            {saved.length > 0 && (
              <ul className="mt-3 space-y-2">
                {saved.map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-2 rounded-xl bg-neutral-50 px-3 py-2">
                    <button onClick={() => setTheme(s.theme)} className="min-w-0 truncate font-semibold text-[#3E7282] hover:underline">{s.name}</button>
                    <button onClick={() => deleteSaved(s.id)} className="shrink-0 text-sm font-semibold text-red-500 hover:underline">Xóa</button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <button onClick={save} disabled={saving} className="w-full rounded-full bg-[#4E8A9B] py-3 font-bold text-white shadow-sm transition hover:bg-[#3E7282] disabled:opacity-50">{saving ? "Đang lưu..." : "Lưu giao diện"}</button>
          {msg && <p className="text-center text-sm font-semibold text-green-600">{msg}</p>}
        </div>

        <div id="xem-truoc" className="h-fit scroll-mt-6 xl:sticky xl:top-6">
          <p className="mb-2 text-sm font-semibold text-neutral-500">Xem trước trực tiếp — thử bấm link, nút nhạc, đổi hiệu ứng để xem ngay</p>
          <div className="overflow-hidden rounded-[28px] border border-neutral-200 shadow-[0_8px_30px_rgba(0,0,0,0.08)]">
            <PublicProfile compact profile={profile} blocks={blocks.map((b) => ({ ...b, isVisible: true, startsAt: null, endsAt: null, isPinned: false }))} theme={theme} url={publicUrl(`/${profile.username}`)} />
          </div>
        </div>
      </div>
    </div>
  );
}
