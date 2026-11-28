// PATCH/DELETE block — chỉ chủ sở hữu mới được sửa/xóa (kiểm tra qua profile.userId).
import { prisma } from "@/lib/prisma";
import { getSessionUser, ownBlock, jsonError, assertSameOrigin } from "@/lib/server-helpers";
import { blockUpdateSchema, blockConfigSchema } from "@/lib/validation";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return jsonError("Chưa đăng nhập", 401);
  if (!assertSameOrigin(req)) return jsonError("CSRF", 403);
  const { id } = await params;
  const block = await ownBlock(user.id, id);
  if (!block) return jsonError("Không tìm thấy block.", 404);
  const body = await req.json().catch(() => null);
  const parsed = blockUpdateSchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ");
  const { config, ...rest } = parsed.data;
  if (config) {
    const cfg = blockConfigSchema.safeParse(config);
    if (!cfg.success) return jsonError(cfg.error.issues[0]?.message ?? "Config block không hợp lệ");
  }
  const updated = await prisma.block.update({
    where: { id },
    data: {
      ...(rest.type ? { type: rest.type } : {}),
      ...(rest.order !== undefined ? { order: rest.order } : {}),
      ...(rest.isVisible !== undefined ? { isVisible: rest.isVisible } : {}),
      ...(rest.isPinned !== undefined ? { isPinned: rest.isPinned } : {}),
      ...(rest.startsAt !== undefined ? { startsAt: rest.startsAt ? new Date(rest.startsAt) : null } : {}),
      ...(rest.endsAt !== undefined ? { endsAt: rest.endsAt ? new Date(rest.endsAt) : null } : {}),
      ...(config ? { config: config as object } : {}),
    },
  });
  return Response.json(updated);
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return jsonError("Chưa đăng nhập", 401);
  if (!assertSameOrigin(req)) return jsonError("CSRF", 403);
  const { id } = await params;
  const block = await ownBlock(user.id, id);
  if (!block) return jsonError("Không tìm thấy block.", 404);
  await prisma.block.delete({ where: { id } });
  return Response.json({ ok: true });
}
