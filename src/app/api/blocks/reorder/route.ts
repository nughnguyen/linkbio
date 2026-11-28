// POST /api/blocks/reorder { ids: string[] } — cập nhật order theo thứ tự kéo thả.
import { prisma } from "@/lib/prisma";
import { getSessionUser, jsonError, assertSameOrigin } from "@/lib/server-helpers";
import { blockOrderSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user?.profile) return jsonError("Chưa đăng nhập", 401);
  if (!assertSameOrigin(req)) return jsonError("CSRF", 403);
  const body = await req.json().catch(() => null);
  const parsed = blockOrderSchema.safeParse(body);
  if (!parsed.success) return jsonError("Danh sách không hợp lệ");
  const own = await prisma.block.findMany({ where: { profileId: user.profile.id, id: { in: parsed.data.ids } }, select: { id: true } });
  if (own.length !== parsed.data.ids.length) return jsonError("Có block không thuộc về bạn.", 403);
  await prisma.$transaction(parsed.data.ids.map((id, i) => prisma.block.update({ where: { id }, data: { order: i } })));
  return Response.json({ ok: true });
}
