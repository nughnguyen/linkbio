"use client";
// Quản lý liên kết: thêm/sửa (bottom-sheet), kéo thả LinkList, optimistic update + autosave.
import { useState } from "react";
import dynamic from "next/dynamic";
import type { LinkItem } from "@/components/LinkList";
// dnd-kit sinh id aria-describedby bằng counter tăng dần → server và client
// lệch nhau (DndDescribedBy-13 vs -0) gây hydration mismatch. List chỉ tương
// tác bằng JS nên render client-only.
const LinkList = dynamic(() => import("@/components/LinkList"), { ssr: false });
import { BLOCK_TYPES, type BlockType } from "@/lib/validation";
import { siteHost } from "@/lib/utils";

type BlockRow = { id: string; type: string; config: Record<string, unknown>; isVisible: boolean; isPinned: boolean; clicks: number };

const TYPE_LABEL: Record<string, string> = {
  link: "Liên kết", card: "Thẻ (card)", social: "Mạng xã hội", divider: "Ngăn cách", text: "Đoạn văn",
  map: "Bản đồ", embed: "Nhúng video/nhạc", form: "Form thu email", tip: "Ủng hộ (tip)", chat: "Nút chat",
  countdown: "Đếm ngược", image: "Ảnh", faq: "FAQ",
  gallery: "Thư viện ảnh", video: "Video", audio: "Audio", schedule: "Lịch / giờ mở cửa",
  testimonial: "Đánh giá / testimonial", price: "Menu giá", file: "File tải xuống",
};

function titleOf(b: BlockRow): string {
  const c = b.config;
  return String(c.title ?? c.label ?? c.content ?? c.platform ?? c.address ?? b.type);
}
function subtitleOf(b: BlockRow): string {
  const c = b.config;
  return String(c.url ?? c.handle ?? c.address ?? c.provider ?? "");
}

