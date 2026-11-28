# Linkbio — Nghiên cứu các nền tảng link-in-bio

> Ngày nghiên cứu: 28/11/2026 · Nguồn: trang giá/tính năng chính thức + bài so sánh, đối chiếu tháng 10–11/2026.
> Giá bằng USD, thay đổi theo thời gian và theo khu vực — chỉ dùng để tham khảo khi lập kế hoạch, **không hard-code giá đối thủ vào app**.
> File thiết kế gốc của dự án chỉ là mẫu cơ bản (3 artboard: Components, 4 mẫu giao diện, Dashboard) — tài liệu này mở rộng từ đó.

## 1. Các nền tảng đã khảo sát

| Nền tảng | Định vị | Giá tham khảo (2026) | Gói miễn phí |
|---|---|---|---|
| **Linktree** | Chuẩn mực link-in-bio, nhận diện cao nhất | Free · Starter ~$8/th · Pro ~$15/th · Premium ~$35/th | Có — link không giới hạn, analytics 28 ngày, QR, video/embed cơ bản |
| **Beacons** | All-in-one cho creator: link + store + email + media kit + AI | Free · Creator $10/th · Creator Plus $30/th · Creator Max $100/th | Có — link không giới hạn, bán sản phẩm số (phí 9%), media kit, 50 email/tháng |
| **Stan Store** | Store-first: bán sản phẩm số, khóa học, đặt lịch | Không có free · Creator $29/th · Creator Pro $99/th (dùng thử 14 ngày) | Không — phí nền tảng 0%, chỉ phí Stripe |
| **Carrd** | One-page website builder, dùng làm link-in-bio | Free · Pro Lite $9/năm · Pro Standard $19/năm · Pro Plus $49/năm | Có — 3 site, form/embed hạn chế |
| **Bio Sites (Squarespace)** | Link-in-bio miễn phí hoàn toàn, funnel sang Squarespace | **$0, không có gói trả phí** | Toàn bộ tính năng đều free |
| **Taplink** | Micro-landing page cho dịch vụ/shop nhỏ, mạnh ở form + thanh toán | Free · Pro ~$3–6/th · Business ~$6–12/th (theo kỳ thanh toán) | Có — link không giới hạn, 200+ theme, QR |
| **Shorby / Shor.** | Bio link cho marketer: messenger + retargeting pixel | Không có free · Rocket $15/th · Pro $29/th · Agency $99/th (trial 5–14 ngày) | Không |
| **Milkshake** | App mobile-only, trang dạng thẻ vuốt (card) | Free · Lite $2.99/th · Pro $6.99/th · Pro+ $10/th | Có — link + card không giới hạn, bán file qua Stripe (phí 7–12%) |
| **Campsite.bio** | Link-in-bio sạch, block library rộng, analytics khá | Free · Pro $7/th · Pro+ $24/th · Org từ $14/th | Có — link không giới hạn, theme cơ bản, analytics 14 ngày, QR |
| **Later Linkin.bio** | Shoppable Instagram grid, kèm công cụ lên lịch đăng bài | Free (giới hạn) · Starter $18.75/th (tính theo năm) trở lên | Có, rất hạn chế — giá trị thật nằm ở gói Later |

Các cái tên đáng chú ý khác (không khảo sát sâu): Lnk.Bio (rẻ nhất, trả một lần từ $9.99), AllMyLinks (free, không quảng cáo), Hopp by Wix, Bento.me (đã bị Squarespace đóng tháng 2/2026).

## 2. Bảng tính năng chung — "mọi link bio cần có"

### 2.1 Must-have (không có thì không gọi là link-in-bio)

