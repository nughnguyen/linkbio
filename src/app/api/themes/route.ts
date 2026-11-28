// Theme riêng đã lưu: GET danh sách, POST lưu mới (tối đa 5), DELETE xóa.
import { prisma } from "@/lib/prisma";
import { getSessionUser, jsonError, assertSameOrigin } from "@/lib/server-helpers";
import { ThemeTokenSchema } from "@/lib/theme";
import { z } from "zod";

export const dynamic = "force-dynamic";
const MAX_SAVED = 5;

export async function GET() {
  const user = await getSessionUser();
  if (!user?.profile) return jsonError("Chưa đăng nhập", 401);
  const themes = await prisma.savedTheme.findMany({ where: { profileId: user.profile.id }, orderBy: { updatedAt: "desc" } });
  return Response.json({ themes, max: MAX_SAVED });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user?.profile) return jsonError("Chưa đăng nhập", 401);
  if (!assertSameOrigin(req)) return jsonError("CSRF", 403);
  const body = await req.json().catch(() => null);
  const parsed = z.object({ name: z.string().trim().min(1).max(40), theme: z.record(z.string(), z.unknown()) }).safeParse(body);
  if (!parsed.success) return jsonError("Dữ liệu không hợp lệ");
  const theme = ThemeTokenSchema.safeParse(parsed.data.theme);
  if (!theme.success) return jsonError("Theme không hợp lệ");
  const count = await prisma.savedTheme.count({ where: { profileId: user.profile.id } });
  if (count >= MAX_SAVED) return jsonError(`Tối đa ${MAX_SAVED} theme đã lưu — hãy xóa bớt 1 theme cũ.`, 400);
  const saved = await prisma.savedTheme.create({ data: { profileId: user.profile.id, name: parsed.data.name, theme: theme.data as object } });
  return Response.json(saved, { status: 201 });
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user?.profile) return jsonError("Chưa đăng nhập", 401);
  if (!assertSameOrigin(req)) return jsonError("CSRF", 403);
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return jsonError("Thiếu id");
  const theme = await prisma.savedTheme.findFirst({ where: { id, profileId: user.profile.id } });
  if (!theme) return jsonError("Không tìm thấy.", 404);
  await prisma.savedTheme.delete({ where: { id } });
  return Response.json({ ok: true });
}
