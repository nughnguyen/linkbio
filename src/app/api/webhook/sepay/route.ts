// Webhook SePay: xác thực HMAC-SHA256 (SEPAY_WEBHOOK_SECRET ưu tiên, fallback SEPAY_API_KEY),
// dedupe bằng sepay event id, match donation pending theo mã LB trong nội dung.
import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { extractOrderCode } from "@/lib/iphone";
import { notifyDonationCompleted } from "@/lib/discord";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ success: true, message: "SePay Webhook is active" });
}

function constantTimeEqual(left: string, right: string): boolean {
  const a = Buffer.from(left), b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  const rawBody = await request.text();
  const apiKey = process.env.SEPAY_API_KEY;
  const hmacSecret = process.env.SEPAY_WEBHOOK_SECRET;
  let authenticated = false;
  if (hmacSecret) {
    const timestamp = request.headers.get("x-sepay-timestamp") || "";
    const signature = request.headers.get("x-sepay-signature") || "";
    const expected = `sha256=${createHmac("sha256", hmacSecret).update(`${timestamp}.${rawBody}`).digest("hex")}`;
    authenticated = /^\d+$/.test(timestamp) && Math.abs(Date.now() / 1000 - Number(timestamp)) <= 300 && constantTimeEqual(signature, expected);
  }
  if (!authenticated && apiKey) {
    authenticated = constantTimeEqual(request.headers.get("authorization") || "", `Apikey ${apiKey}`);
  }
  if (!authenticated) return NextResponse.json({ error: "Unauthorized webhook" }, { status: 401 });

  try {
    const body: Record<string, unknown> = JSON.parse(rawBody);
    const txns: Record<string, unknown>[] = Array.isArray(body.data) ? (body.data as Record<string, unknown>[])
      : Array.isArray(body.transactions) ? (body.transactions as Record<string, unknown>[])
      : body.id !== undefined ? [body] : [];
    for (const txn of txns) {
      const eventId = txn.id;
      if (eventId === undefined || eventId === null || !/^\d+$/.test(String(eventId))) {
        return NextResponse.json({ error: "Missing SePay event id" }, { status: 400 });
      }
      const eid = `sepay-${String(eventId)}`;
      try {
        await prisma.webhookEvent.create({ data: { eventId: eid, source: "sepay", status: "processing" } });
      } catch {
        const prior = await prisma.webhookEvent.findUnique({ where: { eventId: eid } });
        if (prior?.status === "processed") continue;
        return NextResponse.json({ error: "Event is being processed; retry later" }, { status: 503 });
      }
      try {
        const transferType = String(txn.transferType || "in").toLowerCase();
        if (transferType === "in") {
          const description = String(txn.content || txn.description || "");
          const amount = Number(txn.transferAmount ?? txn.amount ?? 0);
          if (Number.isSafeInteger(amount) && amount > 0) {
            const code = (typeof txn.code === "string" && txn.code.trim()) ? txn.code.trim() : extractOrderCode(description);
            // (1) QR cũ có mã LB → khớp theo mã; (2) QR mới nội dung cố định
            // "Ung Ho GumballZ Bio" (không mã) → khớp pending mới nhất cùng số tiền trong 60 phút.
            let pending = null;
            if (code) {
              pending = await prisma.donation.findFirst({ where: { code, status: "pending" }, include: { profile: true } });
              if (pending && pending.amount !== amount) pending = null;
            }
            if (!pending) {
              pending = await prisma.donation.findFirst({
                where: { amount, status: "pending", createdAt: { gte: new Date(Date.now() - 60 * 60 * 1000) } },
                orderBy: { createdAt: "desc" },
                include: { profile: true },
              });
            }
            if (pending) {
              const late = Date.now() - new Date(pending.createdAt).getTime() > 10 * 60 * 1000;
              const updated = await prisma.donation.updateMany({ where: { id: pending.id, status: "pending" }, data: { status: late ? "late_payment" : "success", transactionId: eid, metadata: { ...(pending.metadata as object ?? {}), bank_desc: description, source: "sepay" } } });
              if (updated.count > 0) {
                await notifyDonationCompleted({ userId: pending.profile?.username ?? pending.profileId ?? "unknown", amount, orderCode: pending.code, transactionId: pending.id, status: "approved", autoCompletedVia: "sepay", timestamp: new Date().toISOString() });
              }
            }
          }
        }
        await prisma.webhookEvent.update({ where: { eventId: eid }, data: { status: "processed", processedAt: new Date() } });
      } catch (e) {
        await prisma.webhookEvent.deleteMany({ where: { eventId: eid, status: "processing" } }).catch(() => {});
        throw e;
      }
    }
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error("SePay webhook processing failed:", e);
    return NextResponse.json({ error: "Internal Error" }, { status: 500 });
  }
}