| # | Tính năng | Nền tảng có | Ghi chú cho Linkbio |
|---|---|---|---|
| 1 | Trang công khai `/{username}`, mobile-first, tải nhanh | Tất cả | Spec gốc đã có; mục tiêu Lighthouse ≥ 95, max-width 480px, căn giữa |
| 2 | Thêm/sửa/xóa/sắp xếp link, bật/tắt từng link | Tất cả | Spec gốc đã có (kéo thả dnd-kit) |
| 3 | Avatar + tên + bio + icon mạng xã hội | Tất cả | Spec gốc đã có (block `social`) |
| 4 | Nút link có thumbnail/icon, đếm click từng link | Tất cả | Spec gốc đã có (`Click` theo `blockId`) |
| 5 | Thống kê cơ bản: lượt xem, lượt nhấp, CTR, theo ngày | Tất cả | Spec gốc đã có; giữ lại 28–90 ngày ở gói free là chuẩn ngành |
| 6 | Theme/template đổi nhanh + chỉnh màu/nút/font | Tất cả | Spec gốc đã có 4 preset — **mở rộng lên 12 (mục 4)** |
| 7 | QR code của trang + từng link, tải xuống / chia sẻ | Linktree, Taplink, Campsite, Milkshake, Shorby | **Chưa có trong spec gốc → bổ sung** |
| 8 | Sao chép link trang, nút chia sẻ (share sheet native) | Tất cả | **Chưa có → bổ sung**; dashboard mẫu đã có nút "Sao chép" |
| 9 | SEO + Open Graph động (title/description/ảnh đại diện) | Linktree (Pro), Beacons, Milkshake (Pro), Carrd, Bio Sites | Spec gốc đã có |
| 10 | Lên lịch hiển thị / ẩn link theo giờ, link nổi bật (featured/pinned) | Linktree (Starter+), Taplink (Pro), Campsite (Pro) | Spec gốc đã có "lên lịch hiển thị" — bổ sung thêm **hết hạn, ghim, ưu tiên** |
| 11 | Trang 404 thân thiện + username kiểm tra trùng / tên cấm | Tất cả | Spec gốc đã có (Cài đặt) |
| 12 | Đăng nhập email + Google, nhiều tài khoản không xung đột | Tất cả | Spec gốc đã có (Auth.js) |
| 13 | Dashboard quản lý responsive: desktop sidebar + mobile bottom-nav / drawer | Tất cả (xem mục 5) | Spec gốc chưa nói rõ mobile — **bổ sung (mục 5)** |

### 2.2 Nên có (tạo khác biệt, đối thủ trả phí mới có)

