# GumballZ Bio — Mọi liên kết của bạn, trong một trang

Trang link-in-bio tiếng Việt: Next.js 16 (App Router) + TypeScript + Tailwind 4 + Prisma 7 + PostgreSQL + Auth.js. Theme là **JSON token** — không hard-code CSS theo mẫu.

Repo: **nughnguyen/linkbio** · Deploy: **Vercel**.

## Tính năng

- **Trang công khai `/{username}`** — SSR, SEO + Open Graph động, mobile max-width 480px căn giữa, desktop có panel QR/chia sẻ bên cạnh. Lượt xem đếm 1 lần/phiên/profile (cookie `lb_viewed` + chống bot), hiện số lượt xem thật.
- **20 loại block**: link, card, social, divider, text, map, embed (YouTube/Spotify/TikTok), form thu email, tip/ủng hộ, chat 1 chạm (Zalo/WhatsApp/Telegram/Messenger/gọi), countdown, image, FAQ, gallery, video, audio, lịch, testimonial, menu giá, file tải xuống.
- **Link**: kéo thả sắp xếp (dnd-kit, mobile có nút ▲ ▼), bật/tắt, ghim, lên lịch hiển thị, UTM tự động, QR từng link, màu riêng/bảng màu/badge (Mới/Hot/Giảm giá)/icon/thumbnail từng link.
- **Dashboard** (sidebar desktop + bottom-nav mobile): Liên kết · Giao diện · Thống kê (Recharts: xem/nhấp theo ngày, quốc gia, nguồn, thiết bị, top link, xuất CSV email) · Cài đặt (username, tên miền riêng, pixel GA/Meta/TikTok, Ủng hộ, Cộng đồng) · Yêu thích. Autosave + optimistic update.

## Tùy biến — tất cả đều MIỄN PHÍ, không paywall

Hiện tại **mọi preset và mọi tùy chọn đều dùng free hết**, không có màn hình khóa, không chặn tính năng nào sau khi donate. Chỉ chuẩn bị sẵn kiến trúc cho sau này (field `plan`/`isPremium` trên User/Profile, flag `isVip` optional trên preset) — tính năng mở khóa VIP sau donate sẽ làm ở phase sau theo quyết định của chủ repo.

- **22 preset**: Sáng tối giản, Neon tối, Kẹo pastel, Brutalist vàng, Brutalist, Tối sang, Rừng xanh, Biển, Biển dịu, Hoàng hôn, Retro 90s, Mono đen trắng, Cyberpunk, Giấy Kraft, Hồng đào, Tím mộng, Xanh mint, Đỏ đô, Cam cháy, Xanh navy, Galaxy, Giáng sinh.
- **10 font**: Be Vietnam Pro (mặc định), Inter, Space Grotesk, Playfair Display, Roboto, Montserrat, Oswald, Dancing Script, JetBrains Mono, Nunito + bảng màu accent gợi ý + color picker tự do cho mọi token.
- **12 kiểu nút**: fill, outline, softShadow, brutalist, glass, gradient, neon, pill, square, minimal, dashed, double.
- **Bố cục**: căn giữa/trái, avatar trái/giữa/phải, link 1–2 cột (desktop), social hàng ngang/dọc, khoảng cách, bo góc từng phần riêng.
- **Hiệu ứng**: animation vào trang (fade/slideUp/pop/bounce/zoom/flip/stagger), click effect (ripple/scale/sparkle/heart/confetti/firework), hiệu ứng tia sáng khi chạm màn hình, hover (lift/glow/shine), tốc độ chậm/vừa/nhanh. Background động (gradient/blobs/particles/stars/waves/grid/bubbles/aurora) — CSS thuần + canvas nhẹ, không video nền. Tất cả tắt hẳn khi `prefers-reduced-motion`.
- **Nhạc nền**: MP3 (upload R2 hoặc dán link) / Spotify embed. Trình duyệt chặn autoplay có tiếng nên nhạc **không tự phát**: nút nhạc nhỏ nổi góc dưới trang, bấm mới phát, icon xoay khi đang phát. Cài trong Giao diện → Nhạc, thử nghe ngay trong preview.
- **Âm thanh click**: Web Audio tự sinh (pop/click/bubble/chime/whoosh), không tải file ngoài. **Mặc định TẮT** — chỉ bật khi chủ trang bật trong Giao diện.
- **Dashboard → Giao diện** chia nhóm cuộn được: Màu, Font, Nền, Nút, Avatar, Hiệu ứng, Âm thanh, Nhạc, Bố cục — mỗi nhóm nhiều lựa chọn + xem trước live + nút **Random theme** + **Đặt lại** + lưu **tối đa 5 theme riêng** (đặt tên, đổi qua lại, xóa).

