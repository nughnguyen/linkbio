// POST (public): đăng ký nhận tin qua block form — rate limit + Zod + chống trùng.
// GET (chủ trang): danh sách; ?format=csv để xuất CSV.
import { prisma } from "@/lib/prisma";
import { getSessionUser, jsonError } from "@/lib/server-helpers";
import { subscriberSchema } from "@/lib/validation";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { isBot } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const rl = rateLimit(`sub:${clientIp(req)}`, 20, 60_000);
  if (!rl.ok) return jsonError("Thử lại sau 1 phút.", 429);
  if (isBot(req.headers.get("user-agent"))) return jsonError("Bot không được đăng ký.", 400);
  const body = await req.json().catch(() => null);
  const parsed = subscriberSchema.safeParse({ ...(body ?? {}), email: body?.email });
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Email không hợp lệ");
  const profileId = typeof body?.profileId === "string" ? body.profileId : "";
  const profile = await prisma.profile.findUnique({ where: { id: profileId } });
  if (!profile) return jsonError("Trang không tồn tại.", 404);
  await prisma.subscriber.upsert({
    where: { profileId_email: { profileId, email: parsed.data.email } },
    update: { phone: parsed.data.phone ?? undefined },
    create: { profileId, email: parsed.data.email, phone: parsed.data.phone },
  });
  return Response.json({ ok: true });
}

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user?.profile) return jsonError("Chưa đăng nhập", 401);
  const subs = await prisma.subscriber.findMany({ where: { profileId: user.profile.id }, orderBy: { createdAt: "desc" }, take: 1000 });
  if (new URL(req.url).searchParams.get("format") === "csv") {
    const csv = ["email,phone,createdAt", ...subs.map((s) => `${s.email},${s.phone ?? ""},${s.createdAt.toISOString()}`)].join("\n");
    return new Response(csv, { headers: { "Content-Type": "text/csv", "Content-Disposition": `attachment; filename="subscribers-${user.profile.username}.csv"` } });
  }
  return Response.json({ subscribers: subs });
}