| # | Tính năng | Nền tảng có | Ghi chú |
|---|---|---|---|
| 14 | **Thu thập email/SĐT** (form block) + danh sách audience + xuất CSV | Linktree (Pro), Beacons (mọi gói), Campsite (Pro), Taplink (Business), Bio Sites, Milkshake (Pro) | **Top ưu tiên bổ sung** — block `form` mới; đồng bộ Mailchimp/Kit/Klaviyo/Google Sheets |
| 15 | **Tip / Donate / Ủng hộ** (VietQR / MoMo / Stripe / PayPal) | Linktree, Beacons, Bio Sites, Campsite (tip jar) | Rất hợp thị trường VN — block `tip` mới, ưu tiên sau form |
| 16 | **Nhúng video/nhạc**: YouTube, Spotify, TikTok, SoundCloud | Linktree, Beacons, Taplink, Milkshake | Spec gốc đã có block `embed` — mở rộng thêm TikTok, podcast |
| 17 | **Block bản đồ / địa chỉ + giờ mở cửa** | Taplink, mẫu thiết kế gốc | Spec gốc đã có block `map` — giữ, thêm link "Chỉ đường" (Google Maps) |
| 18 | **Nhóm link (collection/group) + tiêu đề nhóm, trang con (subpage)** | Linktree (Pro: Collections), Beacons (subpages), Taplink (internal pages) | Block `divider` có label trong spec gốc là phiên bản tối giản của tính năng này |
| 19 | **Feed tự động cập nhật**: video YouTube mới nhất, bài IG/TikTok mới | Shorby (Dynamic Feeds), Later (grid IG), Linktree (social feed) | Block `feed` mới (RSS/YouTube/TikTok) — nên có ở phase 2 |
| 20 | **Đặt lịch / booking**: lịch hẹn 1-1, đồng bộ Google Calendar | Stan Store, Bio Sites, Taplink, Beacons | Block `booking` mới (phase 2; v1 có thể chỉ là link Calendly) |
| 21 | **Tên miền riêng + gỡ branding** | Linktree (Pro), Beacons (Creator), Campsite (Pro), Taplink (Business) | Spec gốc đã có "tên miền riêng" trong Cài đặt |
| 22 | **UTM tự động + Google Analytics / Meta / TikTok Pixel** | Linktree (Pro), Beacons (Plus), Shorby (Pro), Campsite (Pro), Milkshake (Pro) | Bổ sung trường pixel/GA ở Cài đặt; UTM toggle ở từng link |
| 23 | **Thống kê nâng cao**: quốc gia, nguồn (referrer), thiết bị, trình duyệt, top link, xuất CSV | Linktree, Beacons, Campsite (Pro+) | Spec gốc đã có quốc gia + nguồn — bổ sung thiết bị + xuất CSV |
| 24 | **Nút chat 1 chạm**: WhatsApp / Telegram / Messenger / Zalo / gọi điện | Shorby, Taplink | **Rất hợp VN (Zalo!)** — block `social` mở rộng thêm Zalo, số điện thoại `tel:` |
| 25 | **Ảnh/cover/video nền, hiệu ứng link (animation), link thumbnail** | Linktree (Pro), Taplink, Carrd | Theme token đã có `cover` — bổ sung video nền + ảnh thumbnail từng link |
| 26 | **Hồ sơ xác minh (verified badge), link "sensitive content" khóa** | Campsite (link locks), Linktree | Badge xác minh + khóa link nhạy cảm bằng mật khẩu/mở sau xác nhận |
| 27 | **Nhiều trang/profile trên 1 tài khoản** | Beacons (5 trang free), Bio Sites (10 trang), Campsite (Pro+) | Cân nhắc phase 3 — model hiện tại 1 user = 1 profile |

### 2.3 Nâng cao (moonetization + growth, để phase 3)

| # | Tính năng | Nền tảng có |
|---|---|---|
| 28 | **Store / bán sản phẩm số**: sản phẩm, giá, mã giảm giá, order bump, giới hạn số lượng | Linktree, Beacons, Stan Store, Taplink (Business), Bio Sites, Milkshake |
| 29 | Khóa học / membership / subscription (thanh toán định kỳ) | Stan Store, Beacons (Plus) |
| 30 | Media kit tự cập nhật (số liệu mạng xã hội, form "Work with me") | Beacons (mạnh nhất) |
| 31 | A/B test link + Smart Rules (hiển thị khác nhau theo nguồn/thiết bị) | Linktree (Premium) |
| 32 | Instagram Auto-DM / Auto-reply theo từ khóa bình luận | Beacons (Smart Reply), Stan Store (AutoDM) |
| 33 | Rút gọn link + link có mật khẩu / hết hạn / giới hạn click | Shorby (Short Links), Taplink |
| 34 | AI hỗ trợ: tự tạo theme, viết bio, gợi ý link, viết email | Beacons (Beam), Linktree (AI caption/idea) |
| 35 | Team/collaborator, nhiều vai trò, SSO | Linktree (Agency), Shorby (Agency), Campsite (Org) |
| 36 | Tích hợp: Shopify, Zapier, Typeform, Calendly, Canva, social scheduler | Linktree (Marketplace 61 app), Taplink, Later |
| 37 | Thẻ NFC / danh thiếp số (vCard, tap-to-share) | Beacons (Creator Max: NFC card) |
| 38 | Hiển thị dạng lưới IG có thể mua hàng (shoppable grid) | Later Linkin.bio (mạnh nhất), Linktree Shops |

## 3. Các loại block tổng hợp (để mở rộng `Block.type`)

Spec gốc có 8 loại: `link | card | social | divider | text | map | embed`.