export default function LinkManager({ initial, username }: { initial: BlockRow[]; username: string }) {
  const [items, setItems] = useState<BlockRow[]>(initial);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<BlockRow | null>(null);
  const [type, setType] = useState<BlockType>("link");
  const [title, setTitle] = useState(""); const [url, setUrl] = useState("");
  const [extra, setExtra] = useState("");
  const [startsAt, setStartsAt] = useState(""); const [endsAt, setEndsAt] = useState("");
  const [msg, setMsg] = useState("");

  const api = async (path: string, method: string, body?: unknown) => {
    const r = await fetch(path, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error ?? "Lỗi");
    return d;
  };

  const openAdd = () => { setEditing(null); setType("link"); setTitle(""); setUrl(""); setExtra(""); setStartsAt(""); setEndsAt(""); setFormOpen(true); };
  const openEdit = (it: LinkItem) => {
    const row = items.find((i) => i.id === it.id)!;
    setEditing(row); setType(row.type as BlockType);
    setTitle(titleOf(row)); setUrl(subtitleOf(row));
    setExtra(String(row.config.content ?? row.config.label ?? row.config.address ?? row.config.platform ?? ""));
    setStartsAt(""); setEndsAt(""); setFormOpen(true);
  };

  const buildConfig = (): Record<string, unknown> => {
    switch (type) {
      case "link": return { type, title, url };
      case "card": return { type, title, url, subtitle: extra };
      case "social": return { type, platform: extra || "instagram", handle: title, url };
      case "divider": return { type, label: title };
      case "text": return { type, content: title };
      case "map": return { type, address: title, openHours: extra };
      case "embed": return { type, provider: extra || "youtube", url };
      case "form": return { type, title, description: extra };
      case "tip": return { type, title, bankInfo: extra };
      case "chat": return { type, platform: extra || "zalo", label: title, url };
      case "countdown": return { type, title, targetAt: new Date(extra || Date.now() + 86400000).toISOString() };
      case "image": return { type, imageUrl: url, caption: title };
      case "faq": return { type, items: [{ q: title, a: extra }] };
      case "gallery": return { type, images: url.split(",").map((s) => s.trim()).filter(Boolean), caption: title };
      case "video": return { type, videoUrl: url, title };
      case "audio": return { type, audioUrl: url, title };
      case "schedule": return { type, title, days: extra, note: "" };
      case "testimonial": return { type, quote: title, author: extra };
      case "price": return { type, items: [{ name: title, price: extra }] };
      case "file": return { type, fileUrl: url, fileName: title, fileSize: extra };
      default: return { type, title, url };
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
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
      setFormOpen(false); setMsg("Đã lưu ✓"); setTimeout(() => setMsg(""), 2000);
    } catch (err) { setMsg(err instanceof Error ? err.message : "Lỗi khi lưu"); }
  };

  const toggle = async (id: string, v: boolean) => {
    setItems((xs) => xs.map((x) => (x.id === id ? { ...x, isVisible: v } : x))); // optimistic
    try { await api(`/api/blocks/${id}`, "PATCH", { isVisible: v }); } catch { setItems((xs) => xs.map((x) => (x.id === id ? { ...x, isVisible: !v } : x))); }
  };
  const remove = async (id: string) => {
    if (!confirm("Xóa block này?")) return;
    const prev = items;
    setItems((xs) => xs.filter((x) => x.id !== id));
    try { await api(`/api/blocks/${id}`, "DELETE"); } catch { setItems(prev); }
  };
  const reorder = async (ids: string[]) => {
    try { await api("/api/blocks/reorder", "POST", { ids }); } catch { /* giữ thứ tự local */ }
  };

  const listItems: LinkItem[] = items.map((b) => ({ id: b.id, type: b.type, title: titleOf(b), subtitle: subtitleOf(b), clicks: b.clicks, isVisible: b.isVisible, isPinned: b.isPinned }));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black">Liên kết</h1>
          <p className="text-sm font-semibold text-neutral-500">{siteHost()}/{username} — kéo thả để sắp xếp (mobile: nút ▲ ▼)</p>
        </div>
        <button onClick={openAdd} className="flex min-h-12 items-center rounded-full bg-[#4E8A9B] px-5 py-3 font-bold text-white shadow-sm transition hover:bg-[#3E7282]">+ Thêm liên kết</button>
      </div>
      {msg && <p className="text-sm font-semibold text-green-600">{msg}</p>}
      <LinkList initial={listItems} onReorder={reorder} onToggle={toggle} onEdit={openEdit} onDelete={remove} />
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-3 sm:items-center sm:p-4" onClick={() => setFormOpen(false)}>
          <form onSubmit={save} onClick={(e) => e.stopPropagation()} className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-neutral-200 bg-white p-5 shadow-2xl sm:p-6">
            <button type="button" onClick={() => setFormOpen(false)} aria-label="Đóng" className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-neutral-100 text-xl leading-none transition hover:bg-neutral-200">×</button>
            <h2 className="pr-12 text-lg font-bold">{editing ? "Sửa block" : "Thêm block mới"}</h2>
            <div className="mt-4 space-y-3">
              <label className="block text-sm font-semibold">Loại block
                <select value={type} onChange={(e) => setType(e.target.value as BlockType)} className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-3 outline-none focus:border-[#4E8A9B] focus:ring-2 focus:ring-[#4E8A9B]/20">
                  {BLOCK_TYPES.map((t) => <option key={t} value={t}>{TYPE_LABEL[t]}</option>)}
                </select>
              </label>
              <label className="block text-sm font-semibold">Tiêu đề / nội dung
                <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="vd: Kênh YouTube" className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-3 outline-none focus:border-[#4E8A9B] focus:ring-2 focus:ring-[#4E8A9B]/20" />
              </label>
              {["link", "card", "social", "embed", "chat", "image", "gallery", "video", "audio", "file"].includes(type) && (
                <label className="block text-sm font-semibold">URL
                  <input required value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-3 outline-none focus:border-[#4E8A9B] focus:ring-2 focus:ring-[#4E8A9B]/20" />
                </label>
              )}
              <label className="block text-sm font-semibold">Thông tin thêm {type === "social" ? "(nền tảng: instagram/tiktok/youtube/zalo...)" : type === "embed" ? "(youtube/spotify/tiktok)" : type === "countdown" ? "(ngày giờ đích, vd 2026-12-31T23:59)" : type === "tip" ? "(ngân hàng|số TK|tên — vd OCB|0123456789|NGUYEN VAN A)" : ""}
                <input value={extra} onChange={(e) => setExtra(e.target.value)} placeholder="Tùy loại block" className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-3 outline-none focus:border-[#4E8A9B] focus:ring-2 focus:ring-[#4E8A9B]/20" />
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block text-sm font-semibold">Hiện từ<input type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-3 outline-none focus:border-[#4E8A9B] focus:ring-2 focus:ring-[#4E8A9B]/20" /></label>
                <label className="block text-sm font-semibold">Ẩn sau<input type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-3 outline-none focus:border-[#4E8A9B] focus:ring-2 focus:ring-[#4E8A9B]/20" /></label>
              </div>
            </div>
            <div className="mt-5 flex gap-2">
              <button type="submit" className="flex-1 rounded-full bg-[#4E8A9B] py-3 font-bold text-white shadow-sm transition hover:bg-[#3E7282]">Lưu</button>
              <button type="button" onClick={() => setFormOpen(false)} className="rounded-full border border-neutral-200 bg-white px-6 py-3 font-bold shadow-sm transition hover:border-[#4E8A9B]/50 hover:text-[#3E7282]">Hủy</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
