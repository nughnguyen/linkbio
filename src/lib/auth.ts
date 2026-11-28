import NextAuth from "next-auth";
import type { Provider } from "next-auth/providers";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import Email from "next-auth/providers/email";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import { usernameSchema } from "./validation";
import { z } from "zod";

const credentialsSchema = z.object({ email: z.string().email(), password: z.string().min(6), remember: z.enum(["true", "false"]).optional() });

const providers: Provider[] = [
  Credentials({
    name: "Email",
    credentials: { email: { label: "Email", type: "email" }, password: { label: "Mật khẩu", type: "password" } },
    async authorize(creds) {
      const parsed = credentialsSchema.safeParse(creds);
      if (!parsed.success) return null;
      const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
      if (!user?.passwordHash) return null;
      const ok = await bcrypt.compare(parsed.data.password, user.passwordHash);
      // Nhớ đăng nhập: cờ remember đi theo user vào jwt callback để đặt hạn token.
      return ok ? { id: user.id, email: user.email, name: user.name, image: user.image, rememberMe: parsed.data.remember !== "false" } : null;
    },
  }),
];
// Google OAuth — chỉ bật khi đã cấu hình key (không có key vẫn chạy bằng email/mật khẩu).
// allowDangerousEmailAccountLinking: Google đã xác thực quyền sở hữu email nên tài khoản
// email/mật khẩu đăng ký bằng cùng email được liên kết vào cùng 1 tài khoản (cùng 1 profile),
// thay vì lỗi OAuthAccountNotLinked khi bấm "Tiếp tục với Google".
if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) {
  providers.push(Google({ clientId: process.env.AUTH_GOOGLE_ID, clientSecret: process.env.AUTH_GOOGLE_SECRET, allowDangerousEmailAccountLinking: true }));
}
// Email magic link — chỉ bật khi đã cấu hình SMTP.
if (process.env.EMAIL_SERVER_HOST && process.env.EMAIL_SERVER_USER) {
  providers.push(Email({
    server: { host: process.env.EMAIL_SERVER_HOST, port: Number(process.env.EMAIL_SERVER_PORT ?? 587), auth: { user: process.env.EMAIL_SERVER_USER, pass: process.env.EMAIL_SERVER_PASSWORD } },
    from: process.env.EMAIL_FROM ?? "GumballZ Bio <no-reply@gumballzbio.vercel.app>",
  }));
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  // Lưu đăng nhập: JWT + cookie tồn tại 30 ngày (mặc định Auth.js không set
  // maxAge cho cookie nên trình duyệt coi là cookie phiên — đóng trình duyệt
  // là mất đăng nhập). Không tick "Nhớ tôi" thì token chỉ sống 24h.
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  cookies: { sessionToken: { options: { maxAge: 30 * 24 * 60 * 60 } } },
  providers,
  pages: { signIn: "/dang-nhap" },
  events: {
    // User mới qua Google (adapter vừa tạo User) → tạo Profile ngay để dashboard không lỗi.
    async createUser({ user }) {
      if (user.id) await ensureProfileForUser({ id: user.id, email: user.email, name: user.name, image: user.image });
    },
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) {
        token.sub = user.id;
        const rememberMe = (user as { rememberMe?: boolean }).rememberMe;
        if (rememberMe === false) token.exp = Math.floor(Date.now() / 1000) + 24 * 60 * 60;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) (session.user as { id?: string }).id = token.sub;
      return session;
    },
  },
});

/** Username gợi ý từ email: phần trước @, chỉ giữ ký tự hợp lệ (tối đa 30 ký tự). */
export function deriveUsernameBase(email: string): string {
  return (email.split("@")[0] ?? "").toLowerCase().replace(/[^a-z0-9._-]/g, "").replace(/^\.+|\.+$/g, "").slice(0, 30);
}

/**
 * Tạo Profile cho user chưa có (đăng nhập Google lần đầu, tài khoản cũ).
 * Idempotent: user đã có profile thì trả về profile đó, không tạo trùng.
 * Username = phần trước @ của email (vd nguyenvana@... → "nguyenvana");
 * trùng / tên cấm / quá ngắn thì thêm hậu tố số (nguyenvana2, ...).
 * displayName = tên Google, avatarUrl = ảnh Google, themeId như đăng ký email.
 */
export async function ensureProfileForUser(user: { id: string; email?: string | null; name?: string | null; image?: string | null }) {
  const existing = await prisma.profile.findUnique({ where: { userId: user.id } });
  if (existing) return existing;
  const raw = deriveUsernameBase(user.email ?? "");
  const start = raw.length >= 3 ? raw : "user";
  const displayName = (user.name ?? "").trim().slice(0, 60) || start;
  const avatarUrl = user.image ?? null;
  for (let i = 0; i < 100; i++) {
    const suffix = i === 0 ? "" : String(i + 1);
    const candidate = `${start.slice(0, 30 - suffix.length)}${suffix}`;
    if (!usernameSchema.safeParse(candidate).success) continue;
    const taken = await prisma.profile.findUnique({ where: { username: candidate } });
    if (taken) continue;
    try {
      return await prisma.profile.create({ data: { userId: user.id, username: candidate, displayName, avatarUrl, themeId: "brutalist" } });
    } catch (e) {
      // Race: ai đó vừa lấy username (hoặc profile) này → thử hậu tố tiếp theo.
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
        const again = await prisma.profile.findUnique({ where: { userId: user.id } });
        if (again) return again;
        continue;
      }
      throw e;
    }
  }
  // Hiếm khi tới đây (100 hậu tố đều bận): dùng hậu tố ngẫu nhiên.
  const fallback = `user${Math.floor(1000 + Math.random() * 9000)}`;
  return prisma.profile.create({ data: { userId: user.id, username: fallback, displayName, avatarUrl, themeId: "brutalist" } });
}

/** Lấy user kèm profile; tự tạo profile nếu thiếu (vd đăng nhập Google lần đầu). */
export async function getUserWithProfile(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, include: { profile: true } });
  if (!user) return null;
  if (user.profile) return user;
  const profile = await ensureProfileForUser(user);
  return { ...user, profile };
}

/** Lấy user hiện tại + profile của họ (dùng trong dashboard/API). */
export async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) return null;
  return getUserWithProfile(session.user.id);
}
export async function hashPassword(pw: string): Promise<string> { return bcrypt.hash(pw, 12); }