| Nhóm | Block nên có | Nguồn tham khảo |
|---|---|---|
| Liên kết | link (nút), link ảnh (rich link), link nổi bật, grid 2 cột, carousel ảnh | Linktree, Shorby, Campsite, Taplink |
| Nội dung | text, heading, divider (line/dashed/dots/label), image, video, audio/podcast, countdown, FAQ, bảng giá (price list), đánh giá (testimonial) | Taplink, Carrd, Milkshake |
| Mạng xã hội | social icons, feed IG/YouTube/TikTok tự cập nhật, nút chat (WhatsApp/Telegram/Zalo/Messenger) | Shorby, Later, Taplink |
| Thương mại | product/store, tip/donate, form thu email, booking, coupon | Beacons, Stan, Bio Sites, Taplink |
| Tương tác | poll/bình chọn, form liên hệ, đăng ký nhận tin, popup thông báo | Taplink, Campsite |
| Trang | header/cover, footer branding, subpage | Beacons, Taplink |

**Đề xuất cho Linkbio:** giữ 8 loại spec gốc ở v1, thêm ngay ở v1.1: `form` (email/SĐT), `tip`, `chat`, `countdown`, `image`, `faq`; phase 2: `product`, `booking`, `feed`.

## 4. Phong cách UI / theme — 12 phong cách đề xuất

Token theme là JSON (màu, font, cover, avatar, linkStyle, radius, divider, spacing) — **không hard-code CSS theo mẫu**. Mỗi phong cách dưới đây là một preset token hoàn chỉnh.

| # | Phong cách | Màu nền / chữ / accent | Font | Cover | Avatar | Nút link | Ghi chú |
|---|---|---|---|---|---|---|---|
| 1 | **Sáng tối giản** ★ | Nền #FAF9F5, chữ #1F1E1D, accent đen | Be Vietnam Pro 500/700 | Solid kem nhạt | Circle, không viền | Fill pill đen / outline trắng, radius 999 | Mẫu gốc #1 — mặc định cho user mới |
| 2 | **Neon tối** ★ | Nền #0B0B1A, chữ trắng, accent cyan #22D3EE + tím #7C3AED | Be Vietnam Pro 700, chữ hoa nhẹ | Gradient tím → cyan | Circle, ring cyan 3px | Outline phát sáng (glass + glow), radius 16 | Mẫu gốc #2 — bản demo "Minh Anh" trong dashboard |
| 3 | **Kẹo pastel** ★ | Nền #FDE7F0, chữ #5B2333, accent hồng #F9A8D4 + tím nhạt #C4B5FD | Be Vietnam Pro 600, bo tròn | Solid hồng nhạt | Squircle, viền trắng | Fill trắng bóng mềm, icon màu pastel, radius 24 | Mẫu gốc #3 |
| 4 | **Brutalist vàng** ★ | Nền #FFD500, chữ đen, accent đen + tím #7C3AED | Be Vietnam Pro 800, CHỮ HOA | Pattern sọc chéo đen/vàng | Square, viền đen 3px | Fill trắng/trắng-đen, viền đen 2px + bóng đổ cứng 4px, radius 0 | Mẫu gốc #4 |
| 5 | **Tối sang (Dark Luxe)** | Nền #111111, chữ #F5F1E8, accent vàng gold #C9A227 | Serif/Be Vietnam Pro 600, tracking rộng | Solid đen + viền gold mảnh | Circle, ring gold 2px | Outline gold, chữ gold, radius 8 | Cho photographer, luxury brand |
| 6 | **Rừng xanh (Forest)** | Nền #E8F0E4, chữ #1A2E1A, accent xanh lá #2D6A4F | Be Vietnam Pro 600 | Gradient xanh lá nhạt → trắng | Circle, ring xanh lá | Fill xanh lá đậm, chữ trắng, radius 999 | Cho eco, travel, outdoor |
| 7 | **Biển (Ocean)** | Nền #E0F2FE, chữ #0C4A6E, accent xanh biển #0284C7 | Be Vietnam Pro 500 | Gradient xanh biển → trắng, sóng | Squircle, ring trắng | Fill trắng, chữ xanh biển, bóng mềm, radius 16 | Cho travel, dive, photographer biển |
| 8 | **Hoàng hôn (Sunset)** | Nền gradient cam #FF7E5F → hồng #FEB47B, chữ trắng | Be Vietnam Pro 700 | Gradient hoàng hôn toàn trang | Circle, ring trắng 3px | Glass (trắng 20% + blur), chữ trắng, radius 999 | Cho creator, nhiếp ảnh, du lịch |
| 9 | **Retro 90s / Y2K** | Nền #FFF3E0, chữ #333, accent hồng #FF6EC7 + xanh mint #7FFFD4 | Font mono/chữ đậm, chữ nghiêng nhẹ | Pattern chấm bi / kẻ caro | Squircle, viền đen 2px | Fill hồng/mint xen kẽ, viền đen, bóng cứng, radius 12 | Cho Gen Z, artist, streamer |
| 10 | **Mono đen trắng** | Nền trắng, chữ đen, accent duy nhất đen #000 | Be Vietnam Pro 400/700, tối giản tuyệt đối | Solid trắng, không cover | Circle, không viền | Outline đen 1px duy nhất, radius 0–4 | Cho portfolio, kiến trúc sư, writer |
| 11 | **Cyberpunk / Game** | Nền #0D0221, chữ #00F0FF, accent hồng neon #FF003C + cyan | Font monospace/tech, CHỮ HOA | Gradient tím đen + grid neon | Square, ring cyan | Fill gradient neon, viền cyan phát sáng, radius 4 | Cho gamer, streamer, dev |
| 12 | **Giấy Kraft / Handmade** | Nền #F5EFE6 (giấy), chữ #4A3728, accent nâu #8B5E3C + đỏ gạch | Font viết tay/serif ấm | Pattern giấy + texture | Circle, viền nâu đứt nét | Fill kem, viền nâu đứt nét (dashed), radius 12 | Cho handmade, cafe, bakery, florist |

