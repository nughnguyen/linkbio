import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import LinkManager from "./LinkManager";

export const dynamic = "force-dynamic";

export default async function LinksPage() {
  const user = await requireUser();
  if (!user?.profile) redirect("/dang-nhap");
  const blocks = await prisma.block.findMany({ where: { profileId: user.profile.id }, orderBy: { order: "asc" }, include: { _count: { select: { clicks: true } } } });
  return (
    <LinkManager
      username={user.profile.username}
      initial={blocks.map((b) => ({ id: b.id, type: b.type, config: b.config as Record<string, unknown>, isVisible: b.isVisible, isPinned: b.isPinned, clicks: b._count.clicks }))}
    />
  );
}
