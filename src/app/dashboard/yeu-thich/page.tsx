// Dashboard → Yêu thích: lưới các mẫu mình đã tim, bỏ tim / dùng mẫu ngay tại đó.
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { resolveTheme } from "@/lib/theme";
import Link from "next/link";
import CommunityCard from "@/components/CommunityCard";

export const dynamic = "force-dynamic";

export default async function DashboardFavoritesPage() {
  const user = await requireUser();
  if (!user) redirect("/dang-nhap");
  const favs = await prisma.favorite.findMany({
    where: { userId: user.id },
    include: { profile: { include: { _count: { select: { blocks: true, views: true, favorites: true } } } } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-black">♥ <span className="mm-hl mm-hl-pink">Yêu thích</span></h1>
        <p className="text-sm font-semibold text-[#6E6A7A]">Các mẫu bạn đã tim trong Cộng đồng — bấm tim lần nữa để bỏ, hoặc “Dùng mẫu này” để áp theme về trang của bạn.</p>
      </div>
      {favs.length === 0 ? (
        <p className="mm-card p-6 text-center font-semibold text-[#6E6A7A]">Bạn chưa tim mẫu nào. Vào <Link href="/cong-dong" className="font-bold text-[#D6336C] underline">Cộng đồng</Link> để khám phá.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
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
    </div>
  );
}
