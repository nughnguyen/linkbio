// Dashboard layout: chặn user chưa đăng nhập; desktop sidebar + mobile bottom-nav.
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import DashboardNav from "@/components/DashboardNav";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  if (!user) redirect("/dang-nhap");
  // User chưa có profile (đăng nhập Google lần đầu) → tạo profile trống, username = phần trước @.
  let profile = user.profile;
  if (!profile && user.email) {
    const { prisma } = await import("@/lib/prisma");
    const base = user.email.split("@")[0].replace(/[^a-z0-9._-]/gi, "").toLowerCase().slice(0, 30) || "user";
    const { randomDigits } = await import("@/lib/utils");
    profile = await prisma.profile.create({ data: { userId: user.id, username: `${base}${randomDigits(3)}`, displayName: user.name ?? base, themeId: "sang-toi-gian" } });
  }
  return (
    <div className="min-h-screen bg-[#F5F4EF] text-neutral-900">
      <DashboardNav username={profile?.username} />
      <main className="mx-auto max-w-5xl px-4 pb-28 pt-4 sm:px-6 lg:pb-12 lg:pl-64 lg:pt-8">{children}</main>
    </div>
  );
}