★ = 4 preset trong spec gốc. Thêm **tùy chọn mở rộng** cho mọi preset (người dùng chỉnh từng token, lưu `customTheme`):
màu nền/chữ/accent (color picker + mã hex), font (Be Vietnam Pro + 5 font khác: Inter, Playfair, Space Grotesk, Noto Serif, JetBrains Mono),
cover (solid | gradient 2–3 màu + hướng | pattern: sọc/dots/lưới/sóng/caro | image | video),
avatar (circle | squircle | square | ring + độ dày/màu viền),
linkStyle (fill | outline | softShadow | brutalist | glass | gradient | neon | pill | square),
radius (0 / 8 / 16 / 24 / 999), divider (line | dashed | dots | label),
spacing (compact / comfortable / roomy), hiệu ứng (none | fade-in | hover lift | glow),
căn lề (center | left), hiển thị social (icon tròn | pill có chữ | ẩn).

## 5. Giao diện mobile + desktop

**Trang công khai `/{username}`:**
- Mobile-first: khung 480px căn giữa, cover cao ~160–200px, avatar chồng lên cover, nút full-width, chạm ≥ 44px, font ≥ 15px. Đây là trải nghiệm chính — 90%+ traffic từ Instagram/TikTok.
- Desktop: giữ nguyên khung 480px căn giữa trên nền (màu/pattern/ảnh mờ theo theme), không kéo giãn full-width; thêm nút "Chia sẻ" + QR ở góc phải (Linktree/Campsite làm vậy). Tránh lỗi "trang desktop trống hai bên" bằng cách dùng chính cover làm nền trang.

**Dashboard quản lý:**
- Desktop (≥1024px): sidebar trái (logo + Liên kết / Giao diện / Thống kê / Cài đặt) + cột nội dung + cột preview điện thoại bên phải (live preview, như artboard Dashboard gốc). Đây là layout chuẩn của Linktree/Beacons/Taplink.
- Tablet (768–1023px): sidebar thu gọn thành icon, preview chuyển thành tab "Xem trước" hoặc modal.
- Mobile (<768px): bottom navigation 4 tab (Liên kết, Giao diện, Thống kê, Cài đặt) + nút "Xem trang" mở preview full-screen; kéo thả đổi thành nút lên/xuống (dnd-kit trên mobile khó dùng); form chỉnh sửa dạng bottom-sheet. Milkshake là ví dụ mobile-only tốt nhất: mọi thao tác làm được bằng một tay.
- Preview phải là **live**: đổi token → preview đổi ngay không cần lưu; nút chuyển nhanh mobile/desktop trong preview (khung 390px ↔ 480px).

