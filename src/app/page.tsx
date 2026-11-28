// Landing: hero + 21 preset + tính năng + footer (có link ủng hộ tác giả Linkbio).
// Style: neo-brutalism + bento grid — viền đen đậm, hard shadow, màu accent tươi, nút vuông.
import Link from "next/link";
import { PRESETS } from "@/lib/theme";
import { siteHost } from "@/lib/utils";
import { AUTHOR_SUPPORT_URL } from "@/components/SupportButton";

const FEATURES = [
  { icon: "🎨", title: "21 giao diện", desc: "Theme là JSON token — đổi màu, font, nút, cover, avatar, hiệu ứng, nhạc nền trong 1 nốt nhạc. Tất cả đều miễn phí.", bg: "bg-[#FFD500]", span: "lg:col-span-2" },
  { icon: "🔗", title: "20 loại block", desc: "Link, card, mạng xã hội, video, gallery, audio, lịch, testimonial, menu giá, file, form email, đếm ngược, FAQ, chat Zalo...", bg: "bg-white", span: "" },
  { icon: "🌍", title: "Cộng đồng", desc: "Khám phá mẫu của người khác, tim yêu thích, bấm “Dùng mẫu này” để áp theme về trang của bạn.", bg: "bg-[#FF6EC7]", span: "" },
  { icon: "📷", title: "QR + Chia sẻ", desc: "QR của trang và từng link, sao chép 1 chạm, chia sẻ native trên mobile.", bg: "bg-white", span: "" },
  { icon: "📊", title: "Thống kê thật", desc: "Lượt xem, nhấp, theo ngày, quốc gia, nguồn, thiết bị — xuất CSV.", bg: "bg-[#22D3EE]", span: "" },
  { icon: "♥", title: "Ủng hộ VietQR/MoMo", desc: "Nút ủng hộ với VietQR tự sinh, MoMo, chuyển khoản — bạn tự cấu hình.", bg: "bg-white", span: "" },
  { icon: "🌐", title: "Tên miền riêng + SEO", desc: "Tên miền riêng, Open Graph động, UTM tự động, pixel GA/Meta/TikTok.", bg: "bg-[#C084FC]", span: "lg:col-span-2" },
];

