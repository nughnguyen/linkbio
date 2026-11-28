// Đăng ký: tạo User (bcrypt) + Profile. Rate limit + Zod.
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { usernameSchema } from "@/lib/validation";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { jsonError } from "@/lib/server-helpers";
import { z } from "zod";

const schema = z.object({
  email: z.string().email(), password: z.string().min(6).max(72),
  username: usernameSchema, displayName: z.string().trim().min(1).max(60),
});

export async function POST(req: Request) {
  const rl = rateLimit(`register:${clientIp(req)}`, 10, 60_000);
  if (!rl.ok) return jsonError("Thử lại sau 1 phút.", 429);
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ");
  const { email, password, username, displayName } = parsed.data;
  const taken = await prisma.profile.findUnique({ where: { username } });
  if (taken) return jsonError("Username đã có người dùng.", 409);
  const emailTaken = await prisma.user.findUnique({ where: { email } });
  if (emailTaken) return jsonError("Email đã được đăng ký.", 409);
  const user = await prisma.user.create({
    data: { email, name: displayName, passwordHash: await hashPassword(password),
      profile: { create: { username, displayName, themeId: "sang-toi-gian" } } },
  });
  return Response.json({ id: user.id }, { status: 201 });
}