## 6. Đối chiếu với spec gốc — Top 10 tính năng must-have CHƯA có trong spec

| # | Tính năng | Nguồn | Độ ưu tiên |
|---|---|---|---|
| 1 | **QR code trang + từng link** (tải PNG/SVG) | Linktree, Taplink, Campsite, Milkshake | Cao — làm ngay v1 |
| 2 | **Form thu thập email/SĐT + danh sách audience + xuất CSV** | Beacons, Linktree Pro, Campsite Pro, Bio Sites | Cao — block `form` mới |
| 3 | **Tip / Ủng hộ (VietQR/MoMo)** | Linktree, Bio Sites, Campsite | Cao — thị trường VN |
| 4 | **Nút chat 1 chạm: Zalo / WhatsApp / Telegram / Messenger / gọi điện** | Shorby, Taplink | Cao — thị trường VN |
| 5 | **Nút chia sẻ + sao chép link** (Web Share API, copy) | Tất cả | Cao — rẻ, làm ngay v1 |
| 6 | **UTM tự động + GA/Meta/TikTok Pixel + SEO nâng cao** | Linktree Pro, Shorby, Campsite | Trung bình |
| 7 | **Nhóm link (collection) + link nổi bật/ghim + trang con** | Linktree Pro, Beacons | Trung bình |
| 8 | **Feed tự động (YouTube/IG/TikTok mới nhất)** | Shorby, Later | Trung bình — phase 2 |
| 9 | **Đặt lịch / booking (lịch 1-1, Google Calendar)** | Stan Store, Bio Sites | Trung bình — phase 2 |
| 10 | **Store mini: bán sản phẩm số, mã giảm giá, giới hạn số lượng** | Beacons, Stan, Taplink, Bio Sites | Thấp — phase 3 |
| + | Khóa link nhạy cảm / mật khẩu, link hết hạn, A/B test, media kit, AI tạo theme, team, NFC | Campsite, Linktree Premium, Beacons, Shorby | Phase 3 |

## 7. Lộ trình đề xuất

- **v1 (spec gốc):** auth + DB + 8 block + theme JSON 4 preset + trang công khai + dashboard 4 tab + thống kê cơ bản + QR + nút chia sẻ (thêm 2 mục rẻ mà must-have).
- **v1.1:** 12 preset + tùy chọn token mở rộng (mục 4) + block `form`, `tip`, `chat`, `countdown`, `image`, `faq` + UTM/pixel + xuất CSV.
- **v2:** store mini + booking + feed tự động + nhóm link/trang con + A/B test.
- **v3:** media kit + AI theme + team + tích hợp (Shopify/Zapier/Calendly) + app mobile quản lý.

## 8. Nguồn tham khảo

- Trang giá/tính năng: linktree, beacons.ai, stan.store, carrd.co, biosites.com, taplink.at, shor.by, milkshake.app, campsite.bio, later.com (truy cập qua tìm kiếm web, đối chiếu 10–11/2026).
- Bài so sánh: marketful.com, lilachbullock.com, geekchamp.com, ainotely.com, instantdm.com, linksync.me, replug.io, work-management.org, zentry.technology, creatorstackclub.com, linke.ro, blog.yee.site, ohhwells.com.
- File thiết kế gốc: `workspace/user/files/Linktree_UI_Kit.html` / `.pdf` — 3 artboard (Components, 4 mẫu giao diện, Dashboard), nhân vật mẫu "Minh Anh", số liệu mẫu 12.480 lượt xem / 3.915 lượt nhấp.
