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

export default function FavoriteButton({ profileId, initialLiked, initialCount, loggedIn, size }: {
  profileId: string; initialLiked: boolean; initialCount: number; loggedIn: boolean;
  // size="sm": cỡ nhỏ (mm-btn-sm) để vừa hàng 4 nút trên trang công khai; mặc định
  // giữ nguyên (trang Cộng đồng dùng mặc định, không đổi).
  size?: "sm" | "xs";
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
        className={`mm-btn gap-1 ${size === "xs" ? "mm-btn-xs" : size === "sm" ? "mm-btn-sm" : "px-3.5 py-2.5 text-sm"} ${liked ? "mm-btn-pink" : "mm-btn-white"}`}>
        {liked ? "♥" : "♡"} {count}
      </button>
      {hint && <span className="mm-card mm-card-sm absolute left-0 top-full z-10 mt-1 w-56 p-2 text-xs font-semibold">
        Đã lưu tạm trên trình duyệt — <Link href="/dang-nhap" className="font-bold text-[#D6336C] underline">đăng nhập</Link> để lưu lâu dài.
      </span>}
    </span>
  );
}
