// Yêu thích mẫu: POST { profileId } toggle tim (optimistic ở client), { sync: true, ids } đồng bộ localStorage.
// GET: danh sách profile mình đã tim.
import { prisma } from "@/lib/prisma";
import { getSessionUser, jsonError, assertSameOrigin } from "@/lib/server-helpers";
import { z } from "zod";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return jsonError("Chưa đăng nhập", 401);
  const favs = await prisma.favorite.findMany({ where: { userId: user.id }, include: { profile: { include: { _count: { select: { blocks: true, views: true, favorites: true } } } } }, orderBy: { createdAt: "desc" } });
  return Response.json({ favorites: favs.map((f) => ({ profileId: f.profileId, createdAt: f.createdAt, profile: f.profile })) });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return jsonError("Chưa đăng nhập", 401);
  if (!assertSameOrigin(req)) return jsonError("CSRF", 403);
  const body = await req.json().catch(() => null);
  // Đồng bộ localStorage sau khi đăng nhập
  if (body?.sync === true && Array.isArray(body.ids)) {
    const ids = (body.ids as string[]).slice(0, 200);
    const existing = await prisma.profile.findMany({ where: { id: { in: ids } }, select: { id: true } });
    await prisma.$transaction(existing.map((p) => prisma.favorite.upsert({ where: { userId_profileId: { userId: user.id, profileId: p.id } }, update: {}, create: { userId: user.id, profileId: p.id } })));
    return Response.json({ ok: true, synced: existing.length });
  }
  const parsed = z.object({ profileId: z.string().min(1) }).safeParse(body);
  if (!parsed.success) return jsonError("Thiếu profileId");
  const profile = await prisma.profile.findUnique({ where: { id: parsed.data.profileId } });
  if (!profile) return jsonError("Trang không tồn tại.", 404);
  const existing = await prisma.favorite.findUnique({ where: { userId_profileId: { userId: user.id, profileId: profile.id } } });
  if (existing) {
    await prisma.favorite.delete({ where: { id: existing.id } });
    return Response.json({ liked: false });
  }
  await prisma.favorite.create({ data: { userId: user.id, profileId: profile.id } });
  return Response.json({ liked: true });
}
