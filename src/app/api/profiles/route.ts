// GET: profile + blocks của user hiện tại. PATCH: cập nhật profile (Zod, kiểm tra trùng username, upsert tên miền riêng). DELETE: xóa tài khoản.
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { getSessionUser, jsonError, assertSameOrigin } from "@/lib/server-helpers";
import { profileUpdateSchema } from "@/lib/validation";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user?.profile) return jsonError("Chưa đăng nhập", 401);
  const domain = await prisma.customDomain.findUnique({ where: { profileId: user.profile.id } });
  const blocks = await prisma.block.findMany({ where: { profileId: user.profile.id }, orderBy: { order: "asc" } });
  return Response.json({ profile: { ...user.profile, customDomain: domain?.domain ?? null }, blocks });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user?.profile) return jsonError("Chưa đăng nhập", 401);
  if (!assertSameOrigin(req)) return jsonError("CSRF", 403);
  const rl = rateLimit(`profile:${user.id}`, 30, 60_000);
  if (!rl.ok) return jsonError("Thử lại sau.", 429);
  const body = await req.json().catch(() => null);
  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ");
  const { customDomain, supportConfig, ...data } = parsed.data;
  if (data.username && data.username !== user.profile.username) {
    const taken = await prisma.profile.findUnique({ where: { username: data.username } });
    if (taken) return jsonError("Username đã có người dùng.", 409);
  }
  const profile = await prisma.profile.update({
    where: { id: user.profile.id },
    data: {
      ...data,
      // Xóa URL banner (gửi "") phải lưu NULL chứ không lưu chuỗi rỗng.
      coverUrl: data.coverUrl === "" ? null : data.coverUrl,
      customTheme: (data.customTheme as object) ?? undefined,
      // Prisma Json nullable: null JS phải chuyển thành Prisma.JsonNull.
      supportConfig: supportConfig === undefined ? undefined : supportConfig === null ? Prisma.JsonNull : supportConfig,
    },
  });
  if (customDomain !== undefined) {
    if (customDomain) {
      const taken = await prisma.customDomain.findFirst({ where: { domain: customDomain, profileId: { not: profile.id } } });
      if (taken) return jsonError("Tên miền đã gắn với trang khác.", 409);
      await prisma.customDomain.upsert({ where: { profileId: profile.id }, update: { domain: customDomain }, create: { profileId: profile.id, domain: customDomain } });
    } else {
      await prisma.customDomain.deleteMany({ where: { profileId: profile.id } });
    }
  }
  return Response.json({ profile });
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user) return jsonError("Chưa đăng nhập", 401);
  if (!assertSameOrigin(req)) return jsonError("CSRF", 403);
  await prisma.user.delete({ where: { id: user.id } });
  return Response.json({ ok: true });
}
