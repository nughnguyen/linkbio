// Tab Thống kê: tổng quan + biểu đồ Recharts + top link + xuất CSV.
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { DailyChart, BreakdownBar, DevicePie } from "@/components/StatsCharts";
import { formatNumber, daysAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

function dayKey(d: Date): string { return d.toISOString().slice(0, 10); }

export default async function StatsPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const user = await requireUser();
  if (!user?.profile) redirect("/dang-nhap");
  const days = Math.min(90, Math.max(7, Number((await searchParams).days ?? 30) || 30));
  const since = daysAgo(days);
  const profileId = user.profile.id;
  const [views, clicks, supportClicks, subs, favCount] = await Promise.all([
    prisma.view.findMany({ where: { profileId, createdAt: { gte: since } }, select: { createdAt: true, country: true, referrer: true, device: true } }),
    prisma.click.findMany({ where: { block: { profileId }, createdAt: { gte: since } }, select: { createdAt: true, country: true, referrer: true, device: true, blockId: true } }),
    prisma.supportClick.count({ where: { profileId, createdAt: { gte: since } } }),
    prisma.subscriber.count({ where: { profileId } }),
    prisma.favorite.count({ where: { profileId } }),
  ]);
  const useCount = user.profile.templateUseCount;
  const dailyMap = new Map<string, { views: number; clicks: number }>();
  for (let i = days - 1; i >= 0; i--) dailyMap.set(dayKey(daysAgo(i)), { views: 0, clicks: 0 });
  views.forEach((v) => { const k = dayKey(v.createdAt); if (dailyMap.has(k)) dailyMap.get(k)!.views++; });
  clicks.forEach((c) => { const k = dayKey(c.createdAt); if (dailyMap.has(k)) dailyMap.get(k)!.clicks++; });
  const daily = [...dailyMap.entries()].map(([date, v]) => ({ date: date.slice(5), ...v }));
  const group = (xs: Array<{ country?: string | null; referrer?: string | null; device?: string | null }>, key: "country" | "referrer" | "device") => {
    const m = new Map<string, number>();
    xs.forEach((x) => { const k = x[key] ?? "Không rõ"; m.set(k, (m.get(k) ?? 0) + 1); });
    return [...m.entries()].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 6);
  };
  const all = [...views, ...clicks];
  const ctr = views.length ? ((clicks.length / views.length) * 100).toFixed(1) : "0";
  const topBlocks = await prisma.block.findMany({ where: { profileId }, include: { _count: { select: { clicks: true } } }, orderBy: { clicks: { _count: "desc" } }, take: 5 });
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-black">Thống kê</h1><p className="text-sm font-semibold text-neutral-500">{days} ngày qua</p></div>
        <div className="flex flex-wrap gap-2">
          {[7, 30, 90].map((d) => <a key={d} href={`/dashboard/thong-ke?days=${d}`} className={`flex min-h-11 items-center whitespace-nowrap rounded-full border px-4 py-2.5 text-sm font-bold shadow-sm transition ${d === days ? "border-[#4E8A9B] bg-[#4E8A9B] text-white" : "border-neutral-200 bg-white hover:border-[#4E8A9B]/50 hover:text-[#3E7282]"}`}>{d} ngày</a>)}
          {/* Link tải file CSV, không phải điều hướng trang */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/api/subscribers?format=csv" download className="flex min-h-11 items-center whitespace-nowrap rounded-full border border-neutral-200 bg-white px-4 py-2.5 text-sm font-bold shadow-sm transition hover:border-[#4E8A9B]/50 hover:text-[#3E7282]"><span className="hidden sm:inline">Xuất email (CSV)</span><span className="sm:hidden">Xuất CSV</span></a>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {[["Lượt xem", views.length, "bg-[#EAF3F5]", "lg:col-span-2"], ["Lượt nhấp", clicks.length, "bg-white", ""], ["Tỉ lệ nhấp", `${ctr}%`, "bg-white", ""], ["Ủng hộ (bấm nút)", supportClicks, "bg-white", ""], ["♥ Lượt yêu thích", favCount, "bg-white", ""], ["⬇ Lượt dùng mẫu", useCount, "bg-white", ""]].map(([label, v, bg, span]) => (
          <div key={label as string} className={`${bg} ${span} rounded-2xl border border-neutral-200 p-4 shadow-sm`}><p className="text-sm font-bold text-neutral-500">{label}</p><p className="mt-1 text-3xl font-black">{typeof v === "number" ? formatNumber(v) : v}</p></div>
        ))}
      </div>
      <p className="text-sm text-neutral-500">📧 {subs} người đăng ký nhận tin qua form.</p>
      <DailyChart data={daily} />
      <div className="grid gap-4 lg:grid-cols-2">
        <BreakdownBar data={group(all, "country")} title="Quốc gia" />
        <BreakdownBar data={group(all, "referrer")} title="Nguồn truy cập" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <DevicePie data={group(all, "device")} />
        <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
          <p className="mb-3 font-black">Top liên kết</p>
          <ul className="space-y-2">
            {topBlocks.map((b) => {
              const c = b.config as Record<string, unknown>;
              return <li key={b.id} className="flex justify-between text-sm"><span className="truncate font-semibold">{String(c.title ?? c.label ?? b.type)}</span><span className="text-neutral-500">{b._count.clicks} nhấp</span></li>;
            })}
            {topBlocks.length === 0 && <li className="text-sm text-neutral-500">Chưa có lượt nhấp nào.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}
