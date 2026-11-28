// GET /api/author-support — thông tin ngân hàng công khai của ADMIN (chủ site)
// để popup ủng hộ ở footer tạo QR VietQR động. Chỉ trả BANK_ID / số TK / tên
// chủ TK từ env — đây là thông tin nhận tiền, giống như mã QR công khai trên
// gumballz-website, KHÔNG chứa secret. Khi env chưa set thì enabled=false và
// popup sẽ báo admin chưa cấu hình ngân hàng.
import { resolveBankConfig } from "@/lib/donation";

export const dynamic = "force-dynamic";

export async function GET() {
  const bank = resolveBankConfig(undefined);
  if (!bank) return Response.json({ enabled: false });
  return Response.json({
    enabled: true,
    bank: bank.bankId,
    accountNumber: bank.accountNo,
    accountName: bank.accountName,
  });
}
