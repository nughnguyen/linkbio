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
    <div className="mm-dot-bg min-h-screen text-[#211D33]">
      <header className="sticky top-0 z-40 border-b-2 border-[#211D33] bg-[#FFF8E6]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-5">
          <Link href="/cong-dong" className="flex shrink-0 items-center gap-2">
            <span className="mm-logo h-8 w-8 text-base sm:h-10 sm:w-10 sm:text-xl">G</span>
            <span className="whitespace-nowrap text-lg font-black tracking-tight sm:text-2xl">← Cộng đồng</span>
          </Link>
          <Link href="/dashboard/lien-ket" className="mm-btn mm-btn-pink mm-btn-sm whitespace-nowrap">Dashboard</Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 pb-16">
        <h1 className="text-3xl font-black">♥ <span className="mm-hl mm-hl-pink">Mẫu yêu thích</span></h1>
        <p className="mt-2 font-medium text-[#6E6A7A]">Các mẫu bạn đã tim — bấm vào để mở trang, hoặc “Dùng mẫu này” để áp theme về trang của bạn.</p>
        {favs.length === 0 ? (
          <p className="mm-card mt-10 p-8 text-center font-semibold text-[#6E6A7A]">Bạn chưa tim mẫu nào. Vào <Link href="/cong-dong" className="font-bold text-[#D6336C] underline">Cộng đồng</Link> để khám phá.</p>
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
