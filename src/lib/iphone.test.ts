import { describe, it, expect } from "vitest";
import { extractAmount, extractOrderCode, eventIdFor, parseBankNotification } from "./iphone";
import { newDonationCode, vietQrDynamicUrl, DONATION_AMOUNTS } from "./donation";

describe("parse thông báo ngân hàng (iPhone webhook)", () => {
  it("extractAmount: +50.000 VND / +100000đ / số tiền kèm VNĐ", () => {
    expect(extractAmount("TK 0123 +50.000 VND luc 10:20")).toBe(50000);
    expect(extractAmount("Ban nhan duoc +100000đ tu NGUYEN VAN A")).toBe(100000);
    expect(extractAmount("So du tang 20.000 VNĐ")).toBe(20000);
  });
  it("extractAmount: dưới 1.000đ hoặc trên 50tr thì null", () => {
    expect(extractAmount("+500 VND")).toBeNull();
    expect(extractAmount("+99.000.000 VND")).toBeNull();
  });
  it("extractOrderCode: mã LB... (mã ủng hộ Linkbio)", () => {
    expect(extractOrderCode("ND: LB3F9K2Q ung ho minhanh")).toBe("LB3F9K2Q");
    expect(extractOrderCode("không có mã")).toBeNull();
  });
  it("parseBankNotification: gom cả số tiền + mã", () => {
    const r = parseBankNotification("TK 0123 +50.000 VND. ND: LB3F9K2Q");
    expect(r).toEqual({ amount: 50000, code: "LB3F9K2Q" });
  });
  it("eventIdFor: cùng nội dung (khác khoảng trắng) → cùng id; khác nội dung → khác id", () => {
    const a = eventIdFor("TK +50.000 VND LB3F9K2Q");
    expect(eventIdFor("  TK  +50.000 VND LB3F9K2Q ")).toBe(a);
    expect(eventIdFor("TK +20.000 VND LB3F9K2Q")).not.toBe(a);
    expect(a).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe("VietQR động (không PayOS)", () => {
  it("newDonationCode: dạng LB + 6 ký tự, mỗi lần khác nhau", () => {
    const a = newDonationCode(), b = newDonationCode();
    expect(a).toMatch(/^LB[A-Z0-9]{6}$/);
    expect(a).not.toBe(b);
  });
  it("vietQrDynamicUrl: đổi theo số tiền + mã ủng hộ", () => {
    const cfg = { bankId: "OCB", accountNo: "0123456789", accountName: "NGUYEN VAN A" };
    const u1 = vietQrDynamicUrl(cfg, 50000, "LB3F9K2Q");
    const u2 = vietQrDynamicUrl(cfg, 100000, "LB3F9K2Q");
    const u3 = vietQrDynamicUrl(cfg, 50000, "LB7X1P4M");
    expect(u1).toContain("img.vietqr.io");
    expect(u1).toContain("amount=50000");
    expect(u1).toContain("addInfo=LB3F9K2Q");
    expect(u1).not.toBe(u2);
    expect(u1).not.toBe(u3);
  });
  it("DONATION_AMOUNTS có 5 mức gợi ý", () => {
    expect(DONATION_AMOUNTS).toEqual([10000, 20000, 50000, 100000, 200000]);
  });
});
