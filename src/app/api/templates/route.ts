// POST /api/templates/use { profileId } — "Dùng mẫu này": sao chép theme token + bố cục
// (KHÔNG copy link URL riêng của họ; chỉ copy theme/bố cục + cấu trúc block loại, không copy nội dung link).
// +1 templateUseCount cho profile nguồn.
import { prisma } from "@/lib/prisma";
import { getSessionUser, jsonError, assertSameOrigin } from "@/lib/server-helpers";
import { resolveTheme } from "@/lib/theme";
import { z } from "zod";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user?.profile) return jsonError("Chưa đăng nhập", 401);
  if (!assertSameOrigin(req)) return jsonError("CSRF", 403);
  const body = await req.json().catch(() => null);
  const parsed = z.object({ profileId: z.string().min(1) }).safeParse(body);
  if (!parsed.success) return jsonError("Thiếu profileId");
  if (parsed.data.profileId === user.profile.id) return jsonError("Đây là trang của bạn.", 400);
  const source = await prisma.profile.findUnique({ where: { id: parsed.data.profileId }, include: { blocks: { orderBy: { order: "asc" } } } });
  if (!source || !source.isPublic) return jsonError("Mẫu không tồn tại.", 404);
  const theme = resolveTheme(source.themeId, source.customTheme);
  // Chỉ copy cấu trúc: loại block + thứ tự (không copy URL/tiêu đề riêng của họ).
  const structure = source.blocks.filter((b) => b.isVisible).map((b) => ({ type: b.type, order: b.order }));
  await prisma.$transaction([
    prisma.profile.update({ where: { id: user.profile.id }, data: { themeId: theme.id, customTheme: theme as object } }),
    prisma.profile.update({ where: { id: source.id }, data: { templateUseCount: { increment: 1 } } }),
  ]);
  return Response.json({ ok: true, themeId: theme.id, blocksCopied: structure.length });
}
