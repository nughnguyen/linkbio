"use client";
// Dashboard nav: desktop sidebar trái + mobile bottom-nav 4 tab (theo RESEARCH.md §5).
// Footer sidebar: link "Ủng hộ nhà phát triển Linkbio" → zypage.com/gumballz (tác giả Linkbio).
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { AUTHOR_SUPPORT_URL } from "./SupportButton";
import { FavoritesSync } from "./FavoriteButton";
import { siteHost } from "@/lib/utils";

const TABS = [
  { href: "/dashboard/lien-ket", label: "Liên kết", icon: "🔗" },
  { href: "/dashboard/giao-dien", label: "Giao diện", icon: "🎨" },
  { href: "/dashboard/thong-ke", label: "Thống kê", icon: "📊" },
  { href: "/dashboard/cai-dat", label: "Cài đặt", icon: "⚙️" },
];

export default function DashboardNav({ username }: { username?: string }) {
  const pathname = usePathname();
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-neutral-200 bg-white p-4 text-neutral-900 lg:flex">
        <Link href="/dashboard/lien-ket" className="inline-block self-start text-2xl font-black tracking-tight">linkbio</Link>
        {username && <a href={`/${username}`} target="_blank" rel="noopener noreferrer" className="mb-4 mt-4 block rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm font-bold shadow-sm transition hover:border-[#4E8A9B]/50 hover:text-[#3E7282]">{siteHost()}/{username} ↗</a>}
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
          <a href={AUTHOR_SUPPORT_URL} target="_blank" rel="noopener noreferrer" className="block rounded-xl border border-neutral-200 bg-white px-4 py-3 font-bold shadow-sm transition hover:border-[#4E8A9B]/50 hover:text-[#3E7282]">♥ Ủng hộ nhà phát triển Linkbio</a>
          <p className="px-2 text-xs font-semibold text-neutral-400">Link trên trỏ tới trang của tác giả Linkbio.</p>
          <button onClick={() => void signOut({ callbackUrl: "/" })} className="block px-4 py-2 font-bold text-neutral-500 hover:text-neutral-900">Đăng xuất</button>
        </div>
      </aside>
      {/* Mobile bottom-nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-neutral-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        {TABS.map((t) => (
          <Link key={t.href} href={t.href} className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-bold ${pathname.startsWith(t.href) ? "bg-[#EAF3F5] text-[#3E7282]" : "text-neutral-500"}`}>
            <span className="text-lg leading-none">{t.icon}</span>{t.label}
          </Link>
        ))}
      </nav>
      {/* Mobile top bar */}
      <div className="flex items-center justify-between border-b border-neutral-200 bg-white px-4 py-3 lg:hidden">
        <span className="text-xl font-black tracking-tight">linkbio</span>
        <div className="flex gap-2">
          {username && <a href={`/${username}`} target="_blank" rel="noopener noreferrer" className="rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-bold shadow-sm">Xem trang ↗</a>}
          <a href={AUTHOR_SUPPORT_URL} target="_blank" rel="noopener noreferrer" className="rounded-full bg-[#4E8A9B] px-3 py-1.5 text-xs font-bold text-white shadow-sm">♥ Ủng hộ</a>
        </div>
      </div>
    </>
  );
}
