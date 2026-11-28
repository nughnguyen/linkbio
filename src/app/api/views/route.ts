// Beacon ghi lượt xem: POST {profileId}. Bỏ qua bot, dedupe 1 lần/phiên/profile bằng cookie lb_viewed.
import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { isBot, deviceFromUa } from "@/lib/utils";

export async function POST(req: NextRequest) {
  try {
    const { profileId } = (await req.json()) as { profileId?: string };
    if (!profileId) return NextResponse.json({ ok: false }, { status: 400 });
    const ua = req.headers.get("user-agent");
    if (isBot(ua)) return NextResponse.json({ ok: true, skipped: "bot" });
    let viewed: string[] = [];
    try { viewed = JSON.parse(req.cookies.get("lb_viewed")?.value ?? "[]"); } catch { viewed = []; }
    if (viewed.includes(profileId)) return NextResponse.json({ ok: true, skipped: "dup" });
    const profile = await prisma.profile.findUnique({ where: { id: profileId }, select: { id: true } });
    if (!profile) return NextResponse.json({ ok: false }, { status: 404 });
    await prisma.view.create({
      data: { profileId, country: req.headers.get("x-vercel-ip-country") ?? req.headers.get("cf-ipcountry") ?? undefined, referrer: req.headers.get("referer") ?? undefined, device: deviceFromUa(ua) },
    }).catch(() => {});
    const res = NextResponse.json({ ok: true });
    res.cookies.set("lb_viewed", JSON.stringify([...viewed.slice(-19), profileId]), { path: "/", sameSite: "lax" });
    return res;
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
