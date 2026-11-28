// Trang công khai: server component, áp theme token qua CSS vars.
// Mobile: 1 cột 480px, thẻ QR nằm dưới các block. Desktop ≥1024px: 2 cột —
// cột chính 480px ở giữa + sidebar QR 300px bên phải (QrCard dùng chung).
// Hiệu ứng: EffectsProvider (background động, touch ripple, nhạc nền, âm thanh click),
// entrance stagger theo token, bố cục avatar trái/giữa/phải, link 1-2 cột (desktop), social ngang/dọc.
import Link from "next/link";
import type { ThemeToken } from "@/lib/theme";
import { themeToCssVars, entranceClass, hoverClass } from "@/lib/theme";
import { isBlockActive } from "@/lib/validation";
import { formatNumber } from "@/lib/utils";
import BlockRenderer, { type BlockDTO } from "./BlockRenderer";
import ShareButtons from "./ShareButtons";
import SupportButton from "./SupportButton";
import AuthorSupport from "./AuthorSupport";
import QRCode from "./QRCode";
import FavoriteButton from "./FavoriteButton";
import { EffectsProvider } from "./Effects";
import ViewTracker from "./ViewTracker";
import LiveBlocksRefresh from "./LiveBlocksRefresh";
import type { BankConfig } from "@/lib/donation";

export type PublicProfileData = {
  id: string; username: string; displayName: string; bio: string | null;
  avatarUrl: string | null; coverUrl: string | null; address: string | null;
  verified: boolean;
};

// Thẻ QR của trang công khai — dùng chung cho sidebar desktop và thẻ dưới
// block trên mobile: ảnh QR của URL trang (QRCode, cùng URL modal QR dùng),
// tiêu đề, URL + nút sao chép. Kiểu Meme Me: viền 2px navy + hard shadow.
function QrCard({ url, username }: { url: string; username: string }) {
  return (
    <div className="rounded-3xl border-2 border-[#211D33] p-5 text-center shadow-[4px_4px_0_#211D33]" style={{ background: "var(--lb-surface)", color: "var(--lb-text)" }}>
      <p className="font-bold">Quét để mở trang này</p>
      <div className="mt-3"><QRCode url={url} size={200} label={`QR trang ${username}`} showUrl /></div>
    </div>
  );
}