const BTN = "border-2 border-black font-black shadow-[4px_4px_0_#000] transition active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0_#000]";

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#FFF9DB] text-black">
      <header className="border-b-2 border-black bg-[#FFD500]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <span className="bg-black px-2 py-1 text-2xl font-black text-[#FFD500]">linkbio</span>
          <div className="flex gap-2">
            <Link href="/dang-nhap" className={`${BTN} bg-white px-5 py-2.5`}>Đăng nhập</Link>
            <Link href="/dang-nhap?mode=register" className={`${BTN} bg-black px-5 py-2.5 text-white`}>Tạo trang miễn phí</Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5">
        {/* Hero bento */}
        <section className="grid gap-4 py-10 lg:grid-cols-3">
          <div className="border-2 border-black bg-white p-6 shadow-[6px_6px_0_#000] sm:p-8 lg:col-span-2 lg:row-span-2">
            <p className="inline-block border-2 border-black bg-[#FF6EC7] px-2 py-1 text-xs font-black uppercase tracking-wide">Miễn phí · Không paywall</p>
            <h1 className="mt-4 max-w-2xl text-4xl font-black leading-tight sm:text-6xl">Mọi liên kết của bạn,<br />trong một trang.</h1>
            <p className="mt-4 max-w-xl text-lg font-semibold text-neutral-600">Trang link-in-bio tiếng Việt: nhanh, đẹp, 21 phong cách, QR, thống kê và nút ủng hộ VietQR — miễn phí, không paywall.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/dang-nhap?mode=register" className={`${BTN} bg-[#FFD500] px-7 py-3.5`}>Tạo trang của bạn →</Link>
              <Link href="/minhanh" className={`${BTN} bg-white px-7 py-3.5`}>Xem trang mẫu</Link>
              <Link href="/cong-dong" className={`${BTN} bg-black px-7 py-3.5 text-white`}>🌍 Khám phá Cộng đồng</Link>
            </div>
            <p className="mt-6 inline-block border-2 border-black bg-[#FFF9DB] px-3 py-1.5 font-mono text-sm font-bold">{siteHost()}/minhanh</p>
          </div>
          {/* Ô demo trang mẫu */}
          <div className="border-2 border-black bg-[#FF6EC7] p-5 shadow-[6px_6px_0_#000]">
            <div className="mx-auto flex w-40 flex-col items-center gap-2 border-2 border-black bg-white p-4 shadow-[4px_4px_0_#000]">
              <div className="h-12 w-12 border-2 border-black bg-[#FFD500]" />
              <p className="font-black">Minh Anh</p>
              <div className="h-7 w-full border-2 border-black bg-[#FFD500]" />
              <div className="h-7 w-full border-2 border-black bg-white" />
              <div className="h-7 w-full border-2 border-black bg-[#22D3EE]" />
            </div>
            <p className="mt-4 text-center text-sm font-black">Trang của bạn, đúng chất của bạn.</p>
          </div>
          {/* Ô số liệu */}
          <div className="flex flex-col justify-between gap-4 border-2 border-black bg-black p-5 text-white shadow-[6px_6px_0_#FF6EC7]">
            <p className="text-4xl font-black">21 <span className="text-[#FFD500]">phong cách</span></p>
            <p className="text-4xl font-black">20 <span className="text-[#FF6EC7]">loại block</span></p>
            <p className="text-4xl font-black">0đ <span className="text-[#22D3EE]">— miễn phí</span></p>
          </div>
          {/* Dải strip */}
          <div className="border-2 border-black bg-white p-4 text-center font-black shadow-[6px_6px_0_#000] lg:col-span-3">
            ⚡ Tạo trang trong 1 phút · QR riêng · Thống kê thật · VietQR ủng hộ · Không cần thẻ
          </div>
        </section>
        {/* Tính năng bento */}
        <section className="grid gap-4 pb-16 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className={`${f.bg} ${f.span} border-2 border-black p-6 shadow-[4px_4px_0_#000]`}>
              <p className="text-3xl">{f.icon}</p>
              <h3 className="mt-3 text-lg font-black">{f.title}</h3>
              <p className="mt-1 font-semibold text-neutral-700">{f.desc}</p>
            </div>
          ))}
        </section>
        {/* Preset */}
        <section className="pb-16">
          <h2 className="text-center text-2xl font-black sm:text-3xl">21 phong cách, 1 cú nhấp — tất cả miễn phí</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {PRESETS.map((p) => (
              <div key={p.id} className="overflow-hidden border-2 border-black bg-white shadow-[4px_4px_0_#000]">
                <div className="flex h-24 items-end justify-center border-b-2 border-black pb-3" style={{ background: p.cover.type === "gradient" ? `linear-gradient(135deg, ${p.colors.accent}, ${p.colors.accent2 ?? p.colors.accent})` : p.colors.background }}>
                  <div className="h-10 w-10 border-2 border-black" style={{ background: p.colors.accent }} />
                </div>
                <p className="px-4 py-3 text-center text-sm font-black">{p.name}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <footer className="border-t-2 border-black bg-black py-8 text-center text-sm font-semibold text-white">
        <p>© 2026 Linkbio — Làm bởi người Việt, cho người Việt.</p>
        <p className="mt-1 text-xs opacity-70">Made with Linkbio · by <a href={AUTHOR_SUPPORT_URL} target="_blank" rel="noopener noreferrer" className="font-bold text-[#FFD500] underline">GumballZ</a></p>
        <p className="mt-2">♥ <a href={AUTHOR_SUPPORT_URL} target="_blank" rel="noopener noreferrer" className="font-bold text-[#FF6EC7] underline">Ủng hộ nhà phát triển Linkbio</a> <span className="text-white/50">(link của tác giả Linkbio)</span></p>
      </footer>
    </div>
  );
}
