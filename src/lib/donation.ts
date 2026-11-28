// Ủng hộ — VietQR động qua img.vietqr.io (KHÔNG PayOS ở phase này).
// Mỗi lần ủng hộ sinh mã mới LB + random, QR đổi theo số tiền + mã đó.
import { z } from "zod";

export function newDonationCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `LB${s}`;
}

export const donationAmountSchema = z.number().int().min(1000, "Tối thiểu 1.000đ").max(50_000_000, "Tối đa 50.000.000đ");

export type BankConfig = { bankId: string; accountNo: string; accountName: string };

/** URL ảnh QR VietQR động: https://img.vietqr.io/image/{BANK}-{ACC}-{template}.png?amount=&addInfo=&accountName= */
export function vietQrDynamicUrl(cfg: BankConfig, amount: number, code: string, template = "compact2"): string {
  const q = new URLSearchParams({ amount: String(amount), addInfo: code, accountName: cfg.accountName });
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
