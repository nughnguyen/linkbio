// Webhook iPhone: Shortcuts Automation POST thông báo ngân hàng.
// Header x-hook-key = IPHONE_HOOK_KEY (timingSafeEqual). Body ≤ 20KB, rate limit 30/giờ/IP.
import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { processIphoneNotification } from "@/lib/iphone";

export const dynamic = "force-dynamic";
const MAX_BODY_BYTES = 20 * 1024;
const RATE_LIMIT = 30;
const RATE_WINDOW_MS = 60 * 60 * 1000;

export async function GET() {
  return NextResponse.json({ success: true, message: "iPhone Webhook is active" });
}

function constantTimeEqual(left: string, right: string): boolean {
  const a = Buffer.from(left), b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

const hitsByIp = new Map<string, number[]>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const hits = (hitsByIp.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (hits.length >= RATE_LIMIT) return true;
  hits.push(now);
  hitsByIp.set(ip, hits);
  return false;
}

export async function POST(request: Request) {
  const hookKey = process.env.IPHONE_HOOK_KEY;
  if (!hookKey) return NextResponse.json({ error: "iPhone webhook is not configured" }, { status: 503 });
  if (!constantTimeEqual(request.headers.get("x-hook-key") || "", hookKey)) {
    return NextResponse.json({ error: "Unauthorized webhook" }, { status: 401 });
  }
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) return NextResponse.json({ error: "Too many requests. Try again shortly." }, { status: 429, headers: { "Retry-After": "3600" } });
  const rawBody = await request.text();
  if (rawBody.length > MAX_BODY_BYTES) return NextResponse.json({ error: "Body too large" }, { status: 413 });
  let body: Record<string, unknown>;
  try { body = JSON.parse(rawBody); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const content = typeof body?.content === "string" ? body.content : "";
  if (!content.trim()) return NextResponse.json({ error: "Missing notification content" }, { status: 400 });
  try {
    const result = await processIphoneNotification(content);
    if (result.outcome === "busy") return NextResponse.json({ error: "Event is being processed; retry later" }, { status: 503 });
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error("iPhone webhook processing failed:", e);
    return NextResponse.json({ error: "Internal Error" }, { status: 500 });
  }
}
