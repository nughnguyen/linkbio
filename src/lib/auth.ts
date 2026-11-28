import NextAuth from "next-auth";
import type { Provider } from "next-auth/providers";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import Email from "next-auth/providers/email";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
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
if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) {
  providers.push(Google({ clientId: process.env.AUTH_GOOGLE_ID, clientSecret: process.env.AUTH_GOOGLE_SECRET }));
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

/** Lấy user hiện tại + profile của họ (dùng trong dashboard/API). */
export async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, include: { profile: true } });
  return user;
}
export async function hashPassword(pw: string): Promise<string> { return bcrypt.hash(pw, 12); }
