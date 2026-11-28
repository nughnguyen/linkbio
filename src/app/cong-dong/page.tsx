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
    <div className="min-h-screen bg-[#FAFAF9] text-neutral-900">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-4 sm:px-5 sm:py-5">
        <Link href="/" className="shrink-0 text-xl font-black tracking-tight sm:text-2xl">GumballZ <span className="text-[#4E8A9B]">Bio</span></Link>
        <div className="flex gap-2">
          <Link href="/cong-dong/yeu-thich" className="whitespace-nowrap rounded-full border border-neutral-200 bg-white px-3 py-2 text-sm font-semibold shadow-sm transition hover:border-[#4E8A9B]/50 hover:text-[#3E7282] sm:px-4">♥ Yêu thích</Link>
          <Link href="/dang-nhap" className="whitespace-nowrap rounded-full bg-[#4E8A9B] px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3E7282] sm:px-4">Tạo trang<span className="hidden sm:inline"> của bạn</span></Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 pb-16">
        <h1 className="text-3xl font-extrabold">Cộng đồng</h1>
        <p className="mt-1 text-neutral-500">Khám phá trang link-in-bio của người khác — thích mẫu nào thì bấm “Dùng mẫu này” để áp theme + bố cục về trang của bạn.</p>

        {topProfiles.length > 0 && (
          <section className="mt-6 rounded-3xl bg-white p-5 shadow-sm">
            <h2 className="font-bold">🏆 Top mẫu được xem nhiều nhất tuần</h2>
            <ol className="mt-3 space-y-2">
              {topProfiles.map((p, i) => (
                <li key={p.id} className="flex items-center justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate font-semibold">{i + 1}. <Link href={`/${p.username}`} className="underline">{p.displayName} (@{p.username})</Link></span>
                  <span className="shrink-0 text-neutral-500">{topMap.get(p.id) ?? 0} lượt xem</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        <form className="mt-6 flex flex-wrap gap-2" action="/cong-dong" method="get">
          <input name="q" defaultValue={q} placeholder="Tìm tên / username..." className="w-full min-w-0 rounded-full border border-neutral-200 bg-white px-4 py-2.5 outline-none transition focus:border-[#4E8A9B] focus:ring-2 focus:ring-[#4E8A9B]/20 sm:min-w-52 sm:flex-1" />
          <select name="category" defaultValue={category} className="min-w-0 flex-1 basis-[calc(50%-4px)] rounded-full border border-neutral-200 bg-white px-3 py-2.5 outline-none focus:border-[#4E8A9B] sm:basis-auto sm:flex-none">
            <option value="">Mọi danh mục</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select name="theme" defaultValue={themeId} className="min-w-0 flex-1 basis-[calc(50%-4px)] rounded-full border border-neutral-200 bg-white px-3 py-2.5 outline-none focus:border-[#4E8A9B] sm:basis-auto sm:flex-none">
            <option value="">Mọi giao diện</option>
            {PRESETS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <select name="sort" defaultValue={sort} className="min-w-0 flex-1 rounded-full border border-neutral-200 bg-white px-3 py-2.5 outline-none focus:border-[#4E8A9B] sm:flex-none">
            {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
          <button className="min-h-11 rounded-full bg-[#4E8A9B] px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-[#3E7282]">Tìm</button>
        </form>

        {pageItems.length === 0 ? (
          <p className="mt-10 rounded-3xl bg-white p-8 text-center text-neutral-500">Chưa có mẫu nào khớp — thử đổi bộ lọc hoặc quay lại sau.</p>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pageItems.map((p) => <CommunityCard key={p.id} p={p} loggedIn={Boolean(session?.user?.id)} />)}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-8 flex justify-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <Link key={n} href={link({ page: String(n) })} className={`flex min-h-11 min-w-11 items-center justify-center rounded-full px-4 py-2 text-sm font-semibold shadow-sm transition ${n === page ? "bg-[#4E8A9B] text-white" : "border border-neutral-200 bg-white hover:border-[#4E8A9B]/50 hover:text-[#3E7282]"}`}>{n}</Link>
            ))}
          </div>
        )}
      </main>
      <footer className="border-t border-neutral-200 bg-white px-4 py-6 text-center text-xs text-neutral-400">
        © 2026 GumballZ Bio · Made with GumballZ Bio · by <AuthorSupport className="font-semibold text-[#3E7282] underline" />
      </footer>
    </div>
  );
}
