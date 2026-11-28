import { describe, it, expect } from "vitest";
import { isSafeUrl, usernameSchema, isBlockActive, withUtm, vietQrImageUrl, blockConfigSchema, profileUpdateSchema } from "./validation";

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
  it("tuỳ chỉnh nút (btn*): link/chat/file/tip chấp nhận đủ field, block cũ không có vẫn qua", () => {
    const full = { type: "link", title: "Shop", url: "https://shop.vn", btnSize: "lg", btnTextColor: "#123456", btnRadius: 4, btnBorder: "thick", btnBg: "gradient", btnColor2: "#FFD53D", btnShadow: "hard", btnAlign: "left", btnIconPos: "right", btnBold: true, btnTextSize: "lg", btnHover: "lift" };
    expect(blockConfigSchema.safeParse(full).success).toBe(true);
    expect(blockConfigSchema.safeParse({ type: "chat", platform: "zalo", label: "Chat", url: "https://zalo.me/1", btnSize: "sm" }).success).toBe(true);
    expect(blockConfigSchema.safeParse({ type: "file", fileUrl: "https://x/f.pdf", fileName: "f.pdf", btnBg: "outline" }).success).toBe(true);
    expect(blockConfigSchema.safeParse({ type: "tip", title: "Ủng hộ", btnHover: "zoom" }).success).toBe(true);
    // Block cũ không có btn* vẫn hợp lệ.
    expect(blockConfigSchema.safeParse({ type: "link", title: "Cũ", url: "https://x.vn" }).success).toBe(true);
    // Giá trị sai thì chặn: bo góc vượt 60, màu không phải hex, enum lạ.
    expect(blockConfigSchema.safeParse({ ...full, btnRadius: 99 }).success).toBe(false);
    expect(blockConfigSchema.safeParse({ ...full, btnTextColor: "red" }).success).toBe(false);
    expect(blockConfigSchema.safeParse({ ...full, btnHover: "spin" }).success).toBe(false);
  });
  it("hiệu ứng ảnh (img*): image/gallery/card chấp nhận đủ field, block cũ không có vẫn qua", () => {
    const svg = "https://picsum.photos/seed/linkbio-test/600/400";
    const full = { type: "image", imageUrl: svg, caption: "Test",
      imgKenBurns: "panLeft", imgKenBurnsSpeed: "fast", imgReveal: "up", imgParallax: true,
      imgHover: "zoom", imgFilter: "sepia", imgRatio: "16:9", imgRadius: 12, imgShadow: "soft", imgOverlay: "strong" };
    expect(blockConfigSchema.safeParse(full).success).toBe(true);
    expect(blockConfigSchema.safeParse({ type: "gallery", images: [svg, svg], imgFilter: "bw", imgRatio: "1:1" }).success).toBe(true);
    expect(blockConfigSchema.safeParse({ type: "card", title: "Card", url: "https://x.vn", imgOverlay: "light", imgReveal: "fade" }).success).toBe(true);
    // Block cũ không có img* vẫn hợp lệ.
    expect(blockConfigSchema.safeParse({ type: "image", imageUrl: svg }).success).toBe(true);
    // Giá trị sai thì chặn.
    expect(blockConfigSchema.safeParse({ ...full, imgRadius: 99 }).success).toBe(false);
    expect(blockConfigSchema.safeParse({ ...full, imgKenBurns: "spin" }).success).toBe(false);
    expect(blockConfigSchema.safeParse({ ...full, imgRatio: "2:1" }).success).toBe(false);
  });
  it("tuỳ chỉnh nút đợt 2 (btn* mới): màu viền + độ dày mới, in hoa/nghiêng, khoảng cách chữ, màu hover, cỡ/ẩn icon, chiều rộng, font, độ trong suốt", () => {
    const full2 = { type: "link", title: "Shop", url: "https://shop.vn",
      btnBorder: "medium", btnBorderColor: "#00AA00", btnUpper: true, btnItalic: true, btnSpacing: "xwide",
      btnHoverBg: "#00FF00", btnHoverText: "#0000FF", btnIconSize: "lg", btnHideIcon: true,
      btnWidth: "fit", btnFont: "playfair", btnOpacity: 60 };
    expect(blockConfigSchema.safeParse(full2).success).toBe(true);
    expect(blockConfigSchema.safeParse({ ...full2, btnBorder: "thin" }).success).toBe(true);
    expect(blockConfigSchema.safeParse({ ...full2, btnBorderColor: "green" }).success).toBe(false);
    expect(blockConfigSchema.safeParse({ ...full2, btnHoverBg: "#GGGGGG" }).success).toBe(false);
    expect(blockConfigSchema.safeParse({ ...full2, btnFont: "comic-sans" }).success).toBe(false);
    expect(blockConfigSchema.safeParse({ ...full2, btnOpacity: 49 }).success).toBe(false);
    expect(blockConfigSchema.safeParse({ ...full2, btnOpacity: 101 }).success).toBe(false);
    expect(blockConfigSchema.safeParse({ ...full2, btnSpacing: "huge" }).success).toBe(false);
    expect(blockConfigSchema.safeParse({ ...full2, btnWidth: "half" }).success).toBe(false);
  });
  it("ẩn lượt xem: profileUpdateSchema chấp nhận hideViewCount boolean, chặn kiểu sai", () => {
    expect(profileUpdateSchema.safeParse({ hideViewCount: true }).success).toBe(true);
    expect(profileUpdateSchema.safeParse({ hideViewCount: false }).success).toBe(true);
    expect(profileUpdateSchema.safeParse({}).success).toBe(true);
    expect(profileUpdateSchema.safeParse({ hideViewCount: "yes" }).success).toBe(false);
  });
});
