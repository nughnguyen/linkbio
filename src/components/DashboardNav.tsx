"use client";
// Dashboard nav: desktop sidebar trái + mobile bottom-nav 4 tab (theo RESEARCH.md §5).
// Nút "Ủng hộ" mở popup VietQR ủng hộ tác giả (AuthorSupport), không link ra ngoài.
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import AuthorSupport from "./AuthorSupport";
import { FavoritesSync } from "./FavoriteButton";
import { siteHost } from "@/lib/utils";

const TABS = [
  { href: "/dashboard/lien-ket", label: "Liên kết", icon: "🔗" },
  { href: "/dashboard/giao-dien", label: "Giao diện", icon: "🎨" },
  { href: "/dashboard/thong-ke", label: "Thống kê", icon: "📊" },
  { href: "/dashboard/cai-dat", label: "Cài đặt", icon: "⚙️" },
];

function ProfileCard({ username }: { username: string }) {
  const [copied, setCopied] = useState(false);
  const fullUrl = `https://${siteHost()}/${username}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(fullUrl); } catch { /* clipboard không khả dụng */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className="mb-4 mt-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-3">
      <p className="text-[11px] font-bold uppercase tracking-wide text-neutral-400">Trang của bạn</p>
      <a href={`/${username}`} target="_blank" rel="noopener noreferrer" className="mt-1 flex items-center gap-1.5 text-sm font-bold text-neutral-900 hover:text-[#3E7282]">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#4E8A9B] text-xs font-black text-white">{username.slice(0, 1).toUpperCase()}</span>
        <span className="min-w-0 truncate">/{username}</span>
        <span className="shrink-0 text-neutral-400">↗</span>
      </a>
      <button onClick={copy} className="mt-2 flex min-h-11 w-full items-center justify-center rounded-full border border-neutral-200 bg-white px-3 py-2 text-xs font-bold text-neutral-600 shadow-sm transition hover:border-[#4E8A9B]/50 hover:text-[#3E7282]">
        {copied ? "Đã sao chép ✓" : "Sao chép link trang"}
      </button>
    </div>
  );
}

export default function DashboardNav({ username }: { username?: string }) {
  const pathname = usePathname();
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-neutral-200 bg-white p-4 text-neutral-900 lg:flex">
        <Link href="/dashboard/lien-ket" className="inline-block self-start text-2xl font-black tracking-tight">GumballZ <span className="text-[#4E8A9B]">Bio</span></Link>
        {username && <ProfileCard username={username} />}
        <nav className="flex flex-col gap-1.5">
          {TABS.map((t) => (
            <Link key={t.href} href={t.href} className={`rounded-xl px-4 py-3 font-bold transition ${pathname.startsWith(t.href) ? "bg-[#EAF3F5] text-[#3E7282] ring-1 ring-[#4E8A9B]/30" : "text-neutral-600 hover:bg-neutral-100"}`}>
              {t.icon} {t.label}
            </Link>
          ))}
          <Link href="/dashboard/yeu-thich" className={`rounded-xl px-4 py-3 font-bold transition ${pathname.startsWith("/dashboard/yeu-thich") ? "bg-[#EAF3F5] text-[#3E7282] ring-1 ring-[#4E8A9B]/30" : "text-neutral-600 hover:bg-neutral-100"}`}>♥ Yêu thích</Link>
          <Link href="/cong-dong" className="rounded-xl px-4 py-3 font-bold text-neutral-600 transition hover:bg-neutral-100">🌍 Cộng đồng</Link>
        </nav>
        <FavoritesSync />
        <div className="mt-auto space-y-2 text-sm">
          <AuthorSupport label="♥ Ủng hộ nhà phát triển GumballZ Bio" className="block w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-left font-bold shadow-sm transition hover:border-[#4E8A9B]/50 hover:text-[#3E7282]" />
          <button onClick={() => void signOut({ callbackUrl: "/" })} className="block px-4 py-2 font-bold text-neutral-500 hover:text-neutral-900">Đăng xuất</button>
        </div>
      </aside>
      {/* Mobile bottom-nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-neutral-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        {TABS.map((t) => (
          <Link key={t.href} href={t.href} className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 py-2.5 text-[11px] font-bold ${pathname.startsWith(t.href) ? "bg-[#EAF3F5] text-[#3E7282]" : "text-neutral-500"}`}>
            <span className="text-xl leading-none">{t.icon}</span>{t.label}
          </Link>
        ))}
      </nav>
      {/* Mobile top bar */}
      <div className="flex items-center justify-between gap-2 border-b border-neutral-200 bg-white px-4 py-3 lg:hidden">
        <span className="shrink-0 text-xl font-black tracking-tight">GumballZ <span className="text-[#4E8A9B]">Bio</span></span>
        <div className="flex gap-2">
          {username && <a href={`/${username}`} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center whitespace-nowrap rounded-full border border-neutral-200 bg-white px-3 py-2 text-xs font-bold shadow-sm">Xem trang ↗</a>}
          <AuthorSupport label="♥ Ủng hộ" className="flex min-h-11 items-center whitespace-nowrap rounded-full bg-[#4E8A9B] px-3 py-2 text-xs font-bold text-white shadow-sm" />
        </div>
      </div>
    </>
  );
}