export default function PublicProfile({ profile, blocks, theme, url, viewCount = 0, favoriteCount = 0, favorited = false, loggedIn = false, compact = false, authorBank = null }: {
  profile: PublicProfileData;
  blocks: Array<BlockDTO & { isVisible: boolean; startsAt: Date | null; endsAt: Date | null; isPinned: boolean }>;
  theme: ThemeToken; url: string;
  viewCount?: number; favoriteCount?: number; favorited?: boolean; loggedIn?: boolean;
  // compact: dùng trong khung xem trước của ThemeEditor — ẩn panel QR/chia sẻ
  // bên cạnh (rộng 256px) để khung điện thoại không bị bóp trong cột preview hẹp.
  compact?: boolean;
  // Ngân hàng ADMIN (env BANK_*) — mọi nút Ủng hộ trên trang này đều dùng mã QR
  // của nhà phát triển; user không tự chỉnh được mã donate nữa.
  authorBank?: BankConfig | null;
}) {
  const vars = themeToCssVars(theme);
  const active = blocks.filter((b) => isBlockActive(b)).sort((a, b) => Number(b.isPinned) - Number(a.isPinned));
  const socials = active.filter((b) => b.type === "social");
  const rest = active.filter((b) => b.type !== "social");
  const cover = profile.coverUrl ? `url(${profile.coverUrl}) center/cover no-repeat` : vars["--lb-cover"];
  const avatarPos = theme.layout.avatarPosition;
  const avatarJustify = avatarPos === "left" ? "flex-start" : avatarPos === "right" ? "flex-end" : "center";
  const align = theme.align;
  const twoCol = theme.layout.columns === 2;
  const socialCol = theme.layout.socialLayout === "column";

  return (
    <EffectsProvider theme={theme}>
      <ViewTracker profileId={profile.id} />
      {/* Đồng bộ live: KHÔNG gắn khi compact (xem trước trong ThemeEditor) để
          refresh không chạm tới trang dashboard đang chỉnh theme. */}
      {!compact && <LiveBlocksRefresh username={profile.username} />}
      <div data-bg-host className={`relative overflow-hidden ${compact ? "" : "min-h-screen"}`} style={{ background: "var(--lb-bg)", color: "var(--lb-text)", fontFamily: "var(--lb-font)", ...vars } as React.CSSProperties}>
        <div className="relative mx-auto flex max-w-5xl justify-center gap-8 px-3 py-0 lg:py-8">
          <main className="relative w-full max-w-[480px] overflow-hidden rounded-none shadow-none sm:my-0 lg:rounded-[28px] lg:shadow-2xl" style={{ background: "var(--lb-bg)" }}>
            {/* Banner: ảnh bìa thật (thẻ <img>, bo góc dưới) khi user đã đặt
                coverUrl; chưa có thì dải màu/gradient theo theme (--lb-cover).
                Avatar chồng lên mép dưới banner (-mt-12) kiểu header profile. */}
            {profile.coverUrl
              ? <img src={profile.coverUrl} alt={`Ảnh bìa của ${profile.displayName}`} className="h-40 w-full rounded-b-[28px] object-cover sm:h-48" />
              : <div className="h-40 w-full rounded-b-[28px] sm:h-48" style={{ background: cover }} />}
            <div className="relative px-5 pb-10 sm:px-6" style={{ textAlign: align } as React.CSSProperties}>
              <div className="-mt-12 mb-4 flex" style={{ justifyContent: avatarJustify }}>
                {profile.avatarUrl
                  ? <img src={profile.avatarUrl} alt={profile.displayName} className="h-24 w-24 object-cover" style={{ borderRadius: "var(--lb-avatar-radius)", border: "var(--lb-avatar-ring)" }} />
                  : <div className="flex h-24 w-24 items-center justify-center text-3xl font-bold" style={{ borderRadius: "var(--lb-avatar-radius)", border: "var(--lb-avatar-ring)", background: "var(--lb-accent)", color: "var(--lb-accent-text)" }}>{profile.displayName.slice(0, 1)}</div>}
              </div>
              <div className={entranceClass(theme)}>
                <h1 className="text-[22px] font-bold" style={{ fontWeight: "var(--lb-heading-weight)", textTransform: "var(--lb-uppercase)", letterSpacing: "var(--lb-letter-spacing)" }}>
                  {profile.displayName} {profile.verified && <span title="Đã xác minh" className="text-base">✓</span>}
                </h1>
                {profile.bio && <p className="mt-1 text-[15px] opacity-70">{profile.bio}</p>}
                {profile.address && <p className="mt-1 text-sm opacity-60">📍 {profile.address}</p>}
                <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-xs opacity-60">
                  <span>👁 {formatNumber(viewCount)} lượt xem</span>
                </div>
                <div className="mt-4"><ShareButtons url={url} title={`${profile.displayName} — GumballZ Bio`} favorite={<FavoriteButton profileId={profile.id} initialLiked={favorited} initialCount={favoriteCount} loggedIn={loggedIn} size="xs" />} /></div>
                {socials.length > 0 && (
                  <div className={`mt-5 flex gap-3 ${socialCol ? "flex-col items-center" : "flex-row flex-wrap justify-center"}`}>
                    {socials.map((b) => <BlockRenderer key={b.id} block={b} theme={theme} authorBank={authorBank} />)}
                  </div>
                )}
                <div className={`mt-5 grid ${twoCol ? "sm:grid-cols-2" : "grid-cols-1"} ${entranceClass(theme)} ${hoverClass(theme)}`} style={{ gap: "var(--lb-gap)" }}>
                  {rest.map((b, i) => (
                    <div key={b.id} style={{ "--lb-anim-index": i } as React.CSSProperties}>
                      <BlockRenderer block={b} theme={theme} authorBank={authorBank} />
                    </div>
                  ))}
                </div>
                {/* Mobile (<1024px): thẻ QR nằm dưới các block. Desktop ẩn (đã có
                    sidebar bên phải); compact (xem trước ThemeEditor) ẩn hẳn. */}
                {!compact && (
                  <div className="mt-5 lg:hidden">
                    <QrCard url={url} username={profile.username} />
                  </div>
                )}
                <div className="mt-6">
                  <SupportButton bank={authorBank ?? null} profileId={profile.id} label="♥ Ủng hộ" variant="small" />
                </div>
                <div className="mt-8">
                  <div className="rounded-3xl p-5 text-center shadow-sm" style={{ background: "var(--lb-surface)" }}>
                    <p className="text-base font-bold" style={{ color: "var(--lb-text)" }}>Thích trang này?</p>
                    <p className="mt-1 text-sm" style={{ color: "var(--lb-muted)" }}>Tạo link bio của riêng bạn — miễn phí, chỉ mất 1 phút.</p>
                    <Link href="/dang-nhap?mode=register" className="mt-4 inline-block rounded-full px-6 py-3 text-sm font-bold shadow-sm transition hover:opacity-90" style={{ background: "var(--lb-accent)", color: "var(--lb-accent-text)" }}>Tạo trang của bạn →</Link>
                  </div>
                  <p className="mt-5 flex flex-wrap items-center justify-center gap-1.5 px-2 text-center text-xs font-semibold" style={{ color: "var(--lb-muted)" }}>
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-black" style={{ background: "var(--lb-accent)", color: "var(--lb-accent-text)" }}>G</span>
                    Made with <Link href="/" className="font-bold underline" style={{ color: "var(--lb-text)" }}>GumballZ Bio</Link> · by <AuthorSupport className="font-bold underline" />
                  </p>
                </div>
              </div>
            </div>
          </main>
          {/* Desktop ≥1024px: sidebar QR 300px bên phải cột chính 480px
              (mobile ẩn — thẻ QR nằm dưới block; ẩn hẳn khi xem trước trong dashboard) */}
          {!compact && (<aside className="sticky top-8 hidden h-fit w-[300px] shrink-0 lg:block">
            <QrCard url={url} username={profile.username} />
          </aside>)}
        </div>
      </div>
    </EffectsProvider>
  );
}
