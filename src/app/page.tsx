// Landing: hero + 22 preset + tính năng + footer (có link ủng hộ tác giả GumballZ Bio).
// Style: bento grid tối giản — nền trung tính, viền mỏng, bóng mờ nhẹ, 1 accent ocean.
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

const CARD = "rounded-2xl border border-neutral-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05),0_8px_24px_rgba(0,0,0,0.05)]";
const BTN = "rounded-full border border-neutral-200 bg-white px-5 py-2.5 font-bold shadow-sm transition hover:shadow";

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#FAFAF9] text-neutral-900">
      <header className="border-b border-neutral-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-5 sm:py-4">
          <span className="shrink-0 text-xl font-black tracking-tight sm:text-2xl">GumballZ Bio</span>
          <div className="flex gap-2">
            <Link href="/dang-nhap" className={`${BTN} whitespace-nowrap px-3 py-2 text-sm sm:px-5 sm:py-2.5 sm:text-base`}>Đăng nhập</Link>
            <Link href="/dang-nhap?mode=register" className="whitespace-nowrap rounded-full bg-[#4E8A9B] px-3 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-[#3E7282] sm:px-5 sm:py-2.5 sm:text-base">Tạo trang<span className="hidden sm:inline"> miễn phí</span></Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5">
        {/* Hero bento */}
        <section className="grid gap-4 py-10 lg:grid-cols-3">
          <div className={`${CARD} p-6 sm:p-8 lg:col-span-2 lg:row-span-2`}>
            <p className="inline-block rounded-full bg-[#EAF3F5] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#3E7282]">Miễn phí · Không paywall</p>
            <h1 className="mt-4 max-w-2xl text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">Mọi liên kết của bạn,<br />trong một trang.</h1>
            <p className="mt-4 max-w-xl text-lg text-neutral-500">Trang link-in-bio tiếng Việt: nhanh, đẹp, 22 phong cách, QR, thống kê và nút ủng hộ VietQR — miễn phí, không paywall.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/dang-nhap?mode=register" className="rounded-full bg-[#4E8A9B] px-7 py-3.5 font-bold text-white shadow-sm transition hover:bg-[#3E7282]">Tạo trang của bạn →</Link>
              <Link href="/cong-dong" className={BTN}>Khám phá Cộng đồng</Link>
            </div>
          </div>
          {/* Ô demo trang mẫu */}
          <div className={`${CARD} bg-neutral-50 p-5`}>
            <div className="mx-auto flex w-40 flex-col items-center gap-2 rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#4E8A9B] text-lg font-black text-white">G</div>
              <p className="font-bold">GumballZ</p>
              <div className="h-7 w-full rounded-md bg-[#4E8A9B]" />
              <div className="h-7 w-full rounded-md border border-neutral-200 bg-white" />
              <div className="h-7 w-full rounded-md bg-neutral-100" />
            </div>
            <p className="mt-4 text-center text-sm font-semibold text-neutral-500">Trang của bạn, đúng chất của bạn.</p>
          </div>
          {/* Ô số liệu */}
          <div className={`${CARD} flex flex-col justify-between gap-4 p-5`}>
            <p className="text-4xl font-extrabold">22 <span className="text-base font-semibold text-neutral-500">phong cách</span></p>
            <p className="text-4xl font-extrabold">20 <span className="text-base font-semibold text-neutral-500">loại block</span></p>
            <p className="text-4xl font-extrabold">0đ <span className="text-base font-semibold text-neutral-500">— miễn phí</span></p>
          </div>
          {/* Dải strip */}
          <div className={`${CARD} p-4 text-center font-semibold text-neutral-600 lg:col-span-3`}>
            Tạo trang trong 1 phút · QR riêng · Thống kê thật · VietQR ủng hộ · Không cần thẻ
          </div>
        </section>
        {/* Tính năng bento */}
        <section className="grid gap-4 pb-16 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className={`${CARD} ${f.span} p-6`}>
              <p className="flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-100 text-2xl">{f.icon}</p>
              <h3 className="mt-3 text-lg font-bold">{f.title}</h3>
              <p className="mt-1 text-neutral-500">{f.desc}</p>
            </div>
          ))}
        </section>
        {/* Preset */}
        <section className="pb-16">
          <h2 className="text-center text-2xl font-extrabold tracking-tight sm:text-3xl">22 phong cách, 1 cú nhấp — tất cả miễn phí</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {PRESETS.map((p) => (
              <div key={p.id} className={`${CARD} overflow-hidden`}>
                <div className="flex h-24 items-end justify-center border-b border-neutral-200 pb-3" style={{ background: p.cover.type === "gradient" ? `linear-gradient(135deg, ${p.colors.accent}, ${p.colors.accent2 ?? p.colors.accent})` : p.colors.background }}>
                  <div className="h-10 w-10 rounded-full border border-black/10" style={{ background: p.colors.accent }} />
                </div>
                <p className="px-4 py-3 text-center text-sm font-bold">{p.name}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <footer className="border-t border-neutral-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:grid-cols-3">
          <div>
            <p className="text-xl font-black tracking-tight">GumballZ <span className="text-[#4E8A9B]">Bio</span></p>
            <p className="mt-2 max-w-xs text-sm text-neutral-500">Mọi liên kết của bạn, trong một trang. Miễn phí, không paywall — làm bởi người Việt, cho người Việt.</p>
          </div>
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-neutral-400">Khám phá</p>
            <ul className="mt-3 space-y-2 text-sm font-semibold">
              <li><Link href="/dang-nhap?mode=register" className="text-neutral-600 hover:text-[#3E7282]">Tạo trang miễn phí</Link></li>
              <li><Link href="/cong-dong" className="text-neutral-600 hover:text-[#3E7282]">Cộng đồng</Link></li>
              <li><Link href="/dang-nhap" className="text-neutral-600 hover:text-[#3E7282]">Đăng nhập</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-neutral-400">Ủng hộ</p>
            <p className="mt-3 text-sm text-neutral-500">Thích GumballZ Bio? Ủng hộ tác giả một ly cà phê qua VietQR.</p>
            <AuthorSupport label="♥ Ủng hộ GumballZ" className="mt-4 inline-block rounded-full bg-[#4E8A9B] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#3E7282]" />
          </div>
        </div>
        <div className="border-t border-neutral-100 px-4 py-4 text-center text-xs text-neutral-400">
          © 2026 GumballZ Bio · Made with GumballZ Bio · by <AuthorSupport className="font-bold text-[#3E7282] underline" />
        </div>
      </footer>
    </div>
  );
}
