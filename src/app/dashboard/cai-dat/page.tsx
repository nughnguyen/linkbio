import { requireUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import SettingsForm from "./SettingsForm";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await requireUser();
  if (!user?.profile) redirect("/dang-nhap");
  const p = user.profile;
  const domain = await prisma.customDomain.findUnique({ where: { profileId: p.id } });
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-black"><span className="mm-hl mm-hl-mint">Cài đặt</span></h1>
      <SettingsForm initial={{
        username: p.username, displayName: p.displayName, bio: p.bio, avatarUrl: p.avatarUrl,
        coverUrl: p.coverUrl, address: p.address, openHours: p.openHours, gaId: p.gaId,
        metaPixelId: p.metaPixelId, tiktokPixelId: p.tiktokPixelId,
        customDomain: domain?.domain ?? null,
        isPublic: p.isPublic, showInCommunity: p.showInCommunity,
        category: p.category, tags: p.tags,
        supportConfig: (p.supportConfig as never) ?? null,
      }} />
    </div>
  );
}
