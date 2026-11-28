// POST /api/donations { profileId?, amount } — tạo donation pending + mã LB mới,
// trả URL QR VietQR động (img.vietqr.io, amount + addInfo=mã). Không PayOS.
// Không có profileId = ủng hộ ADMIN (chủ site): dùng ngân hàng từ env BANK_*,
// donation lưu với profileId null (webhook iPhone flip theo mã, không cần profile).
// GET (chủ trang): danh sách donation của mình.
import { prisma } from "@/lib/prisma";
import { getSessionUser, jsonError } from "@/lib/server-helpers";
import { newDonationCode, donationAmountSchema, vietQrDynamicUrl, resolveBankConfig, DONATION_CONTENT } from "@/lib/donation";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { z } from "zod";

export const dynamic = "force-dynamic";

const createSchema = z.object({ profileId: z.string().min(1).optional(), amount: z.number().int() });

export async function POST(req: Request) {
  const rl = rateLimit(`donate:${clientIp(req)}`, 20, 60_000);
  if (!rl.ok) return jsonError("Thử lại sau 1 phút.", 429);
  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return jsonError("Dữ liệu không hợp lệ");
  const amount = donationAmountSchema.safeParse(parsed.data.amount);
  if (!amount.success) return jsonError(amount.error.issues[0]?.message ?? "Số tiền không hợp lệ");
  const profileId = parsed.data.profileId;
  let bank;
  let profile: { id: string; supportConfig: unknown } | null = null;
  if (profileId) {
    profile = await prisma.profile.findUnique({ where: { id: profileId } });
    if (!profile) return jsonError("Trang không tồn tại.", 404);
    bank = resolveBankConfig((profile.supportConfig as { bank?: string | null; accountNumber?: string | null; accountName?: string | null } | null) ?? undefined);
  } else {
    // Ủng hộ admin (footer): ngân hàng của chủ site từ env BANK_*.
    bank = resolveBankConfig(undefined);
  }
  if (!bank) return jsonError("Chủ trang chưa cấu hình ngân hàng nhận ủng hộ.", 503);
  const code = newDonationCode(); // mã nội bộ (DB unique + đối chiếu QR cũ); KHÔNG đưa vào nội dung CK nữa.
  const donation = await prisma.donation.create({
    data: { profileId: profile?.id ?? null, code, amount: amount.data, status: "pending", description: DONATION_CONTENT },
  });
  return Response.json({
    donationId: donation.id, code, content: DONATION_CONTENT, amount: amount.data,
    qrUrl: vietQrDynamicUrl(bank, amount.data),
    bankName: bank.bankId, accountNo: bank.accountNo, accountName: bank.accountName,
  });
}

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user?.profile) return jsonError("Chưa đăng nhập", 401);
  const status = new URL(req.url).searchParams.get("status");
  const donations = await prisma.donation.findMany({
    where: { profileId: user.profile.id, ...(status ? { status } : {}) },
    orderBy: { createdAt: "desc" }, take: 100,
  });
  return Response.json({ donations });
}
