// Ủng hộ — VietQR động qua img.vietqr.io (KHÔNG PayOS ở phase này).
// Nội dung chuyển khoản CỐ ĐỊNH cho mọi lượt ủng hộ (không sinh mã ngẫu nhiên
// vào nội dung nữa). Mã LB nội bộ vẫn sinh để lưu DB (cột code unique) và để
// webhook còn đối chiếu được các QR cũ; QR mới đổi theo số tiền, nội dung giữ nguyên.
export const DONATION_CONTENT = "Ung Ho GumballZ Bio";
import { z } from "zod";

export function newDonationCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `LB${s}`;
}

export const donationAmountSchema = z.number().int().min(1000, "Tối thiểu 1.000đ").max(50_000_000, "Tối đa 50.000.000đ");

export type BankConfig = { bankId: string; accountNo: string; accountName: string };

/** URL ảnh QR VietQR động: https://img.vietqr.io/image/{BANK}-{ACC}-{template}.png?amount=&addInfo=&accountName=
 *  Template "qr_only" = QR trơn kiểu PayOS (chỉ mã QR đen trắng, không banner/
 *  chữ ngân hàng như compact/compact2) — đúng kiểu mã PayOS hiện ở trang thanh toán.
 *  addInfo luôn là nội dung cố định DONATION_CONTENT. */
export function vietQrDynamicUrl(cfg: BankConfig, amount: number, template = "qr_only"): string {
  const q = new URLSearchParams({ amount: String(amount), addInfo: DONATION_CONTENT, accountName: cfg.accountName });
  return `https://img.vietqr.io/image/${cfg.bankId}-${cfg.accountNo}-${template}.png?${q.toString()}`;
}

/** Bank config ưu tiên: Cài đặt của user → env BANK_ID/BANK_ACCOUNT_NO/BANK_ACCOUNT_NAME. */
export function resolveBankConfig(userCfg?: { bank?: string | null; accountNumber?: string | null; accountName?: string | null }): BankConfig | null {
  const bankId = userCfg?.bank || process.env.BANK_ID || "";
  const accountNo = userCfg?.accountNumber || process.env.BANK_ACCOUNT_NO || "";
  const accountName = userCfg?.accountName || process.env.BANK_ACCOUNT_NAME || "";
  if (!bankId || !accountNo) return null;
  return { bankId, accountNo, accountName };
}

export const DONATION_AMOUNTS = [10_000, 20_000, 50_000, 100_000, 200_000];
export function formatVnd(n: number): string { return `${n.toLocaleString("vi-VN")}đ`; }
