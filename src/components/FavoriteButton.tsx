"use client";
// Nút tim Yêu thích: optimistic (bấm đổi ngay, lỗi hoàn lại). Chưa đăng nhập → lưu tạm localStorage
// + nhắc đăng nhập; sau khi đăng nhập, FavoritesSync đồng bộ 1 lần lên DB.
import { useEffect, useState } from "react";
import Link from "next/link";

const LS_KEY = "linkbio_favs";

export function FavoritesSync() {
  // Chạy 1 lần sau khi đăng nhập (đặt trong dashboard layout): đồng bộ tim localStorage lên DB.
  useEffect(() => {
    const raw = window.localStorage.getItem(LS_KEY);
    if (!raw) return;
    try {
      const ids = JSON.parse(raw) as string[];
      if (Array.isArray(ids) && ids.length > 0) {
        fetch("/api/favorites", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sync: true, ids }) })
          .then(() => window.localStorage.removeItem(LS_KEY)).catch(() => {});
      }
    } catch { /* bỏ qua */ }
  }, []);
  return null;
}

export default function FavoriteButton({ profileId, initialLiked, initialCount, loggedIn }: {
  profileId: string; initialLiked: boolean; initialCount: number; loggedIn: boolean;
}) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [hint, setHint] = useState(false);

  const toggle = async () => {
    const next = !liked;
    setLiked(next);
    setCount((c) => c + (next ? 1 : -1));
    if (!loggedIn) {
      try {
        const ids = JSON.parse(localStorage.getItem(LS_KEY) ?? "[]") as string[];
        const updated = next ? [...new Set([...ids, profileId])] : ids.filter((id) => id !== profileId);
        localStorage.setItem(LS_KEY, JSON.stringify(updated));
      } catch { /* bỏ qua */ }
      setHint(true);
      return;
    }
    try {
      const r = await fetch("/api/favorites", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ profileId }) });
      if (!r.ok) throw new Error();
    } catch {
      setLiked(!next);
      setCount((c) => c + (next ? -1 : 1));
    }
  };

  return (
    <span className="relative inline-flex items-center gap-1.5">
      <button type="button" onClick={toggle} aria-pressed={liked} aria-label={liked ? "Bỏ yêu thích" : "Yêu thích mẫu này"}
        className={`flex min-h-11 items-center gap-1 rounded-full px-3.5 py-2.5 text-sm font-semibold backdrop-blur transition ${liked ? "bg-[#4E8A9B] text-white" : "bg-black/10 hover:bg-black/20"}`}>
        {liked ? "♥" : "♡"} {count}
      </button>
      {hint && <span className="absolute left-0 top-full z-10 mt-1 w-56 rounded-xl bg-white p-2 text-xs text-neutral-700 shadow-lg">
        Đã lưu tạm trên trình duyệt — <Link href="/dang-nhap" className="font-semibold text-[#3E7282] underline">đăng nhập</Link> để lưu lâu dài.
      </span>}
    </span>
  );
}
