// Seed demo: user minhanh (mẫu trong file thiết kế gốc) + 3 block + theme Neon tối.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const prisma = new PrismaClient();
async function main() {
  const email = "minhanh@demo.gumballzbio.vercel.app";
  const passwordHash = await bcrypt.hash("demo1234", 12);
  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, name: "Minh Anh", passwordHash },
  });
  const profile = await prisma.profile.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id, username: "minhanh", displayName: "Minh Anh",
      bio: "Content creator · Sài Gòn", address: "12 Nguyễn Huệ, Q.1, TP.HCM",
      openHours: "Mở 8:00–21:00", themeId: "neon-toi",
      supportConfig: { enabled: true, bank: "", accountNumber: "", accountName: "", momo: "", vietQrUrl: "", note: "Cảm ơn bạn đã ủng hộ!" },
      blocks: { create: [
        { type: "link", order: 0, config: { type: "link", title: "Kênh YouTube", url: "https://youtube.com/@minhanh", utm: true } },
        { type: "link", order: 1, config: { type: "link", title: "Cửa hàng", url: "https://shop.minhanh.vn", utm: true } },
        { type: "link", order: 2, isVisible: false, config: { type: "link", title: "Đặt lịch hợp tác", url: "https://cal.com/minhanh", utm: true } },
        { type: "social", order: 3, config: { type: "social", platform: "instagram", handle: "@minhanh", url: "https://instagram.com/minhanh" } },
        { type: "text", order: 4, config: { type: "text", content: "Video mới mỗi thứ 7 hàng tuần. Cảm ơn bạn đã ghé thăm!" } },
      ]},
    },
  });
  // Thêm 2 profile mẫu cho Cộng đồng (shop + game), theme khác nhau, hiển thị công khai.
  const extra = [
    { email: "linhchi@demo.gumballzbio.vercel.app", name: "Linh Chi", username: "linhchi", displayName: "Linh Chi — Tiệm bánh", bio: "Tiệm bánh handmade · Hà Nội", themeId: "keo-pastel", category: "am-thuc", tags: ["banh", "handmade"] },
    { email: "khoi@demo.gumballzbio.vercel.app", name: "Minh Khôi", username: "khoi", displayName: "Minh Khôi — Game thủ", bio: "Stream game mỗi tối · Valorant", themeId: "cyberpunk", category: "game", tags: ["valorant", "stream"] },
  ];
  for (const e of extra) {
    const u = await prisma.user.upsert({ where: { email: e.email }, update: {}, create: { email: e.email, name: e.name, passwordHash } });
    await prisma.profile.upsert({
      where: { userId: u.id }, update: {},
      create: {
        userId: u.id, username: e.username, displayName: e.displayName, bio: e.bio,
        themeId: e.themeId, category: e.category, tags: e.tags, showInCommunity: true, isPublic: true,
        blocks: { create: [
          { type: "link", order: 0, config: { type: "link", title: "Trang chính", url: "https://example.com", utm: true } },
          { type: "social", order: 1, config: { type: "social", platform: "tiktok", handle: `@${e.username}`, url: "https://tiktok.com/@" + e.username } },
        ]},
      },
    });
  }
  console.log("Seed xong:", profile.username, "— đăng nhập", email, "/ demo1234");
}
main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
