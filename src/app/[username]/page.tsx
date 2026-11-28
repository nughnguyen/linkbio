// Trang công khai /{username}: SSR, SEO + OpenGraph động, ghi View (bỏ qua bot).
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { resolveTheme } from "@/lib/theme";
import { resolveBankConfig } from "@/lib/donation";
import { publicUrl } from "@/lib/utils";
import PublicProfile from "@/components/PublicProfile";

export const dynamic = "force-dynamic";

async function loadProfile(username: string) {
  return prisma.profile.findUnique({
    where: { username: username.toLowerCase() },
    include: { blocks: { orderBy: [{ isPinned: "desc" }, { order: "asc" }] } },
  });
}

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params;
  const profile = await loadProfile(username);
  if (!profile) return { title: "Không tìm thấy — GumballZ Bio" };
  const url = publicUrl(`/${profile.username}`);
  return {
    title: `${profile.displayName} — GumballZ Bio`,
    description: profile.bio ?? `Trang liên kết của ${profile.displayName}`,
    openGraph: {
      title: profile.displayName, description: profile.bio ?? undefined, url,
      type: "profile",
      images: profile.avatarUrl ? [{ url: profile.avatarUrl }] : undefined,
    },
    twitter: { card: "summary_large_image", title: profile.displayName, description: profile.bio ?? undefined },
    alternates: { canonical: url },
  };
}

export default async function PublicPage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const profile = await loadProfile(username);
  if (!profile) notFound();
  // Lượt xem được ghi bởi client beacon POST /api/views (route handler mới được set cookie
  // lb_viewed để dedupe 1 lần/phiên — không set cookie trong Server Component).
  const session = await auth();
  const [viewCount, favoriteCount, favorited] = await Promise.all([
    prisma.view.count({ where: { profileId: profile.id } }),
    prisma.favorite.count({ where: { profileId: profile.id } }),
    session?.user?.id ? prisma.favorite.findUnique({ where: { userId_profileId: { userId: session.user.id, profileId: profile.id } } }).then(Boolean) : Promise.resolve(false),
  ]);
  const theme = resolveTheme(profile.themeId, profile.customTheme);
  // Ngân hàng ADMIN (env BANK_*) — mọi nút Ủng hộ trên trang này (kể cả block
  // Tip) đều dùng mã QR của nhà phát triển; không dùng supportConfig của chủ trang nữa.
  const authorBank = resolveBankConfig(undefined);
  return (
    <PublicProfile
      profile={{
        id: profile.id, username: profile.username, displayName: profile.displayName,
        bio: profile.bio, avatarUrl: profile.avatarUrl, coverUrl: profile.coverUrl,
        address: profile.address, verified: profile.verified,
      }}
      authorBank={authorBank}
      blocks={profile.blocks.map((b) => ({ id: b.id, type: b.type, config: b.config as Record<string, unknown>, profileId: b.profileId, isVisible: b.isVisible, startsAt: b.startsAt, endsAt: b.endsAt, isPinned: b.isPinned }))}
      theme={theme}
      url={publicUrl(`/${profile.username}`)}
      viewCount={viewCount}
      hideViewCount={profile.hideViewCount}
      favoriteCount={favoriteCount}
      favorited={favorited}
      loggedIn={Boolean(session?.user?.id)}
    />
  );
}
