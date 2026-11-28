// Webhook iPhone — parse + process, theo pattern gumballz-website/app/api/webhook/iphone/.
// iPhone Shortcuts POST nội dung thông báo ngân hàng nguyên văn.
// LƯU Ý: wording thông báo MB Bank CHƯA kiểm chứng với thông báo thật —
// các pattern dưới đây là bản tolerant, cần chỉnh theo 1 mẫu thật trước khi tin hoàn toàn.
import { createHash } from "node:crypto";
import { prisma } from "./prisma";
import { notifyDonationCompleted } from "./discord";

/** Mã ủng hộ GumballZ Bio: LB + 6 ký tự (tương tự pattern GZ... trong gumballz-website). */
export const ORDER_CODE_RE = /\b((?:LB[A-Z0-9]{4,10}|GZ[A-Z0-9]{4,10}|MC[A-Z0-9]{4,10}|KEY[A-Z0-9]{4,20}|TOOL[A-Z0-9]{4,20}))\b/i;
export const MIN_NOTIF_AMOUNT = 1000;
export const MAX_NOTIF_AMOUNT = 50_000_000;

const AMOUNT_PATTERNS: RegExp[] = [
  /\+\s*([\d.,]+)\s*(?:VND|VNĐ|đ)(?![\p{L}\p{N}])/iu,
  /(?:VND|VNĐ)\s*([\d.,]+)/i,
  /([\d.,]+)\s*(?:VND|VNĐ|đ)(?![\p{L}\p{N}])/iu,
];

export function extractAmount(text: string): number | null {
  const t = String(text || "");
  for (const re of AMOUNT_PATTERNS) {
    const m = t.match(re);
    if (!m) continue;
    const amt = Math.floor(Number(String(m[1]).replace(/[.,]/g, "")) || 0);
    if (amt >= MIN_NOTIF_AMOUNT && amt <= MAX_NOTIF_AMOUNT) return amt;
  }
  return null;
}

export function extractOrderCode(text: string): string | null {
  return String(text || "").match(ORDER_CODE_RE)?.[1]?.toUpperCase() ?? null;
}

export function parseBankNotification(text: string): { amount: number | null; code: string | null } {
  return { amount: extractAmount(text), code: extractOrderCode(text) };
}

export function eventIdFor(content: string): string {
  const normalised = String(content || "").trim().replace(/\s+/g, " ");
  return createHash("sha256").update(normalised, "utf8").digest("hex");
}

export type IphoneOutcome =
  | { outcome: "completed"; status: "success" | "late_payment" }
  | { outcome: "ignored" }
  | { outcome: "duplicate" }
  | { outcome: "busy" }
  | { outcome: "already_completed" };

const LATE_AFTER_MS = 10 * 60 * 1000;

async function claimEvent(eventId: string): Promise<"claimed" | "processed" | "processing"> {
  try {
    await prisma.webhookEvent.create({ data: { eventId, source: "iphone", status: "processing" } });
    return "claimed";
  } catch {
    const prior = await prisma.webhookEvent.findUnique({ where: { eventId } });
    if (prior?.status === "processed") return "processed";
    return "processing";
  }
}

/** Xử lý 1 thông báo ngân hàng: dedupe → match donation pending → flip status (UPDATE có điều kiện) → Discord.
 *  Khớp theo 2 cách: (1) QR cũ có mã LB trong nội dung → khớp theo mã;
 *  (2) QR mới nội dung cố định "Ung Ho GumballZ Bio" (không có mã) → khớp
 *  donation pending MỚI NHẤT cùng số tiền trong 60 phút. */
export async function processIphoneNotification(content: string): Promise<IphoneOutcome> {
  const eventId = eventIdFor(content);
  const claim = await claimEvent(eventId);
  if (claim === "processed") return { outcome: "duplicate" };
  if (claim === "processing") return { outcome: "busy" };
  try {
    const { amount, code } = parseBankNotification(content);
    if (!amount) {
      await prisma.webhookEvent.update({ where: { eventId }, data: { status: "processed", processedAt: new Date() } });
      return { outcome: "ignored" };
    }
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
      const late = Date.now() - new Date(pending.createdAt).getTime() > LATE_AFTER_MS;
      const status = late ? "late_payment" : "success";
      const updated = await prisma.donation.updateMany({
        where: { id: pending.id, status: "pending" },
        data: { status, transactionId: eventId, metadata: { ...(pending.metadata as object ?? {}), bank_desc: content, source: "iphone" } },
      });
      await prisma.webhookEvent.update({ where: { eventId }, data: { status: "processed", processedAt: new Date() } });
      if (updated.count === 0) return { outcome: "already_completed" };
      await notifyDonationCompleted({
        userId: pending.profile?.username ?? pending.profileId ?? "unknown", amount, orderCode: pending.code,
        transactionId: pending.id, status: "approved", autoCompletedVia: "iphone", timestamp: new Date().toISOString(),
      });
      return { outcome: "completed", status };
    }
    await prisma.donation.create({ data: { profileId: null, code: code ?? `IGNORED-${eventId.slice(0, 12)}`, amount, status: "ignored_code_not_found", description: content, transactionId: eventId, metadata: { source: "iphone", original_desc: content } } }).catch(() => {});
    await prisma.webhookEvent.update({ where: { eventId }, data: { status: "processed", processedAt: new Date() } });
    return { outcome: "ignored" };
  } catch (e) {
    await prisma.webhookEvent.deleteMany({ where: { eventId, status: "processing" } }).catch(() => {});
    throw e;
  }
}
