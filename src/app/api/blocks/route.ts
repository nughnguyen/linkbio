// GET: blocks của user. POST: tạo block (Zod theo từng type + kiểm tra quyền sở hữu qua profile).
import { prisma } from "@/lib/prisma";
import { getSessionUser, jsonError, assertSameOrigin } from "@/lib/server-helpers";
import { blockCreateSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user?.profile) return jsonError("Chưa đăng nhập", 401);
  const blocks = await prisma.block.findMany({ where: { profileId: user.profile.id }, orderBy: { order: "asc" } });
  return Response.json({ blocks });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user?.profile) return jsonError("Chưa đăng nhập", 401);
  if (!assertSameOrigin(req)) return jsonError("CSRF", 403);
  const rl = rateLimit(`blocks:${user.id}`, 60, 60_000);
  if (!rl.ok) return jsonError("Thử lại sau.", 429);
  const body = await req.json().catch(() => null);
  const parsed = blockCreateSchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Block không hợp lệ");
  const count = await prisma.block.count({ where: { profileId: user.profile.id } });
  if (count >= 200) return jsonError("Tối đa 200 block.", 400);
  const block = await prisma.block.create({
    data: {
      profileId: user.profile.id, type: parsed.data.type,
      order: parsed.data.order ?? count,
      isVisible: parsed.data.isVisible ?? true, isPinned: parsed.data.isPinned ?? false,
      startsAt: parsed.data.startsAt ? new Date(parsed.data.startsAt) : null,
      endsAt: parsed.data.endsAt ? new Date(parsed.data.endsAt) : null,
      config: parsed.data.config as object,
    },
  });
  return Response.json(block, { status: 201 });
}
