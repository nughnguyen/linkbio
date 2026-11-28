// GET — trạng thái cấu hình donate (chủ trang): đã có IPHONE_HOOK_KEY / Discord / ngân hàng chưa.
// KHÔNG trả về giá trị key nào.
import { getSessionUser, jsonError } from "@/lib/server-helpers";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user?.profile) return jsonError("Chưa đăng nhập", 401);
  const cfg = (user.profile.supportConfig as { bank?: string | null; accountNumber?: string | null } | null) ?? null;
  const bankConfigured = Boolean(cfg?.bank && cfg?.accountNumber) || Boolean(process.env.BANK_ID && process.env.BANK_ACCOUNT_NO);
  return Response.json({
    iphoneConfigured: Boolean(process.env.IPHONE_HOOK_KEY),
    discordConfigured: Boolean(process.env.DISCORD_PAYMENT_REVIEW_WEBHOOK_URL),
    bankConfigured,
    webhookUrl: `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/webhook/iphone`,
  });
}
