// Landing: hero + 22 preset + tính năng + footer.
// Style: Meme Me — giấy kem + chấm dot, hồng/vàng/mint, viền tối 2px + hard shadow, chữ extra-bold.
import Link from "next/link";
import { PRESETS } from "@/lib/theme";
import AuthorSupport from "@/components/AuthorSupport";

const FEATURES = [
  { icon: "🎨", title: "22 giao diện", desc: "Theme là JSON token — đổi màu, font, nút, cover, avatar, hiệu ứng, nhạc nền trong 1 nốt nhạc. Tất cả đều miễn phí.", span: "lg:col-span-2" },
  { icon: "🔗", title: "20 loại block", desc: "Link, card, mạng xã hội, video, gallery, audio, lịch, testimonial, menu giá, file, form email, đếm ngược, FAQ, chat Zalo...", span: "" },
  { icon: "🌍", title: "Cộng đồng", desc: "Khám phá mẫu của người khác, tim yêu thích, bấm “Dùng mẫu này” để áp theme về trang của bạn.", span: "" },
  { icon: "📷", title: "QR + Chia sẻ", desc: "QR của trang và từng link, sao chép 1 chạm, chia sẻ native trên mobile.", span: "" },
  { icon: "📊", title: "Thống kê thật", desc: "Lượt xem, nhấp, theo ngày, quốc gia, nguồn, thiết bị — xuất CSV.", span: "" },
  { icon: "♥", title: "Ủng hộ VietQR/MoMo", desc: "Nút ủng hộ với VietQR tự sinh, MoMo, chuyển khoản — bạn tự cấu hình.", span: "" },
  { icon: "🌐", title: "Tên miền riêng + SEO", desc: "Tên miền riêng, Open Graph động, UTM tự động, pixel GA/Meta/TikTok.", span: "lg:col-span-2" },
];

const STEPS = [
  { n: "1", bg: "mm-card-yellow", rot: "-rotate-2", title: "Tạo tài khoản", desc: "Email là xong — miễn phí, không cần thẻ, chưa tới 1 phút." },
  { n: "2", bg: "mm-card-lavender", rot: "rotate-1", title: "Thêm liên kết", desc: "Link, video, gallery, form, FAQ... kéo thả là xếp xong." },
  { n: "3", bg: "mm-card-mint", rot: "-rotate-1", title: "Chia sẻ cho cả làng xem", desc: "Một link duy nhất bỏ vào bio — QR riêng, thống kê thật." },
];

const MARQUEE = "Tạo trang ✦ Miễn phí ✦ 22 phong cách ✦ QR riêng ✦ Thống kê thật ✦ VietQR ủng hộ ✦ ";

function Logo({ size = "h-10 w-10 text-xl" }: { size?: string }) {
  return <span className={`mm-logo ${size}`}>G</span>;
}

