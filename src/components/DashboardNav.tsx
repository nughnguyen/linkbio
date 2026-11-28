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
    <div className="mm-card mm-card-sm mb-4 mt-4 p-3">
      <p className="text-[11px] font-black uppercase tracking-wide text-[#6E6A7A]">Trang của bạn</p>
      <a href={`/${username}`} target="_blank" rel="noopener noreferrer" className="mt-1 flex items-center gap-1.5 text-sm font-bold text-[#211D33] hover:text-[#D6336C]">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 border-[#211D33] bg-[#FF5FA2] text-xs font-black text-white">{username.slice(0, 1).toUpperCase()}</span>
        <span className="min-w-0 truncate">/{username}</span>
        <span className="shrink-0 text-[#6E6A7A]">↗</span>
      </a>
      <button onClick={copy} className="mm-btn mm-btn-white mt-2 w-full px-3 py-2 text-xs">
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
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col overflow-y-auto border-r-2 border-[#211D33] bg-[#FFF8E6] p-4 text-[#211D33] lg:flex">
        <Link href="/dashboard/lien-ket" className="flex items-center gap-2.5 self-start whitespace-nowrap">
          <span className="mm-logo h-10 w-10 text-xl">G</span>
          <span className="text-xl font-black tracking-tight">GumballZ Bio</span>
        </Link>
        {username && <ProfileCard username={username} />}
        <nav className="flex flex-col gap-1.5">
          {TABS.map((t) => (
            <Link key={t.href} href={t.href} className={`rounded-xl border-2 px-4 py-3 font-bold transition ${pathname.startsWith(t.href) ? "border-[#211D33] bg-[#FFD53D] shadow-[3px_3px_0_#211D33]" : "border-transparent text-[#6E6A7A] hover:bg-white hover:text-[#211D33]"}`}>
              {t.icon} {t.label}
            </Link>
          ))}
          <Link href="/dashboard/yeu-thich" className={`rounded-xl border-2 px-4 py-3 font-bold transition ${pathname.startsWith("/dashboard/yeu-thich") ? "border-[#211D33] bg-[#FFD53D] shadow-[3px_3px_0_#211D33]" : "border-transparent text-[#6E6A7A] hover:bg-white hover:text-[#211D33]"}`}>♥ Yêu thích</Link>
          <Link href="/cong-dong" className="rounded-xl border-2 border-transparent px-4 py-3 font-bold text-[#6E6A7A] transition hover:bg-white hover:text-[#211D33]">🌍 Cộng đồng</Link>
        </nav>
        <FavoritesSync />
        <div className="mt-auto space-y-2 text-sm">
          <AuthorSupport label="♥ Ủng hộ nhà phát triển GumballZ Bio" className="mm-btn mm-btn-yellow block w-full px-4 py-3 text-left text-sm" />
          <button onClick={() => void signOut({ callbackUrl: "/" })} className="block px-4 py-2 font-bold text-[#6E6A7A] hover:text-[#211D33]">Đăng xuất</button>
        </div>
      </aside>
      {/* Mobile bottom-nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t-2 border-[#211D33] bg-[#FFF8E6] pb-[env(safe-area-inset-bottom)] lg:hidden">
        {TABS.map((t) => (
          <Link key={t.href} href={t.href} className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 py-2.5 text-[11px] font-bold ${pathname.startsWith(t.href) ? "bg-[#FFD53D] text-[#211D33]" : "text-[#6E6A7A]"}`}>
            <span className="text-xl leading-none">{t.icon}</span>{t.label}
          </Link>
        ))}
      </nav>
      {/* Mobile top bar */}
      <div className="flex items-center justify-between gap-1.5 border-b-2 border-[#211D33] bg-[#FFF8E6] px-3 py-2.5 lg:hidden">
        <span className="flex min-w-0 shrink-0 items-center gap-1.5 text-base font-black tracking-tight"><span className="mm-logo h-7 w-7 text-sm">G</span> GumballZ Bio</span>
        <div className="flex shrink-0 gap-1.5">
          {username && <a href={`/${username}`} target="_blank" rel="noopener noreferrer" className="mm-btn mm-btn-white mm-btn-sm whitespace-nowrap">Xem trang</a>}
          <AuthorSupport label="♥ Ủng hộ" className="mm-btn mm-btn-pink mm-btn-sm whitespace-nowrap" />
        </div>
      </div>
    </>
  );
}
