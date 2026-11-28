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
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r-2 border-black bg-[#FFD500] p-4 text-black lg:flex">
        <Link href="/dashboard/lien-ket" className="inline-block self-start bg-black px-2 py-1 text-2xl font-black text-[#FFD500]">linkbio</Link>
        {username && <a href={`/${username}`} target="_blank" rel="noopener noreferrer" className="mb-4 mt-4 block border-2 border-black bg-white px-3 py-2 text-sm font-bold shadow-[3px_3px_0_#000] hover:bg-black hover:text-white">{siteHost()}/{username} ↗</a>}
        <nav className="flex flex-col gap-2">
          {TABS.map((t) => (
            <Link key={t.href} href={t.href} className={`border-2 border-black px-4 py-3 font-bold ${pathname.startsWith(t.href) ? "bg-black text-white shadow-[3px_3px_0_#FF6EC7]" : "bg-white/70 hover:bg-white"}`}>
              {t.icon} {t.label}
            </Link>
          ))}
          <Link href="/dashboard/yeu-thich" className={`border-2 border-black px-4 py-3 font-bold ${pathname.startsWith("/dashboard/yeu-thich") ? "bg-black text-white shadow-[3px_3px_0_#FF6EC7]" : "bg-white/70 hover:bg-white"}`}>♥ Yêu thích</Link>
          <Link href="/cong-dong" className="border-2 border-black bg-white/70 px-4 py-3 font-bold hover:bg-white">🌍 Cộng đồng</Link>
        </nav>
        <FavoritesSync />
        <div className="mt-auto space-y-2 text-sm">
          <a href={AUTHOR_SUPPORT_URL} target="_blank" rel="noopener noreferrer" className="block border-2 border-black bg-white px-4 py-3 font-bold shadow-[3px_3px_0_#000] hover:bg-black hover:text-white">♥ Ủng hộ nhà phát triển Linkbio</a>
          <p className="px-2 text-xs font-semibold text-black/60">Link trên trỏ tới trang của tác giả Linkbio.</p>
          <button onClick={() => void signOut({ callbackUrl: "/" })} className="block px-4 py-2 font-bold text-black/70 hover:text-black">Đăng xuất</button>
        </div>
      </aside>
      {/* Mobile bottom-nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t-2 border-black bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        {TABS.map((t) => (
          <Link key={t.href} href={t.href} className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-bold ${pathname.startsWith(t.href) ? "bg-[#FFD500] text-black" : "text-neutral-500"}`}>
            <span className="text-lg leading-none">{t.icon}</span>{t.label}
          </Link>
        ))}
      </nav>
      {/* Mobile top bar */}
      <div className="flex items-center justify-between border-b-2 border-black bg-[#FFD500] px-4 py-3 lg:hidden">
        <span className="bg-black px-2 py-0.5 text-xl font-black text-[#FFD500]">linkbio</span>
        <div className="flex gap-2">
          {username && <a href={`/${username}`} target="_blank" rel="noopener noreferrer" className="border-2 border-black bg-white px-3 py-1.5 text-xs font-bold shadow-[2px_2px_0_#000]">Xem trang ↗</a>}
          <a href={AUTHOR_SUPPORT_URL} target="_blank" rel="noopener noreferrer" className="border-2 border-black bg-[#FF6EC7] px-3 py-1.5 text-xs font-bold shadow-[2px_2px_0_#000]">♥ Ủng hộ</a>
        </div>
      </div>
    </>
  );
}