export default function Landing() {
  return (
    <div className="min-h-screen text-[#211D33]">
      <header className="sticky top-0 z-40 border-b-2 border-[#211D33] bg-[#FFF8E6]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-5">
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <Logo size="h-8 w-8 text-base sm:h-10 sm:w-10 sm:text-xl" />
            <span className="text-lg font-black tracking-tight sm:text-2xl">GumballZ Bio</span>
          </Link>
          <nav className="hidden items-center gap-5 font-bold md:flex">
            <Link href="/cong-dong" className="hover:text-[#D6336C]">Cộng đồng</Link>
            <Link href="/cong-dong/yeu-thich" className="hover:text-[#D6336C]">Yêu thích</Link>
          </nav>
          <div className="flex shrink-0 gap-2">
            <Link href="/dang-nhap" className="mm-btn mm-btn-yellow mm-btn-sm mm-hide-mobile whitespace-nowrap">Đăng nhập</Link>
            <Link href="/dang-nhap?mode=register" className="mm-btn mm-btn-pink mm-btn-sm whitespace-nowrap">Tạo trang<span className="hidden sm:inline">&nbsp;miễn phí</span></Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero 2 cột */}
        <section className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:py-14 lg:grid-cols-[1.05fr_.95fr] lg:items-center">
          <div className="min-w-0">
            <p className="mm-sticker bg-[#A8E6CF]">✦ Miễn phí · Không paywall</p>
            <h1 className="mt-5 text-[32px] font-black leading-[1.05] tracking-tight sm:text-6xl lg:text-[64px]">
              Mọi liên kết của bạn, <span className="mm-hl mm-hl-pink">trong một trang.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg font-medium leading-relaxed text-[#6E6A7A]">
              Trang link-in-bio tiếng Việt: nhanh, đẹp, 22 phong cách, QR, thống kê và nút ủng hộ VietQR — miễn phí, không paywall.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/dang-nhap?mode=register" className="mm-btn mm-btn-pink px-7 py-3.5 text-base">Tạo trang của bạn →</Link>
              <Link href="/cong-dong" className="mm-btn mm-btn-white px-7 py-3.5 text-base">Khám phá Cộng đồng</Link>
            </div>
          </div>
          {/* Collage demo nghiêng + sticker */}
          <div className="relative mx-auto w-full min-w-0 max-w-sm">
            <div className="mm-card rotate-2 p-5">
              <div className="flex flex-col items-center gap-2">
                <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#211D33] bg-[#FF5FA2] text-xl font-black text-white shadow-[3px_3px_0_#211D33]">G</div>
                <p className="text-lg font-black">GumballZ</p>
                <div className="h-9 w-full rounded-full border-2 border-[#211D33] bg-[#FF5FA2]" />
                <div className="h-9 w-full rounded-full border-2 border-[#211D33] bg-white" />
                <div className="h-9 w-full rounded-full border-2 border-[#211D33] bg-[#FFD53D]" />
              </div>
            </div>
            <span className="mm-sticker absolute -left-2 top-6 -rotate-6 bg-white sm:-left-4">✦ 22 phong cách</span>
            <span className="mm-sticker absolute -right-1 bottom-16 rotate-3 bg-[#FFE98A] sm:-right-3">QR riêng ✦</span>
            <span className="mm-sticker absolute -bottom-3 left-6 -rotate-2 bg-[#A8E6CF]">Miễn phí 100%</span>
          </div>
        </section>

        {/* Marquee xanh nghiêng */}
        <div className="mm-marquee py-3" aria-hidden="true">
          <div className="mm-marquee-track">
            <span className="whitespace-nowrap text-sm font-black uppercase tracking-wider text-white">{MARQUEE.repeat(3)}</span>
            <span className="whitespace-nowrap text-sm font-black uppercase tracking-wider text-white">{MARQUEE.repeat(3)}</span>
          </div>
        </div>

        {/* 3 bước */}
        <section className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
          <h2 className="text-center text-3xl font-black tracking-tight sm:text-5xl">
            Ba bước là <span className="mm-hl mm-hl-mint">có trang</span>
          </h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n} className={`mm-card ${s.bg} ${s.rot} p-6`}>
                <span className="mm-sticker bg-white">Bước {s.n}</span>
                <h3 className="mt-4 text-2xl font-black">{s.title}</h3>
                <p className="mt-2 font-medium leading-relaxed text-[#211D33]/75">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Band vàng: kho mẫu */}
        <section className="border-y-2 border-[#211D33] bg-[#FFD53D] py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-5">
            <h2 className="text-center text-3xl font-black tracking-tight sm:text-5xl">
              Chưa có ý tưởng? <span className="mm-hl bg-white">Lục kho mẫu</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-center text-lg font-semibold text-[#211D33]/75">
              22 phong cách làm sẵn — thích mẫu nào thì bấm “Dùng mẫu này” để áp theme về trang của bạn.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-2">
              {["Sáng tối giản", "Neon tối", "Kẹo pastel", "Biển dịu", "Cyberpunk"].map((t) => (
                <span key={t} className="mm-sticker bg-white">{t}</span>
              ))}
            </div>
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {PRESETS.map((p) => (
                <div key={p.id} className="mm-card overflow-hidden">
                  <div className="flex h-24 items-end justify-center border-b-2 border-[#211D33] pb-3" style={{ background: p.cover.type === "gradient" ? `linear-gradient(135deg, ${p.colors.accent}, ${p.colors.accent2 ?? p.colors.accent})` : p.colors.background }}>
                    <div className="h-10 w-10 rounded-full border-2 border-[#211D33]" style={{ background: p.colors.accent }} />
                  </div>
                  <p className="px-4 py-3 text-center text-sm font-black">{p.name}</p>
                </div>
              ))}
            </div>
            <div className="mt-10 text-center">
              <Link href="/cong-dong" className="mm-btn mm-btn-pink px-7 py-3.5 text-base">Mở kho mẫu →</Link>
            </div>
          </div>
        </section>

        {/* Tính năng */}
        <section className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
          <h2 className="text-center text-3xl font-black tracking-tight sm:text-5xl">
            Mọi thứ bạn cần, <span className="mm-hl mm-hl-lavender">gói gọn</span>
          </h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className={`mm-card p-6 transition hover:-translate-y-1 hover:-rotate-1 ${f.span}`}>
                <p className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#211D33] bg-[#FFE98A] text-2xl shadow-[3px_3px_0_#211D33]">{f.icon}</p>
                <h3 className="mt-4 text-xl font-black">{f.title}</h3>
                <p className="mt-1 font-medium leading-relaxed text-[#6E6A7A]">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA hồng khổng lồ */}
        <section className="mx-auto max-w-6xl px-5 pb-20">
          <div className="mm-card mm-card-pink relative p-8 text-center sm:p-12" style={{ boxShadow: "8px 8px 0 #211D33" }}>
            <span className="mm-sticker absolute -left-2 -top-4 -rotate-12 bg-white text-base sm:-left-5">🎉</span>
            <span className="mm-sticker absolute -bottom-4 -right-2 rotate-12 bg-[#FFD53D] text-base sm:-right-5">💖</span>
            <h2 className="text-3xl font-black tracking-tight sm:text-5xl">
              Tới lượt trang của bạn <span className="mm-hl bg-white">lên sóng</span>
            </h2>
            <p className="mx-auto mt-4 max-w-md text-lg font-bold text-[#211D33]/80">Tạo trang, thêm link, chia sẻ — chưa tới một phút.</p>
            <Link href="/dang-nhap?mode=register" className="mm-btn mm-btn-yellow mt-8 px-8 py-4 text-lg">Tạo trang miễn phí →</Link>
          </div>
        </section>
      </main>

      <footer className="border-t-2 border-[#211D33] bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:grid-cols-3">
          <div>
            <p className="flex items-center gap-2.5 text-xl font-black tracking-tight"><Logo size="h-9 w-9 text-lg" /> GumballZ Bio</p>
            <p className="mt-3 max-w-xs text-sm font-medium leading-relaxed text-[#6E6A7A]">Mọi liên kết của bạn, trong một trang. Miễn phí, không paywall — làm bởi người Việt, cho người Việt.</p>
          </div>
          <div>
            <p className="text-sm font-black uppercase tracking-wide text-[#6E6A7A]">Khám phá</p>
            <ul className="mt-3 space-y-2 text-sm font-bold">
              <li><Link href="/dang-nhap?mode=register" className="hover:text-[#D6336C]">Tạo trang miễn phí</Link></li>
              <li><Link href="/cong-dong" className="hover:text-[#D6336C]">Cộng đồng</Link></li>
              <li><Link href="/dang-nhap" className="hover:text-[#D6336C]">Đăng nhập</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-black uppercase tracking-wide text-[#6E6A7A]">Ủng hộ</p>
            <p className="mt-3 text-sm font-medium text-[#6E6A7A]">Thích GumballZ Bio? Ủng hộ tác giả một ly cà phê qua VietQR.</p>
            <AuthorSupport label="♥ Ủng hộ GumballZ" className="mm-btn mm-btn-pink mt-4 px-5 py-2.5 text-sm" />
          </div>
        </div>
        <div className="border-t border-[#211D33]/15 px-4 py-4 text-center text-xs font-medium text-[#6E6A7A]">
          © 2026 GumballZ Bio · Made with GumballZ Bio · by <AuthorSupport className="font-bold text-[#D6336C] underline" />
        </div>
      </footer>
    </div>
  );
}