## Cộng đồng / Khám phá mẫu

- Route công khai **`/cong-dong`** (link từ landing + dashboard): xem trang của người khác, tìm kiếm theo tên/username, lọc theo danh mục + preset, sắp xếp Mới nhất / Xem nhiều nhất / Được yêu thích nhất / Được dùng nhiều nhất / Nhiều nhấp nhất, phân trang, Top mẫu xem nhiều nhất tuần.
- Mỗi card hiện đủ **3 số: lượt xem, lượt yêu thích, lượt sử dụng mẫu** (“Đã dùng 128 lần”). Bấm card → mở `/{username}`.
- **“Dùng mẫu này”** (đã đăng nhập): sao chép theme token + cấu trúc block (KHÔNG copy link URL riêng của họ) về profile của mình; mỗi lần áp dụng thành công thì `templateUseCount` của profile nguồn +1.
- **Yêu thích**: nút tim trên card Cộng đồng và trên trang công khai, hiện số lượt tim, cập nhật optimistic. Route **`/cong-dong/yeu-thich`** + mục Yêu thích trong Dashboard. Chưa đăng nhập bấm tim → lưu tạm localStorage + nhắc đăng nhập (đăng nhập xong đồng bộ lên DB 1 lần).
- Toggle trong Cài đặt → Cộng đồng: “Hiển thị trang của tôi trên Cộng đồng” (mặc định BẬT cho profile công khai) + danh mục/tag. Tắt thì không xuất hiện ở Cộng đồng nhưng `/{username}` vẫn mở được.

## Ủng hộ

- Nút **“♥ Ủng hộ” nhỏ gọn** ở cuối trang công khai (kiểu link/text nhỏ, không nút to màu mè) + trong dashboard. Bấm mở bảng ủng hộ: **VietQR động**, MoMo, chuyển khoản — thông tin do mỗi user tự điền trong Cài đặt → Ủng hộ (mặc định trống, KHÔNG tự bịa số TK thật).
- **VietQR động (không PayOS)**: QR sinh từ `https://img.vietqr.io/image/{BANK_ID}-{BANK_ACCOUNT_NO}-{template}.png?amount={soTien}&addInfo={maUngHo}&accountName={tenTK}`. Mỗi lần ủng hộ sinh mã mới `LB` + 6 ký tự + số tiền user chọn/nhập — QR đổi theo đúng 2 thứ đó, người quét có sẵn số tiền + nội dung, không phải gõ tay. **PayOS chưa làm ở phase này** — sẽ thêm sau nếu chủ repo yêu cầu (không có route `/api/webhook/payos`, không dùng `PAYOS_*`).
- **Xác nhận giao dịch chính: webhook iPhone + Discord.** iPhone Shortcuts Automation: khi có thông báo số dư ngân hàng (VD MB Bank) thì POST tới `/api/webhook/iphone`, header `x-hook-key` = `IPHONE_HOOK_KEY`, body `{content: "<thông báo nguyên văn>"}`. Server parse số tiền + mã đơn, dedupe bằng sha256, flip donation pending → success (hoặc `late_payment` nếu quá 10 phút), rồi gửi Discord qua `DISCORD_PAYMENT_REVIEW_WEBHOOK_URL` (best-effort, timeout 5s). Hướng dẫn tạo Shortcut + nút Test webhook trong Cài đặt → Ủng hộ (chỉ hiện trạng thái đã/chưa cấu hình key, không hiện key).
  - Lưu ý: wording thông báo MB Bank chưa kiểm chứng với thông báo thật — pattern nhận diện số tiền/mã đơn cần chỉnh theo 1 mẫu thật trước khi tin hoàn toàn.
- **SePay**: có route `/api/webhook/sepay` (HMAC-SHA256, `SEPAY_WEBHOOK_SECRET` ưu tiên hơn `SEPAY_API_KEY`).
- Lượt bấm nút ủng hộ được ghi vào thống kê như loại click riêng (`support_click`).
- Link mặc định “Ủng hộ nhà phát triển GumballZ Bio” trỏ tới **https://zypage.com/gumballz** (link của tác giả GumballZ Bio) trong footer landing/dashboard, và footer trang công khai có dòng nhỏ: “Made with GumballZ Bio · by GumballZ”.

## Chạy local

