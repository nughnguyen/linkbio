// Dashboard layout: chặn user chưa đăng nhập; desktop sidebar + mobile bottom-nav.
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import DashboardNav from "@/components/DashboardNav";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  if (!user) redirect("/dang-nhap");
  // requireUser đã tự tạo profile nếu thiếu (vd đăng nhập Google lần đầu).
  const profile = user.profile;
  return (
    <div className="mm-dot-bg min-h-screen text-[#211D33]">
      <DashboardNav username={profile?.username} />
      <main className="mx-auto max-w-5xl px-4 pb-28 pt-4 sm:px-6 lg:pb-12 lg:pl-64 lg:pt-8">{children}</main>
    </div>
  );
}
