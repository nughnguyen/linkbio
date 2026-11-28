// Helper dùng chung cho API routes: auth, CSRF (same-origin), kiểm tra quyền sở hữu.
import { auth, getUserWithProfile } from "./auth";
import { prisma } from "./prisma";

export async function getSessionUser() {
  const session = await auth();
  if (!session?.user?.id) return null;
  // getUserWithProfile tự tạo profile nếu thiếu (vd đăng nhập Google lần đầu).
  return getUserWithProfile(session.user.id);
}

/** CSRF: chặn request cross-site khi Origin header có mặt mà khác host. */
export function assertSameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    const o = new URL(origin);
    const h = req.headers.get("host");
    return h ? o.host === h : true;
  } catch { return false; }
}

export function jsonError(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

/** Block thuộc về profile của user hiện tại? */
export async function ownBlock(userId: string, blockId: string) {
  return prisma.block.findFirst({ where: { id: blockId, profile: { userId } }, include: { profile: true } });
}
