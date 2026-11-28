// Trang Cộng đồng / Khám phá: công khai, không cần đăng nhập.
// Tìm kiếm, lọc danh mục + preset, sắp xếp (mới nhất / xem nhiều / tim nhiều / dùng nhiều / nhấp nhiều), phân trang, Top tuần.
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { resolveTheme, PRESETS } from "@/lib/theme";
import { CATEGORIES } from "@/lib/validation";
import CommunityCard, { type CommunityProfile } from "@/components/CommunityCard";
import AuthorSupport from "@/components/AuthorSupport";
import { daysAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";
const PAGE_SIZE = 12;

type SortKey = "newest" | "views" | "favorites" | "uses" | "clicks";
const SORTS: Array<{ id: SortKey; label: string }> = [
  { id: "newest", label: "Mới nhất" },
  { id: "views", label: "Xem nhiều nhất" },
  { id: "favorites", label: "Được yêu thích nhất" },
  { id: "uses", label: "Được dùng nhiều nhất" },
  { id: "clicks", label: "Nhiều nhấp nhất" },
];

export default async function CommunityPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const category = sp.category ?? "";
  const themeId = sp.theme ?? "";
  const sort = (sp.sort as SortKey) || "newest";
  const page = Math.max(1, Number(sp.page ?? 1) || 1);

  const where: Record<string, unknown> = { isPublic: true, showInCommunity: true };
  if (q) where.OR = [{ displayName: { contains: q, mode: "insensitive" } }, { username: { contains: q, mode: "insensitive" } }];
  if (category) where.category = category;
  if (themeId) where.themeId = themeId;

  const session = await auth();
  const profiles = await prisma.profile.findMany({
    where,
    include: {
      _count: { select: { blocks: true, views: true, favorites: true } },
      blocks: { select: { _count: { select: { clicks: true } } } },
    },
    take: 200,
  });
  const myFavs = session?.user?.id
    ? new Set((await prisma.favorite.findMany({ where: { userId: session.user.id }, select: { profileId: true } })).map((f) => f.profileId))
    : new Set<string>();

  const enriched: Array<CommunityProfile & { createdAt: Date; clicks: number }> = profiles.map((p) => ({
    id: p.id, username: p.username, displayName: p.displayName, bio: p.bio, avatarUrl: p.avatarUrl,
    category: p.category, theme: resolveTheme(p.themeId, p.customTheme),
    linkCount: p._count.blocks, viewCount: p._count.views, favoriteCount: p._count.favorites,
    useCount: p.templateUseCount, favorited: myFavs.has(p.id),
    createdAt: p.createdAt, clicks: p.blocks.reduce((s, b) => s + b._count.clicks, 0),
  }));
  const sorted = [...enriched].sort((a, b) =>
    sort === "views" ? b.viewCount - a.viewCount
    : sort === "favorites" ? b.favoriteCount - a.favoriteCount
    : sort === "uses" ? b.useCount - a.useCount
    : sort === "clicks" ? b.clicks - a.clicks
    : b.createdAt.getTime() - a.createdAt.getTime());
  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const pageItems = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Top mẫu được xem nhiều nhất tuần (view 7 ngày qua).
  const weekAgo = daysAgo(7);
  const topWeekRaw = await prisma.view.groupBy({ by: ["profileId"], where: { createdAt: { gte: weekAgo }, profile: { isPublic: true, showInCommunity: true } }, _count: { _all: true }, orderBy: { profileId: "asc" }, take: 20 });
  const topWeek = [...topWeekRaw].sort((a, b) => b._count._all - a._count._all).slice(0, 5);
  const topProfiles = topWeek.length ? await prisma.profile.findMany({ where: { id: { in: topWeek.map((t) => t.profileId) } } }) : [];
  const topMap = new Map(topWeek.map((t) => [t.profileId, t._count._all]));

  const link = (patch: Record<string, string>) => {
    const params = new URLSearchParams({ ...(q ? { q } : {}), ...(category ? { category } : {}), ...(themeId ? { theme: themeId } : {}), sort });
    Object.entries(patch).forEach(([k, v]) => { if (v) params.set(k, v); else params.delete(k); });
    return `/cong-dong?${params.toString()}`;
  };

  return (
    <div className="mm-dot-bg min-h-screen text-[#211D33]">
      <header className="sticky top-0 z-40 border-b-2 border-[#211D33] bg-[#FFF8E6]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-5">
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <span className="mm-logo h-8 w-8 text-base sm:h-10 sm:w-10 sm:text-xl">G</span>
            <span className="text-lg font-black tracking-tight sm:text-2xl">GumballZ Bio</span>
          </Link>
          <div className="flex gap-2">
            <Link href="/cong-dong/yeu-thich" className="mm-btn mm-btn-white mm-btn-sm mm-hide-mobile whitespace-nowrap">♥ Yêu thích</Link>
            <Link href="/dang-nhap" className="mm-btn mm-btn-pink mm-btn-sm whitespace-nowrap">Tạo trang<span className="hidden sm:inline">&nbsp;của bạn</span></Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 pb-16">
        <h1 className="text-3xl font-black"><span className="mm-hl mm-hl-yellow">Cộng đồng</span></h1>
        <p className="mt-2 font-medium text-[#6E6A7A]">Khám phá trang link-in-bio của người khác — thích mẫu nào thì bấm “Dùng mẫu này” để áp theme + bố cục về trang của bạn.</p>

        {topProfiles.length > 0 && (
          <section className="mm-card mm-card-yellow mt-6 p-5">
            <h2 className="font-bold">🏆 Top mẫu được xem nhiều nhất tuần</h2>
            <ol className="mt-3 space-y-2">
              {topProfiles.map((p, i) => (
                <li key={p.id} className="flex items-center justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate font-semibold">{i + 1}. <Link href={`/${p.username}`} className="underline">{p.displayName} (@{p.username})</Link></span>
                  <span className="shrink-0 font-semibold text-[#6E6A7A]">{topMap.get(p.id) ?? 0} lượt xem</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        <form className="mt-6 flex flex-wrap gap-2" action="/cong-dong" method="get">
          <input name="q" defaultValue={q} placeholder="Tìm tên / username..." className="mm-input mm-input-pill w-full min-w-0 sm:min-w-52 sm:flex-1" />
          <select name="category" defaultValue={category} className="mm-input mm-input-pill min-w-0 flex-1 basis-[calc(50%-4px)] px-3 py-2.5 sm:basis-auto sm:flex-none">
            <option value="">Mọi danh mục</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select name="theme" defaultValue={themeId} className="mm-input mm-input-pill min-w-0 flex-1 basis-[calc(50%-4px)] px-3 py-2.5 sm:basis-auto sm:flex-none">
            <option value="">Mọi giao diện</option>
            {PRESETS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <select name="sort" defaultValue={sort} className="mm-input mm-input-pill min-w-0 flex-1 px-3 py-2.5 sm:flex-none">
            {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
          <button className="mm-btn mm-btn-pink px-5 py-2.5">Tìm</button>
        </form>

        {pageItems.length === 0 ? (
          <p className="mm-card mt-10 p-8 text-center font-semibold text-[#6E6A7A]">Chưa có mẫu nào khớp — thử đổi bộ lọc hoặc quay lại sau.</p>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pageItems.map((p) => <CommunityCard key={p.id} p={p} loggedIn={Boolean(session?.user?.id)} />)}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-8 flex justify-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <Link key={n} href={link({ page: String(n) })} className={`mm-btn min-w-11 px-4 py-2 text-sm ${n === page ? "mm-btn-pink" : "mm-btn-white"}`}>{n}</Link>
            ))}
          </div>
        )}
      </main>
      <footer className="border-t-2 border-[#211D33] bg-white px-4 py-6 text-center text-xs font-medium text-[#6E6A7A]">
        © 2026 GumballZ Bio · Made with GumballZ Bio · by <AuthorSupport className="font-bold text-[#D6336C] underline" />
      </footer>
    </div>
  );
}
