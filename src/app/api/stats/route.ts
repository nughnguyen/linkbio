// GET /api/stats?days=30 — tổng hợp cho dashboard (JSON, dùng chung logic với trang Thống kê).
import { prisma } from "@/lib/prisma";
import { getSessionUser, jsonError } from "@/lib/server-helpers";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user?.profile) return jsonError("Chưa đăng nhập", 401);
  const days = Math.min(90, Math.max(7, Number(new URL(req.url).searchParams.get("days") ?? 30) || 30));
  const since = new Date(Date.now() - days * 86400000);
  const profileId = user.profile.id;
  const [views, clicks, supportClicks, subscribers] = await Promise.all([
    prisma.view.count({ where: { profileId, createdAt: { gte: since } } }),
    prisma.click.count({ where: { block: { profileId }, createdAt: { gte: since } } }),
    prisma.supportClick.count({ where: { profileId, createdAt: { gte: since } } }),
    prisma.subscriber.count({ where: { profileId } }),
  ]);
  return Response.json({ days, views, clicks, supportClicks, subscribers, ctr: views ? clicks / views : 0 });
}
