// GET /api/username-check?username=... — kiểm tra trùng + tên cấm.
import { prisma } from "@/lib/prisma";
import { usernameSchema } from "@/lib/validation";

export async function GET(req: Request) {
  const u = new URL(req.url).searchParams.get("username")?.toLowerCase() ?? "";
  const valid = usernameSchema.safeParse(u).success;
  if (!valid) return Response.json({ available: false, reason: "invalid" });
  const taken = await prisma.profile.findUnique({ where: { username: u } });
  return Response.json({ available: !taken });
}
