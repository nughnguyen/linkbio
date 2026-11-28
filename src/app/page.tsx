// Landing: hero + 12 preset + tính năng + footer (có link ủng hộ tác giả Linkbio).
import Link from "next/link";
import { PRESETS } from "@/lib/theme";
import { AUTHOR_SUPPORT_URL } from "@/components/SupportButton";

const FEATURES = [
  { icon: "🎨", title: "20 giao diện", desc: "Theme là JSON token — đổi màu, font, nút, cover, avatar, hiệu ứng, nhạc nền trong 1 nốt nhạc. Tất cả đều miễn phí." },
  { icon: "🔗", title: "20 loại block", desc: "Link, card, mạng xã hội, video, gallery, audio, lịch, testimonial, menu giá, file, form email, đếm ngược, FAQ, chat Zalo..." },
  { icon: "🌍", title: "Cộng đồng", desc: "Khám phá mẫu của người khác, tim yêu thích, bấm “Dùng mẫu này” để áp theme về trang của bạn." },
  { icon: "📷", title: "QR + Chia sẻ", desc: "QR của trang và từng link, sao chép 1 chạm, chia sẻ native trên mobile." },
  { icon: "📊", title: "Thống kê thật", desc: "Lượt xem, nhấp, theo ngày, quốc gia, nguồn, thiết bị — xuất CSV." },
  { icon: "♥", title: "Ủng hộ VietQR/MoMo", desc: "Nút ủng hộ với VietQR tự sinh, MoMo, chuyển khoản — bạn tự cấu hình." },
  { icon: "🌐", title: "Tên miền riêng + SEO", desc: "Tên miền riêng, Open Graph động, UTM tự động, pixel GA/Meta/TikTok." },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#FAF9F5] text-neutral-900">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <span className="text-2xl font-extrabold">linkbio</span>
        <div className="flex gap-2">
          <Link href="/dang-nhap" className="rounded-full bg-neutral-900 px-5 py-2.5 font-semibold text-white">Đăng nhập</Link>
          <Link href="/dang-nhap?mode=register" className="rounded-full bg-violet-600 px-5 py-2.5 font-semibold text-white">Tạo trang miễn phí</Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5">
        <section className="py-14 text-center sm:py-20">
          <h1 className="mx-auto max-w-3xl text-4xl font-extrabold leading-tight sm:text-6xl">Mọi liên kết của bạn,<br />trong một trang.</h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-neutral-500">Trang link-in-bio tiếng Việt: nhanh, đẹp, 20 phong cách, QR, thống kê và nút ủng hộ VietQR — miễn phí, không paywall.</p>
          <div className="mt-8 flex justify-center gap-3">
            <Link href="/dang-nhap?mode=register" className="rounded-full bg-violet-600 px-7 py-3.5 font-bold text-white">Tạo trang của bạn →</Link>
            <Link href="/minhanh" className="rounded-full bg-white px-7 py-3.5 font-bold shadow">Xem trang mẫu</Link>
            <Link href="/cong-dong" className="rounded-full bg-white px-7 py-3.5 font-bold shadow">🌍 Khám phá Cộng đồng</Link>
          </div>
        </section>
        <section className="grid gap-4 pb-16 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-3xl bg-white p-6 shadow-sm">
              <p className="text-3xl">{f.icon}</p>
              <h3 className="mt-3 text-lg font-bold">{f.title}</h3>
              <p className="mt-1 text-neutral-500">{f.desc}</p>
            </div>
          ))}
        </section>
        <section className="pb-16">
          <h2 className="text-center text-2xl font-extrabold">20 phong cách, 1 cú nhấp — tất cả miễn phí</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {PRESETS.map((p) => (
              <div key={p.id} className="overflow-hidden rounded-3xl bg-white shadow-sm">
                <div className="flex h-24 items-end justify-center pb-3" style={{ background: p.cover.type === "gradient" ? `linear-gradient(135deg, ${p.colors.accent}, ${p.colors.accent2 ?? p.colors.accent})` : p.colors.background }}>
                  <div className="h-10 w-10 rounded-full border-2 border-white" style={{ background: p.colors.accent }} />
                </div>
                <p className="px-4 py-3 text-center text-sm font-bold">{p.name}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <footer className="border-t bg-white py-8 text-center text-sm text-neutral-500">
        <p>© 2026 Linkbio — Làm bởi người Việt, cho người Việt.</p>
        <p className="mt-1 text-xs opacity-60">Made with Linkbio · by <a href={AUTHOR_SUPPORT_URL} target="_blank" rel="noopener noreferrer" className="font-semibold underline">GumballZ</a></p>
        <p className="mt-2">♥ <a href={AUTHOR_SUPPORT_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-pink-600 underline">Ủng hộ nhà phát triển Linkbio</a> <span className="text-neutral-400">(link của tác giả Linkbio)</span></p>
      </footer>
    </div>
  );
}
