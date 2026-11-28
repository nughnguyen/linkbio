import { describe, it, expect } from "vitest";
import { isSafeUrl, usernameSchema, isBlockActive, withUtm, vietQrImageUrl } from "./validation";

describe("validation", () => {
  it("chặn javascript:/data: URL", () => {
    expect(isSafeUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeUrl("data:text/html,<h1>x</h1>")).toBe(false);
    expect(isSafeUrl("https://youtube.com/@minhanh")).toBe(true);
  });
  it("username: cấm tên giữ lại + ký tự lạ", () => {
    expect(usernameSchema.safeParse("admin").success).toBe(false);
    expect(usernameSchema.safeParse("Minh Anh").success).toBe(false);
    expect(usernameSchema.safeParse("minhanh").success).toBe(true);
  });
  it("isBlockActive: tôn trọng lịch hiển thị", () => {
    const now = new Date("2026-11-28T12:00:00Z");
    expect(isBlockActive({ isVisible: true, startsAt: null, endsAt: null }, now)).toBe(true);
    expect(isBlockActive({ isVisible: false, startsAt: null, endsAt: null }, now)).toBe(false);
    expect(isBlockActive({ isVisible: true, startsAt: new Date("2026-12-01T00:00:00Z"), endsAt: null }, now)).toBe(false);
    expect(isBlockActive({ isVisible: true, startsAt: null, endsAt: new Date("2026-11-01T00:00:00Z") }, now)).toBe(false);
  });
  it("withUtm thêm utm_source=gumballzbio", () => {
    expect(withUtm("https://shop.vn", "minhanh")).toContain("utm_source=gumballzbio");
  });
  it("vietQrImageUrl: ưu tiên ảnh upload, rồi tự sinh từ ngân hàng + số TK", () => {
    const cfg = { enabled: true, bank: "OCB", accountNumber: "0123456789", accountName: "NGUYEN VAN A" };
    expect(vietQrImageUrl(cfg, "minhanh")).toContain("img.vietqr.io/image/OCB-0123456789");
    expect(vietQrImageUrl({ ...cfg, vietQrUrl: "https://x/qr.png" }, "minhanh")).toBe("https://x/qr.png");
    expect(vietQrImageUrl({ enabled: true }, "minhanh")).toBeNull();
  });
});
