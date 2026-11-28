"use client";
// Card mẫu trong Cộng đồng: mini preview theo theme thật + 3 số (xem/tim/dùng) + tim + "Dùng mẫu này".
import { useState } from "react";
import Link from "next/link";
import type { ThemeToken } from "@/lib/theme";
import { coverCss } from "@/lib/theme";
import { formatNumber } from "@/lib/utils";
import FavoriteButton from "./FavoriteButton";

export type CommunityProfile = {
  id: string; username: string; displayName: string; bio: string | null; avatarUrl: string | null;
  category: string | null; theme: ThemeToken; linkCount: number; viewCount: number;
  favoriteCount: number; useCount: number; favorited: boolean;
};

export default function CommunityCard({ p, loggedIn }: { p: CommunityProfile; loggedIn: boolean }) {
  const [used, setUsed] = useState(false);
  const [useMsg, setUseMsg] = useState("");
  const useTemplate = async () => {
    if (!loggedIn) { window.location.href = "/dang-nhap"; return; }
    const r = await fetch("/api/templates/use", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ profileId: p.id }) });
    if (r.ok) { setUsed(true); setUseMsg("Đã áp dụng mẫu ✓ — xem trong Giao diện"); }
    else setUseMsg("Áp dụng thất bại, thử lại sau.");
  };
  return (
    <div className="mm-card overflow-hidden">
      <Link href={`/${p.username}`} className="block">
        <div className="relative h-28" style={{ background: coverCss(p.theme) }}>
          <div className="absolute left-1/2 top-full -translate-x-1/2 -translate-y-1/2">
            {p.avatarUrl
              ? <img src={p.avatarUrl} alt={p.displayName} className="h-14 w-14 rounded-full border-4 border-white object-cover" />
              : <div className="flex h-14 w-14 items-center justify-center rounded-full border-4 border-white text-lg font-bold" style={{ background: p.theme.colors.accent, color: p.theme.colors.accentText }}>{p.displayName.slice(0, 1)}</div>}
          </div>
        </div>
        <div className="px-4 pb-4 pt-9 text-center">
          <p className="font-bold">{p.displayName} {p.category ? <span className="ml-1 rounded-full border-2 border-[#211D33] bg-[#FFE98A] px-2 py-0.5 text-[11px] font-bold">{p.category}</span> : null}</p>
          <p className="text-sm font-semibold text-[#6E6A7A]">@{p.username}</p>
          {p.bio && <p className="mt-1 line-clamp-2 text-sm font-medium text-[#6E6A7A]">{p.bio}</p>}
          <div className="mx-auto mt-3 max-w-[220px] space-y-1.5">
            {[0, 1, 2].slice(0, Math.min(3, Math.max(1, p.linkCount))).map((i) => (
              <div key={i} className="h-7 rounded-full" style={{ background: p.theme.colors.accent, opacity: 0.85 - i * 0.2 }} />
            ))}
          </div>
        </div>
      </Link>
      <div className="flex items-center justify-center gap-3 border-t-2 border-[#211D33] px-4 py-3 text-xs font-semibold text-[#6E6A7A]">
        <span title="Lượt xem">👁 {formatNumber(p.viewCount)}</span>
        <span title="Lượt sử dụng mẫu">⬇ Đã dùng {formatNumber(p.useCount)} lần</span>
        <span title="Lượt yêu thích">♥ {formatNumber(p.favoriteCount)}</span>
      </div>
      <div className="flex gap-2 px-4 pb-4">
        <FavoriteButton profileId={p.id} initialLiked={p.favorited} initialCount={p.favoriteCount} loggedIn={loggedIn} />
        <button onClick={useTemplate} disabled={used} className="mm-btn mm-btn-pink flex-1 py-2.5 text-sm">
          {used ? "Đã áp dụng ✓" : "Dùng mẫu này"}
        </button>
      </div>
      {useMsg && <p className="px-4 pb-3 text-center text-xs font-semibold text-green-600">{useMsg}</p>}
    </div>
  );
}
