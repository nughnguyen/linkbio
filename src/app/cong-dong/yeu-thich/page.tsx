// Tab Yêu thích trong Cộng đồng: các mẫu mình đã tim (cần đăng nhập).
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { resolveTheme } from "@/lib/theme";
import CommunityCard from "@/components/CommunityCard";

export const dynamic = "force-dynamic";

export default async function MyFavoritesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/dang-nhap");
  const favs = await prisma.favorite.findMany({
    where: { userId: session.user.id },
    include: { profile: { include: { _count: { select: { blocks: true, views: true, favorites: true } } } } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div className="min-h-screen bg-[#FAFAF9] text-neutral-900">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-4 sm:px-5 sm:py-5">
        <Link href="/cong-dong" className="shrink-0 whitespace-nowrap text-xl font-extrabold sm:text-2xl">← Cộng đồng</Link>
        <Link href="/dashboard/lien-ket" className="flex min-h-11 items-center whitespace-nowrap rounded-full bg-[#4E8A9B] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3E7282]">Dashboard</Link>
      </header>
      <main className="mx-auto max-w-6xl px-5 pb-16">
        <h1 className="text-3xl font-extrabold">♥ Mẫu yêu thích</h1>
        <p className="mt-1 text-neutral-500">Các mẫu bạn đã tim — bấm vào để mở trang, hoặc “Dùng mẫu này” để áp theme về trang của bạn.</p>
        {favs.length === 0 ? (
          <p className="mt-10 rounded-3xl bg-white p-8 text-center text-neutral-500">Bạn chưa tim mẫu nào. Vào <Link href="/cong-dong" className="font-semibold text-[#3E7282] underline">Cộng đồng</Link> để khám phá.</p>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {favs.map((f) => (
              <CommunityCard key={f.id} loggedIn p={{
                id: f.profile.id, username: f.profile.username, displayName: f.profile.displayName,
                bio: f.profile.bio, avatarUrl: f.profile.avatarUrl, category: f.profile.category,
                theme: resolveTheme(f.profile.themeId, f.profile.customTheme),
                linkCount: f.profile._count.blocks, viewCount: f.profile._count.views,
                favoriteCount: f.profile._count.favorites, useCount: f.profile.templateUseCount, favorited: true,
              }} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
