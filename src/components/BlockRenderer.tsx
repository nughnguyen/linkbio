// Render mọi loại block theo theme token (không hard-code theo preset).
// Link bấm: hiệu ứng click + âm thanh (theo token) rồi mới qua /r/{blockId}.
"use client";
import { useEffect, useState } from "react";
import type { ThemeToken } from "@/lib/theme";
import { linkStyleClass } from "@/lib/theme";
import SupportButton from "@/components/SupportButton";
import { handleEffectClick, useEffects } from "@/components/Effects";
import type { SupportConfig } from "@/lib/validation";

export type BlockDTO = { id: string; type: string; config: Record<string, unknown>; profileId?: string };

const SOCIAL_LABEL: Record<string, string> = {
  instagram: "IG", tiktok: "TT", youtube: "YT", facebook: "FB", x: "X",
  zalo: "Zalo", whatsapp: "WA", telegram: "TG", messenger: "MS", linkedin: "in", github: "GH", spotify: "SP",
};

const BADGE_STYLE: Record<string, string> = {
  "Mới": "bg-green-500 text-white",
  "Hot": "bg-red-500 text-white",
  "Giảm giá": "bg-amber-500 text-white",
};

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

function Countdown({ targetAt, title }: { targetAt: string; title: string }) {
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
  return <div className="rounded-2xl bg-black/5 p-4 text-center"><p className="text-sm font-semibold">{title}</p><p className="mt-1 text-lg font-bold tabular-nums">{left}</p></div>;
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

export default function BlockRenderer({ block, theme, username }: { block: BlockDTO; theme: ThemeToken; username: string }) {
  const { soundOn } = useEffects();
  const c = block.config as Record<string, string | number | boolean | string[] | Array<{ q: string; a: string }> | Array<{ name: string; price: string; desc?: string }> | undefined>;
  const linkCls = linkStyleClass(theme);
  const click = (href: string) => (e: React.MouseEvent<HTMLAnchorElement>) => handleEffectClick(e, theme, soundOn, href);
  const str = (k: string): string => (typeof c[k] === "string" ? (c[k] as string) : "");

  switch (block.type) {
    case "link": {
      // Màu riêng / badge / icon từng link (tùy chọn trong dashboard).
      const style: React.CSSProperties = {};
      if (typeof c.color === "string" && c.color) { style.background = c.color; style.borderColor = c.color; }
      return (
        <a href={`/r/${block.id}`} onClick={click(`/r/${block.id}`)} className={`${linkCls} relative`} target="_blank" rel="noopener noreferrer" style={style}>
          {str("icon") ? <span aria-hidden>{str("icon")}</span> : null}
          {str("thumbnailUrl") ? <img src={str("thumbnailUrl")} alt="" className="h-7 w-7 rounded-full object-cover" /> : null}
          <span className="truncate">{str("title") || "Liên kết"}</span>
          {str("badge") && BADGE_STYLE[str("badge")] ? <span className={`absolute -top-2 right-3 rounded-full px-2 py-0.5 text-[10px] font-bold ${BADGE_STYLE[str("badge")]}`}>{str("badge")}</span> : null}
        </a>
      );
    }
    case "card":
      return <a href={`/r/${block.id}`} onClick={click(`/r/${block.id}`)} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-2xl bg-white/80 text-neutral-900 shadow-sm">
        {str("imageUrl") ? <img src={str("imageUrl")} alt="" className="h-36 w-full object-cover" /> : null}
        <div className="flex items-center justify-between p-4">
          <div><p className="font-bold">{str("title")}</p>{c.subtitle ? <p className="text-sm opacity-60">{String(c.subtitle)}</p> : null}</div>
          {c.price ? <span className="rounded-full bg-black/5 px-3 py-1 text-sm font-bold">{String(c.price)}</span> : null}
        </div>
      </a>;
    case "social": {
      const platform = str("platform");
      return <a href={`/r/${block.id}`} onClick={click(`/r/${block.id}`)} target="_blank" rel="noopener noreferrer" aria-label={platform}
        className="flex h-11 w-11 items-center justify-center rounded-full border text-sm font-bold"
        style={{ borderColor: "var(--lb-muted)", color: "var(--lb-text)" }}>{SOCIAL_LABEL[platform] ?? platform.slice(0, 2).toUpperCase()}</a>;
    }
    case "divider": {
      const label = str("label");
      const style = theme.divider.style;
      if (style === "dots") return <div className="py-1 text-center tracking-[0.5em] opacity-60">•••</div>;
      if (style === "label" && label) return <div className="flex items-center gap-3 py-1"><span className="h-px flex-1 bg-current opacity-30" /><span className="text-xs font-bold uppercase tracking-widest opacity-70">{label}</span><span className="h-px flex-1 bg-current opacity-30" /></div>;
      return <hr className="my-1 border-t opacity-30" style={{ borderTopStyle: style === "dashed" ? "dashed" : "solid" }} />;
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
      const cfg: SupportConfig = { enabled: true, bank: "", accountNumber: "", accountName: "", momo: "", vietQrUrl: str("qrUrl"), note: str("description") || undefined };
      if (str("bankInfo")) { const [bank, num, name] = str("bankInfo").split("|"); cfg.bank = bank; cfg.accountNumber = num; cfg.accountName = name; }
      return <SupportButton config={cfg} username={username} profileId={block.profileId} label={str("title") || "Ủng hộ"} variant="button" />;
    }
    case "chat": {
      const icons: Record<string, string> = { zalo: "Zalo", whatsapp: "WhatsApp", telegram: "Telegram", messenger: "Messenger", phone: "Gọi điện" };
      return <a href={`/r/${block.id}`} onClick={click(`/r/${block.id}`)} target="_blank" rel="noopener noreferrer" className={linkCls}><span>{icons[str("platform")] ?? "Chat"}</span><span>{str("label")}</span></a>;
    }
    case "countdown": return <Countdown targetAt={str("targetAt")} title={str("title") || "Đếm ngược"} />;
    case "image": {
      const img = <img src={str("imageUrl")} alt={str("caption")} className="w-full rounded-2xl object-cover" loading="lazy" />;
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
        <div className="grid grid-cols-3 gap-2">{images.map((src, i) => <img key={i} src={src} alt="" loading="lazy" className="aspect-square w-full rounded-xl object-cover" />)}</div>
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
    case "file":
      return <a href={str("fileUrl")} download={str("fileName")} className={`${linkCls}`}><span>⬇</span><span className="truncate">{str("fileName")}</span>{str("fileSize") ? <span className="text-xs opacity-70">{str("fileSize")}</span> : null}</a>;
    default: return null;
  }
}
