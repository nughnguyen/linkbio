// POST /api/support-click { profileId } — ghi 1 lượt bấm nút Ủng hộ (support_click), bỏ qua bot, rate limit.
// Dùng để thống kê riêng, tách khỏi Click của block.
import { prisma } from "@/lib/prisma";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { isBot, deviceFromUa, countryFromHeaders } from "@/lib/utils";
import { jsonError } from "@/lib/server-helpers";
import { z } from "zod";

export async function POST(req: Request) {
  const rl = rateLimit(`support:${clientIp(req)}`, 30, 60_000);
  if (!rl.ok) return jsonError("Thử lại sau.", 429);
  if (isBot(req.headers.get("user-agent"))) return Response.json({ ok: true, skipped: true });
  const body = await req.json().catch(() => null);
  const parsed = z.object({ profileId: z.string().min(1) }).safeParse(body);
  if (!parsed.success) return jsonError("Thiếu profileId");
  const profile = await prisma.profile.findUnique({ where: { id: parsed.data.profileId } });
  if (!profile) return jsonError("Trang không tồn tại.", 404);
  await prisma.supportClick.create({
    data: { profileId: profile.id, country: countryFromHeaders(req), referrer: req.headers.get("referer") ?? undefined, device: deviceFromUa(req.headers.get("user-agent")) },
  }).catch(() => {});
  return Response.json({ ok: true });
}
