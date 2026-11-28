// /r/{blockId}: ghi Click rồi redirect 302 (không chặn bot, bỏ qua bot khi đếm).
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isBot, deviceFromUa, countryFromHeaders } from "@/lib/utils";
import { withUtm } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: Promise<{ blockId: string }> }) {
  const { blockId } = await params;
  const block = await prisma.block.findUnique({ include: { profile: true }, where: { id: blockId } });
  if (!block) return NextResponse.redirect(new URL("/", req.url));
  const cfg = block.config as Record<string, unknown>;
  let target = typeof cfg.url === "string" ? cfg.url : (typeof cfg.mapsUrl === "string" ? cfg.mapsUrl : null);
  if (!target) return NextResponse.redirect(new URL(`/${block.profile.username}`, req.url));
  if (cfg.utm) target = withUtm(target, block.profile.username);
  const ua = req.headers.get("user-agent");
  if (!isBot(ua)) {
    await prisma.click.create({
      data: { blockId: block.id, country: countryFromHeaders(req), referrer: req.headers.get("referer") ?? undefined, device: deviceFromUa(ua) },
    }).catch(() => {});
  }
  return NextResponse.redirect(target, 302);
}
