// Render mọi loại block theo theme token (không hard-code theo preset).
// Link bấm: hiệu ứng click + âm thanh (theo token) rồi mới qua /r/{blockId}.
"use client";
import { useEffect, useState } from "react";
import type { ThemeToken } from "@/lib/theme";
import { linkStyleClass, CLICK_EFFECTS, FONT_FAMILIES, type ClickEffectId } from "@/lib/theme";
import { LINK_ANIMS } from "@/lib/validation";
import SupportButton from "@/components/SupportButton";
import { EffectImage, ImgReveal } from "@/components/ImageEffects";
import { handleEffectClick, useEffects } from "@/components/Effects";
import type { BankConfig } from "@/lib/donation";

export type BlockDTO = { id: string; type: string; config: Record<string, unknown>; profileId?: string };

const SOCIAL_LABEL: Record<string, string> = {
  instagram: "IG", tiktok: "TT", youtube: "YT", facebook: "FB", x: "X",
  zalo: "Zalo", whatsapp: "WA", telegram: "TG", messenger: "MS", linkedin: "in", github: "GH", spotify: "SP",
};

/** Màu thương hiệu mặc định của nút chat theo nền tảng (phone không có màu riêng
 *  thì dùng theme). Tuỳ chỉnh nút (btn*) ghi đè màu này khi được đặt. */
const CHAT_PLATFORM_COLORS: Record<string, string> = {
  zalo: "#0068FF", whatsapp: "#25D366", telegram: "#0088CC", messenger: "#0084FF",
};

const BADGE_STYLE: Record<string, string> = {
  "Mới": "bg-green-500 text-white",
  "Hot": "bg-red-500 text-white",
  "Giảm giá": "bg-amber-500 text-white",
};

/** Tuỳ chỉnh riêng của block dạng nút (field btn* trong config). Không có field thì
 *  trả style rỗng → render y như block cũ. Màu nền gradient: màu 1 = `color` của
 *  block (link) hoặc màu nền tảng (chat, qua baseColorOverride) hoặc --lb-accent,
 *  màu 2 = btnColor2 (thiếu thì fallback màu 1). Màu hover riêng (btnHoverBg /
 *  btnHoverText) không dùng được class :hover vì inline style thắng class nên
 *  BlockRenderer đổi style bằng state khi di chuột qua (xem btnHover). */
function buttonStyle(c: Record<string, unknown>, baseColorOverride?: string): { style: React.CSSProperties; cls: string; iconRight: boolean; iconSize?: number; hideIcon: boolean; hoverBg?: string; hoverText?: string } {
  const style: React.CSSProperties = {};
  const cls: string[] = [];
  const s = (k: string): string => (typeof c[k] === "string" ? (c[k] as string) : "");
  const size = s("btnSize");
  if (size === "sm") { style.minHeight = 40; style.padding = "8px 14px"; }
  if (size === "lg") { style.minHeight = 64; style.padding = "16px 24px"; }
  const ts = s("btnTextSize");
  if (ts === "sm") style.fontSize = 14;
  if (ts === "lg") style.fontSize = 18;
  if (s("btnTextColor")) style.color = s("btnTextColor");
  if (typeof c.btnRadius === "number") style.borderRadius = c.btnRadius;
  const border = s("btnBorder");
  if (border === "none") { style.borderStyle = "none"; style.borderWidth = 0; }
  if (border === "thin") style.borderWidth = 1;
  if (border === "medium") style.borderWidth = 2;
  if (border === "thick") style.borderWidth = 3;
  if (s("btnBorderColor")) style.borderColor = s("btnBorderColor");
  const bg = s("btnBg");
  const baseColor = s("color") || baseColorOverride || "var(--lb-accent)";
  if (bg === "gradient") style.backgroundImage = `linear-gradient(135deg, ${baseColor}, ${s("btnColor2") || baseColor})`;
  if (bg === "outline") {
    style.background = "transparent";
    style.borderColor = s("btnBorderColor") || baseColor;
    if (!s("btnTextColor")) style.color = baseColor;
  }
  const shadow = s("btnShadow");
  if (shadow === "none") style.boxShadow = "none";
  if (shadow === "soft") style.boxShadow = "0 8px 24px rgba(0,0,0,.12)";
  if (shadow === "hard") style.boxShadow = "5px 5px 0 #211D33";
  const align = s("btnAlign");
  if (align === "left") style.justifyContent = "flex-start";
  if (align === "right") style.justifyContent = "flex-end";
  if (c.btnBold === true) style.fontWeight = 800;
  if (c.btnUpper === true) style.textTransform = "uppercase";
  if (c.btnItalic === true) style.fontStyle = "italic";
  const sp = s("btnSpacing");
  if (sp === "wide") style.letterSpacing = "0.08em";
  if (sp === "xwide") style.letterSpacing = "0.18em";
  const font = s("btnFont");
  if (font && FONT_FAMILIES[font as keyof typeof FONT_FAMILIES]) style.fontFamily = FONT_FAMILIES[font as keyof typeof FONT_FAMILIES].stack;
  if (typeof c.btnOpacity === "number") style.opacity = c.btnOpacity / 100;
  if (s("btnWidth") === "fit") { style.width = "fit-content"; style.marginLeft = "auto"; style.marginRight = "auto"; }
  const hover = s("btnHover");
  if (hover === "zoom") cls.push("lb-btnhov-zoom");
  if (hover === "color") cls.push("lb-btnhov-color");
  if (hover === "lift") cls.push("lb-btnhov-lift");
  if (hover === "none") cls.push("lb-btnhov-none");
  const iconSize = s("btnIconSize");
  return {
    style, cls: cls.join(" "), iconRight: s("btnIconPos") === "right",
    iconSize: iconSize === "sm" ? 13 : iconSize === "lg" ? 22 : undefined,
    hideIcon: c.btnHideIcon === true,
    hoverBg: s("btnHoverBg") || undefined,
    hoverText: s("btnHoverText") || undefined,
  };
}