```bash
cp .env.example .env        # điền DATABASE_URL + AUTH_SECRET (xem dưới)
docker compose up -d db     # Postgres 16
npm install
npx prisma generate         # cần DATABASE_URL (CLI không tự đọc .env ở đây)
npx prisma db push
npm run db:seed             # user demo: minhanh@demo.gumballzbio.vercel.app / demo1234 (+ linhchi, khoi cho Cộng đồng)
npm run dev                 # http://localhost:3000
```

Tài khoản demo: `minhanh@demo.gumballzbio.vercel.app` / `demo1234` (theme Neon tối), `linhchi@demo.gumballzbio.vercel.app` / `demo1234` (Tiệm bánh), `khoi@demo.gumballzbio.vercel.app` / `demo1234` (Game).

## Biến môi trường (`.env`)

| Biến | Bắt buộc | Ghi chú |
|---|---|---|
| `DATABASE_URL` | Có | Postgres, VD `postgresql://linkbio:linkbio@localhost:5432/linkbio` |
| `AUTH_SECRET` | Có | Sinh bằng `npx auth secret` |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | Không | Google OAuth (không có thì chỉ đăng nhập email/mật khẩu) |
| `EMAIL_SERVER_*` / `EMAIL_FROM` | Không | SMTP cho magic link |
| `R2_ACCOUNT_ID` / `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` / `R2_BUCKET` / `R2_PUBLIC_URL` | Không | Cloudflare R2 upload ảnh |
| `NEXT_PUBLIC_APP_URL` | Có | VD `http://localhost:3000` |
| `BANK_ID` / `BANK_ACCOUNT_NO` / `BANK_ACCOUNT_NAME` | Không | Ngân hàng mặc định cho QR ủng hộ |
| `IPHONE_HOOK_KEY` | Không | Key webhook iPhone (sinh chuỗi ngẫu nhiên dài) |
| `DISCORD_PAYMENT_REVIEW_WEBHOOK_URL` | Không | Webhook Discord nhận thông báo donation |
| `SEPAY_API_KEY` / `SEPAY_WEBHOOK_SECRET` | Không | SePay (tùy chọn) |

## Push lên GitHub + deploy Vercel

```bash
git init
git remote add origin https://github.com/nughnguyen/linkbio.git
git add .
git commit -m "GumballZ Bio v1: 20 preset, 20 block, Cộng đồng, VietQR + webhook iPhone"
git branch -M main
git push -u origin main
```

Trên Vercel: Import repo `nughnguyen/linkbio` → Framework: Next.js → set các biến môi trường trong bảng trên (ít nhất `DATABASE_URL` Postgres, `AUTH_SECRET`, `NEXT_PUBLIC_APP_URL` = domain Vercel của bạn) → Deploy. Cần Postgres thật (Vercel Postgres / Neon / Supabase / Railway). Build chạy `scripts/vercel-build.sh`: `prisma generate` + `prisma db push` (tạo bảng khi có `DATABASE_URL` thật, ưu tiên URL non-pooling) + `next build`, region `sin1`.

**Không commit `.env` / `node_modules`** — `.gitignore` đã chặn sẵn.

## Kiểm thử

```bash
npm test          # Vitest: theme engine (22 preset/10 font), validation, parse iPhone + VietQR động
npm run test:e2e  # Playwright: đăng ký → tạo link → xem trang công khai (cần DB thật + app chạy ở localhost:3100)
npm run lint
npx tsc --noEmit
npm run build
```

## Lưu ý kỹ thuật

- Prisma 7: datasource URL qua `prisma.config.ts` + `@prisma/adapter-pg` (không còn `url` trong schema). `prisma generate` cần `DATABASE_URL` truyền rõ qua env.
- Zod 4: **không dùng `.partial()`** trên schema chứa refinement (`.refine()`, `.datetime()`) — sẽ throw lúc chạy; dùng schema update tường minh (`profileUpdateSchema`, `blockUpdateSchema`).
- Next.js 16: `cookies().set()` chỉ dùng được trong Route Handler/Server Action, **không set cookie trong Server Component** — lượt xem ghi bằng client beacon POST `/api/views`.
- `resolveTheme()` deep-merge customTheme lên preset rồi validate toàn bộ — custom sai (VD màu không phải hex) thì trả về preset.
- Bảo mật: Zod mọi route, rate limit, chặn URL `javascript:`/`data:`, kiểm tra loại/dung lượng ảnh upload, CSRF same-origin, kiểm tra quyền sở hữu block ở server.
