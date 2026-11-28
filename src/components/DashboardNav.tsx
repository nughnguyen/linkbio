"use client";
// Dashboard nav: desktop sidebar trái + mobile bottom-nav 4 tab (theo RESEARCH.md §5).
// Footer sidebar: link "Ủng hộ nhà phát triển Linkbio" → zypage.com/gumballz (tác giả Linkbio).
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { AUTHOR_SUPPORT_URL } from "./SupportButton";
import { FavoritesSync } from "./FavoriteButton";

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
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col bg-neutral-950 p-4 text-white lg:flex">
        <Link href="/dashboard/lien-ket" className="px-2 py-2 text-2xl font-extrabold">linkbio</Link>
        {username && <a href={`/${username}`} target="_blank" rel="noopener noreferrer" className="mb-4 rounded-full bg-white/10 px-3 py-2 text-sm hover:bg-white/20">linkbio.vn/{username} ↗</a>}
        <nav className="flex flex-col gap-1">
          {TABS.map((t) => (
            <Link key={t.href} href={t.href} className={`rounded-xl px-4 py-3 font-semibold ${pathname.startsWith(t.href) ? "bg-violet-600" : "hover:bg-white/10"}`}>
              {t.icon} {t.label}
            </Link>
          ))}
          <Link href="/dashboard/yeu-thich" className={`rounded-xl px-4 py-3 font-semibold ${pathname.startsWith("/dashboard/yeu-thich") ? "bg-violet-600" : "hover:bg-white/10"}`}>♥ Yêu thích</Link>
          <Link href="/cong-dong" className="rounded-xl px-4 py-3 font-semibold hover:bg-white/10">🌍 Cộng đồng</Link>
        </nav>
        <FavoritesSync />
        <div className="mt-auto space-y-2 text-sm">
          <a href={AUTHOR_SUPPORT_URL} target="_blank" rel="noopener noreferrer" className="block rounded-xl bg-white/10 px-4 py-3 font-semibold hover:bg-white/20">♥ Ủng hộ nhà phát triển Linkbio</a>
          <p className="px-2 text-xs text-white/50">Link trên trỏ tới trang của tác giả Linkbio.</p>
          <button onClick={() => void signOut({ callbackUrl: "/" })} className="block px-4 py-2 text-white/70 hover:text-white">Đăng xuất</button>
        </div>
      </aside>
      {/* Mobile bottom-nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        {TABS.map((t) => (
          <Link key={t.href} href={t.href} className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold ${pathname.startsWith(t.href) ? "text-violet-600" : "text-neutral-500"}`}>
            <span className="text-lg leading-none">{t.icon}</span>{t.label}
          </Link>
        ))}
      </nav>
      {/* Mobile top bar */}
      <div className="flex items-center justify-between border-b bg-white px-4 py-3 lg:hidden">
        <span className="text-xl font-extrabold">linkbio</span>
        <div className="flex gap-2">
          {username && <a href={`/${username}`} target="_blank" rel="noopener noreferrer" className="rounded-full bg-neutral-100 px-3 py-1.5 text-xs font-semibold">Xem trang ↗</a>}
          <a href={AUTHOR_SUPPORT_URL} target="_blank" rel="noopener noreferrer" className="rounded-full bg-pink-100 px-3 py-1.5 text-xs font-semibold text-pink-700">♥ Ủng hộ</a>
        </div>
      </div>
    </>
  );
}