function embedUrl(provider: string, url: string): string | null {
  try {
    const u = new URL(url);
    if (provider === "youtube") {
      const id = u.hostname.includes("youtu.be") ? u.pathname.slice(1) : u.searchParams.get("v");
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (provider === "spotify") {
      const m = u.pathname.match(/\/(track|album|playlist|episode)\/([A-Za-z0-9]+)/);
      return m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}` : null;
    }
    if (provider === "tiktok") {
      const m = u.pathname.match(/\/video\/(\d+)/);
      return m ? `https://www.tiktok.com/embed/v2/${m[1]}` : null;
    }
    if (provider === "soundcloud") return `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}`;
    return null;
  } catch { return null; }
}

function Countdown({ targetAt, title, note }: { targetAt: string; title: string; note?: string }) {
  const [left, setLeft] = useState("");
  useEffect(() => {
    const tick = () => {
      const diff = Math.max(0, new Date(targetAt).getTime() - Date.now());
      const d = Math.floor(diff / 86400000), h = Math.floor(diff / 3600000) % 24, m = Math.floor(diff / 60000) % 60, s = Math.floor(diff / 1000) % 60;
      setLeft(`${d} ngày ${h} giờ ${m} phút ${s} giây`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [targetAt]);
  return <div className="rounded-2xl bg-black/5 p-4 text-center"><p className="text-sm font-semibold">{title}</p><p className="mt-1 text-lg font-bold tabular-nums">{left}</p>{note ? <p className="mt-1 text-sm opacity-70">{note}</p> : null}</div>;
}

function SubscribeForm({ profileId, title, description, collectPhone, buttonText }: { profileId?: string; title: string; description?: string; collectPhone?: boolean; buttonText?: string }) {
  const [email, setEmail] = useState(""); const [phone, setPhone] = useState(""); const [msg, setMsg] = useState("");
  return (
    <form className="rounded-2xl bg-black/5 p-4" onSubmit={async (e) => {
      e.preventDefault();
      const r = await fetch("/api/subscribers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ profileId, email, phone }) });
      setMsg(r.ok ? "Cảm ơn bạn đã đăng ký!" : "Email chưa hợp lệ, thử lại nhé.");
    }}>
      <p className="font-bold">{title}</p>
      {description && <p className="mt-1 text-sm opacity-70">{description}</p>}
      <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email của bạn" className="mt-3 w-full rounded-xl border bg-white px-3 py-2.5 text-neutral-900" />
      {collectPhone && <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Số điện thoại (tùy chọn)" className="mt-2 w-full rounded-xl border bg-white px-3 py-2.5 text-neutral-900" />}
      <button className="mt-3 w-full rounded-xl bg-[#4E8A9B] py-2.5 font-semibold text-white transition hover:bg-[#3E7282]">{buttonText ?? "Đăng ký"}</button>
      {msg && <p className="mt-2 text-sm">{msg}</p>}
    </form>
  );
}

export default function BlockRenderer({ block, theme, authorBank = null }: { block: BlockDTO; theme: ThemeToken; authorBank?: BankConfig | null }) {
  const { soundOn } = useEffects();
  const c = block.config as Record<string, string | number | boolean | string[] | Array<{ q: string; a: string }> | Array<{ name: string; price: string; desc?: string }> | undefined>;
  const linkCls = linkStyleClass(theme);
  const click = (href: string, effectOverride?: ClickEffectId) => (e: React.MouseEvent<HTMLAnchorElement>) => handleEffectClick(e, theme, soundOn, href, effectOverride);
  const str = (k: string): string => (typeof c[k] === "string" ? (c[k] as string) : "");
  const [btnHovered, setBtnHovered] = useState(false);
  // Màu hover riêng (btnHoverBg/btnHoverText): inline background/color thắng
  // mọi rule class :hover nên đổi style bằng state khi di chuột qua; rời chuột
  // thì về style gốc. Chỉ gắn handler khi block có đặt màu hover riêng.
  const btnHover = (btn: ReturnType<typeof buttonStyle>) => {
    const active = btnHovered && (btn.hoverBg || btn.hoverText);
    return {
      style: active
        ? { ...btn.style, ...(btn.hoverBg ? { background: btn.hoverBg, backgroundImage: "none" } : {}), ...(btn.hoverText ? { color: btn.hoverText } : {}) }
        : btn.style,
      props: btn.hoverBg || btn.hoverText
        ? { onMouseEnter: () => setBtnHovered(true), onMouseLeave: () => setBtnHovered(false) }
        : {},
    };
  };

  switch (block.type) {
    case "link": {
      // Màu riêng / badge / icon từng link (tùy chọn trong dashboard).
      const btn = buttonStyle(c);
      const bh = btnHover(btn);
      const style: React.CSSProperties = {};
      if (typeof c.color === "string" && c.color) { style.background = c.color; style.borderColor = c.color; }
      // Tuỳ chỉnh nút (btn*) thắng màu riêng khi xung đột (vd btnBg=outline
      // thì nền trong suốt thay vì nền màu) — vì vậy merge sau.
      Object.assign(style, bh.style);
      // Hiệu ứng riêng của block thắng hiệu ứng của theme (field effect, nếu hợp lệ).
      const eff = (CLICK_EFFECTS as readonly string[]).includes(str("effect")) ? (str("effect") as ClickEffectId) : undefined;
      // Hiệu ứng động lặp khi chờ (field anim): block cũ không có thì tắt.
      // Áp class trực tiếp lên <a>: animation vào trang áp lên wrapper div ngoài
      // (PublicProfile) nên không xung đột; hiệu ứng click "scale" được xử lý
      // riêng trong Effects.tsx (tắt tạm animation lúc bấm).
      const anim = (LINK_ANIMS as readonly string[]).includes(str("anim")) && str("anim") !== "none" ? str("anim") : "";
      return (
        <a href={`/r/${block.id}`} onClick={click(`/r/${block.id}`, eff)} className={`${linkCls}${anim ? ` lb-anim-${anim}` : ""}${btn.cls ? ` ${btn.cls}` : ""} relative`} target="_blank" rel="noopener noreferrer" style={style} {...bh.props}>
          {str("icon") && !btn.hideIcon && !btn.iconRight ? <span aria-hidden style={btn.iconSize ? { fontSize: btn.iconSize } : undefined}>{str("icon")}</span> : null}
          {str("thumbnailUrl") ? <img src={str("thumbnailUrl")} alt="" className="h-7 w-7 rounded-full object-cover" /> : null}
          <span className="truncate">{str("title") || "Liên kết"}</span>
          {str("icon") && !btn.hideIcon && btn.iconRight ? <span aria-hidden style={btn.iconSize ? { fontSize: btn.iconSize } : undefined}>{str("icon")}</span> : null}
          {str("badge") && BADGE_STYLE[str("badge")] ? <span className={`absolute -top-2 right-3 rounded-full px-2 py-0.5 text-[10px] font-bold ${BADGE_STYLE[str("badge")]}`}>{str("badge")}</span> : null}
        </a>
      );
    }
    case "card": {
      const overlay = str("imgOverlay");
      // Lớp phủ gradient chỉ có nghĩa khi có ảnh: chữ đè lên ảnh, nền tối dần
      // ở dưới cho dễ đọc. Không ảnh thì giữ bố cục cũ (chữ nằm dưới ảnh).
      const hasOverlay = (overlay === "light" || overlay === "strong") && Boolean(str("imageUrl"));
      const cardInner = hasOverlay ? (
        <a href={`/r/${block.id}`} onClick={click(`/r/${block.id}`)} target="_blank" rel="noopener noreferrer" className="relative block overflow-hidden rounded-2xl text-white shadow-sm">
          <EffectImage src={str("imageUrl")} alt="" config={c} imgClassName="h-full w-full object-cover" overlay={overlay} />
          <div className="absolute inset-x-0 bottom-0 p-4">
            <p className="font-bold drop-shadow">{str("title")}</p>
            {c.subtitle ? <p className="text-sm opacity-90 drop-shadow">{String(c.subtitle)}</p> : null}
            {c.price ? <span className="mt-1 inline-block rounded-full bg-black/40 px-3 py-1 text-sm font-bold">{String(c.price)}</span> : null}
          </div>
        </a>
      ) : (
        <a href={`/r/${block.id}`} onClick={click(`/r/${block.id}`)} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-2xl bg-white/80 text-neutral-900 shadow-sm">
          {str("imageUrl") ? <EffectImage src={str("imageUrl")} alt="" config={c} imgClassName="h-36 w-full object-cover" /> : null}
          <div className="flex items-center justify-between p-4">
            <div><p className="font-bold">{str("title")}</p>{c.subtitle ? <p className="text-sm opacity-60">{String(c.subtitle)}</p> : null}</div>
            {c.price ? <span className="rounded-full bg-black/5 px-3 py-1 text-sm font-bold">{String(c.price)}</span> : null}
          </div>
        </a>
      );
      const reveal = str("imgReveal");
      return reveal && reveal !== "none" ? <ImgReveal variant={reveal}>{cardInner}</ImgReveal> : cardInner;
    }
    case "social": {
      const platform = str("platform");
      return <a href={`/r/${block.id}`} onClick={click(`/r/${block.id}`)} target="_blank" rel="noopener noreferrer" aria-label={platform}
        className="flex h-11 w-11 items-center justify-center rounded-full border text-sm font-bold"
        style={{ borderColor: "var(--lb-muted)", color: "var(--lb-text)" }}>{SOCIAL_LABEL[platform] ?? platform.slice(0, 2).toUpperCase()}</a>;
    }
    case "divider": {
      const label = str("label");
      // Kiểu riêng của block thắng kiểu chung của theme; block cũ không có style
      // thì fallback về theme (theme dùng "line" thay cho "solid").
      const raw = str("style");
      const style = ["solid", "dashed", "dotted", "double", "dots", "stars", "label"].includes(raw)
        ? raw
        : theme.divider.style === "line" ? "solid"
        : theme.divider.style === "dashed" ? "dashed"
        : theme.divider.style === "dots" ? "dots"
        : theme.divider.style === "label" ? "label" : "solid";
      if (style === "dots") return <div className="py-1 text-center tracking-[0.5em] opacity-60">•••</div>;
      if (style === "stars") return <div className="py-1 text-center tracking-[0.5em] opacity-60">✦ ✦ ✦</div>;
      if (style === "label" && label) return <div className="flex items-center gap-3 py-1"><span className="h-px flex-1 bg-current opacity-30" /><span className="text-xs font-bold uppercase tracking-widest opacity-70">{label}</span><span className="h-px flex-1 bg-current opacity-30" /></div>;
      if (style === "dashed") return <hr className="my-1 border-t-2 border-dashed opacity-30" />;
      if (style === "dotted") return <hr className="my-1 border-t-2 border-dotted opacity-30" />;
      if (style === "double") return <hr className="my-1 border-t-4 opacity-30" style={{ borderTopStyle: "double" }} />;
      return <hr className="my-1 border-t opacity-30" style={{ borderTopStyle: "solid" }} />;
    }
    case "text": return <p className="whitespace-pre-wrap rounded-2xl bg-black/5 p-4 text-[15px] leading-relaxed">{str("content")}</p>;
    case "map": {
      const maps = str("mapsUrl") || `https://www.google.com/maps/search/${encodeURIComponent(str("address"))}`;
      return <a href={maps} target="_blank" rel="noopener noreferrer" className="block rounded-2xl bg-black/5 p-4">
        <p className="font-bold">{str("address")}</p>{str("openHours") ? <p className="mt-1 text-sm opacity-70">Mở {str("openHours")}</p> : null}
        <p className="mt-2 text-sm font-semibold text-[#3E7282] underline">Chỉ đường →</p></a>;
    }
    case "embed": {
      const src = embedUrl(str("provider"), str("url"));
      if (!src) return null;
      return <iframe src={src} title="Nhúng" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="aspect-video w-full rounded-2xl" />;
    }
    case "form":
      return <SubscribeForm profileId={block.profileId} title={str("title") || "Nhận tin mới"} description={str("description") || undefined} collectPhone={Boolean(c.collectPhone)} buttonText={str("buttonText") || undefined} />;
    case "tip": {
      // Nút ủng hộ luôn về NHÀ PHÁT TRIỂN (authorBank từ env BANK_*) — bankInfo/qrUrl
      // cũ của block (nếu có trong DB) không dùng nữa. Tiêu đề/mô tả vẫn là của chủ trang.
      const desc = str("description");
      const btn = buttonStyle(c);
      const bh = btnHover(btn);
      return (
        <div className="space-y-2">
          {desc ? <p className="text-sm opacity-70">{desc}</p> : null}
          <div {...bh.props}>
            <SupportButton bank={authorBank} profileId={block.profileId} label={str("title") || "Ủng hộ"} variant="button" className={`${btn.cls}${btn.iconRight ? " flex-row-reverse" : ""}`} style={bh.style} hideIcon={btn.hideIcon} iconSize={btn.iconSize} />
          </div>
        </div>
      );
    }
    case "chat": {
      const icons: Record<string, string> = { zalo: "Zalo", whatsapp: "WhatsApp", telegram: "Telegram", messenger: "Messenger", phone: "Gọi điện" };
      // Màu mặc định theo nền tảng — tuỳ chỉnh nút (btn*) ghi đè khi được đặt
      // (gradient lấy màu nền tảng làm màu 1, outline bỏ nền giữ viền/chữ màu
      // nền tảng). Không đặt gì thì giữ nguyên màu nền tảng như cũ.
      const platformColor = CHAT_PLATFORM_COLORS[str("platform")];
      const btn = buttonStyle(c, platformColor);
      const bh = btnHover(btn);
      const style: React.CSSProperties = {};
      if (platformColor) { style.background = platformColor; style.borderColor = platformColor; style.color = "#fff"; }
      Object.assign(style, bh.style);
      const platform = btn.hideIcon ? null : <span style={btn.iconSize ? { fontSize: btn.iconSize } : undefined}>{icons[str("platform")] ?? "Chat"}</span>;
      const label = <span>{str("label")}</span>;
      return <a href={`/r/${block.id}`} onClick={click(`/r/${block.id}`)} target="_blank" rel="noopener noreferrer" className={`${linkCls}${btn.cls ? ` ${btn.cls}` : ""}`} style={style} {...bh.props}>{btn.iconRight ? <>{label}{platform}</> : <>{platform}{label}</>}</a>;
    }
    case "countdown": return <Countdown targetAt={str("targetAt")} title={str("title") || "Đếm ngược"} note={str("note") || undefined} />;
    case "image": {
      const img = (
        <ImgReveal variant={str("imgReveal")}>
          <EffectImage src={str("imageUrl")} alt={str("caption")} config={c} className="rounded-2xl" imgClassName="w-full object-cover" />
        </ImgReveal>
      );
      return <figure>{str("url") ? <a href={`/r/${block.id}`} onClick={click(`/r/${block.id}`)} target="_blank" rel="noopener noreferrer">{img}</a> : img}{str("caption") ? <figcaption className="mt-2 text-center text-sm opacity-70">{str("caption")}</figcaption> : null}</figure>;
    }
    case "faq": {
      const items = Array.isArray(c.items) ? (c.items as Array<{ q: string; a: string }>) : [];
      return <div className="space-y-2">{items.map((it, i) => (
        <details key={i} className="rounded-2xl bg-black/5 p-4"><summary className="cursor-pointer font-semibold">{it.q}</summary><p className="mt-2 text-sm leading-relaxed opacity-80">{it.a}</p></details>))}</div>;
    }
    case "gallery": {
      const images = Array.isArray(c.images) ? (c.images as string[]) : [];
      return <div>
        <div className="grid grid-cols-3 gap-2">{images.map((src, i) => (
          <ImgReveal key={i} variant={str("imgReveal")}>
            <EffectImage src={src} alt="" config={c} className="rounded-xl" imgClassName="aspect-square w-full object-cover" />
          </ImgReveal>
        ))}</div>
        {str("caption") ? <p className="mt-2 text-center text-sm opacity-70">{str("caption")}</p> : null}
      </div>;
    }
    case "video": {
      const v = str("videoUrl");
      if (v.includes("youtube.com") || v.includes("youtu.be")) {
        const src = embedUrl("youtube", v);
        return src ? <iframe src={src} title={str("title") || "Video"} loading="lazy" allowFullScreen className="aspect-video w-full rounded-2xl" /> : null;
      }
      return <video src={v} controls preload="metadata" className="w-full rounded-2xl" />;
    }
    case "audio":
      return <div className="rounded-2xl bg-black/5 p-4"><p className="mb-2 text-sm font-semibold">{str("title") || "Audio"}</p><audio src={str("audioUrl")} controls preload="none" className="w-full" /></div>;
    case "schedule":
      return <div className="rounded-2xl bg-black/5 p-4"><p className="font-bold">{str("title")}</p>{str("days") ? <p className="mt-1 whitespace-pre-wrap text-sm opacity-80">{str("days")}</p> : null}{str("note") ? <p className="mt-1 text-sm opacity-60">{str("note")}</p> : null}</div>;
    case "testimonial":
      return <blockquote className="rounded-2xl bg-black/5 p-4"><p className="text-[15px] italic leading-relaxed">“{str("quote")}”</p>{str("author") ? <footer className="mt-2 text-sm font-semibold">— {str("author")}{str("role") ? <span className="font-normal opacity-60">, {str("role")}</span> : null}</footer> : null}</blockquote>;
    case "price": {
      const items = Array.isArray(c.items) ? (c.items as Array<{ name: string; price: string; desc?: string }>) : [];
      return <div className="space-y-2 rounded-2xl bg-black/5 p-4">{items.map((it, i) => (
        <div key={i} className="flex items-baseline justify-between gap-3 border-b border-black/10 pb-2 last:border-0 last:pb-0">
          <div><p className="font-semibold">{it.name}</p>{it.desc ? <p className="text-sm opacity-60">{it.desc}</p> : null}</div>
          <span className="shrink-0 font-bold">{it.price}</span>
        </div>))}</div>;
    }
    case "file": {
      const btn = buttonStyle(c);
      const bh = btnHover(btn);
      const icon = btn.hideIcon ? null : <span aria-hidden style={btn.iconSize ? { fontSize: btn.iconSize } : undefined}>⬇</span>;
      return <a href={str("fileUrl")} download={str("fileName")} className={`${linkCls}${btn.cls ? ` ${btn.cls}` : ""}`} style={bh.style} {...bh.props}>{btn.iconRight ? null : icon}<span className="truncate">{str("fileName")}</span>{btn.iconRight ? icon : null}{str("fileSize") ? <span className="text-xs opacity-70">{str("fileSize")}</span> : null}</a>;
    }
    default: return null;
  }
}
