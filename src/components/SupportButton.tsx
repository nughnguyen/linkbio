// Nút "Ủng hộ" dùng chung — mọi lượt ủng hộ trên mọi trang công khai đều về
// NHÀ PHÁT TRIỂN (ngân hàng admin từ env BANK_*). User KHÔNG tự chỉnh được mã
// QR donate nữa (xem SettingsForm — mục cấu hình Ủng hộ đã gỡ). Modal mở bảng
// VietQR ĐỘNG (img.vietqr.io, mã LB mới + số tiền chọn) + chuyển khoản.
// Không PayOS ở phase này. Xác nhận giao dịch qua webhook iPhone + Discord.
"use client";
import { useCallback, useEffect, useState } from "react";
import { DONATION_AMOUNTS, DONATION_CONTENT, formatVnd, vietQrDynamicUrl, type BankConfig } from "@/lib/donation";
import { spawnClickEffect, useEffects } from "./Effects";
import { playClickSound } from "@/lib/sound";
import ModalPortal from "./ModalPortal";

function CopyButton({ text, label = "Sao chép" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" onClick={async () => { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); }}
      className="mm-btn mm-btn-white min-h-10 px-3 py-2 text-xs">
      {done ? "Đã sao chép ✓" : label}
    </button>
  );
}

/** Modal ủng hộ NHÀ PHÁT TRIỂN — bank = ngân hàng admin (env BANK_*), null khi
 *  env chưa set thì báo rõ chứ không hiện QR của ai khác. profileId chỉ để ghi
 *  nhận donation phát sinh từ trang nào + đếm lượt bấm; QR luôn là của admin. */
export function SupportModal({ bank, profileId, author, onClose }: { bank: BankConfig | null; profileId?: string; author?: boolean; onClose: () => void }) {
  const [tab, setTab] = useState<"vietqr" | "bank">("vietqr");
  const [amount, setAmount] = useState(20_000);
  const [customAmount, setCustomAmount] = useState("");
  const [qr, setQr] = useState<{ qrUrl: string; code: string; content: string; accountNo: string; bankName: string } | null>(null);
  const [qrError, setQrError] = useState("");
  const [loadingQr, setLoadingQr] = useState(false);
  const finalAmount = customAmount ? Number(customAmount) || amount : amount;
  // QR tĩnh dự phòng từ ngân hàng admin — chỉ dùng khi không tạo được QR động
  // (vd modal mở mà không có profileId/author); QR động mới là luồng chính.
  const staticQr = bank ? vietQrDynamicUrl(bank, finalAmount) : null;

  const createDynamicQr = useCallback(async (amt: number) => {
    if (!bank) return;
    if (!profileId && !author) return;
    setLoadingQr(true); setQrError(""); setQr(null);
    try {
      // Ủng hộ từ trang công khai: vẫn gửi profileId để ghi nhận trang nguồn —
      // server dùng ngân hàng ADMIN (env BANK_*) để sinh QR, không đọc cấu hình của chủ trang.
      const body = profileId ? { profileId, amount: amt } : { amount: amt };
      const r = await fetch("/api/donations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "Không tạo được mã ủng hộ");
      setQr({ qrUrl: d.qrUrl, code: d.code, content: d.content ?? DONATION_CONTENT, accountNo: d.accountNo, bankName: d.bankName });
    } catch (e) {
      setQrError(e instanceof Error ? e.message : "Không tạo được mã ủng hộ");
    } finally { setLoadingQr(false); }
  }, [bank, profileId, author]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    let t: ReturnType<typeof setTimeout> | undefined;
    if (profileId) {
      fetch("/api/support-click", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ profileId }) }).catch(() => {});
    }
    if (bank && (profileId || author)) {
      // Tạo QR sau 1 tick để không setState đồng bộ trong effect (react-hooks/set-state-in-effect).
      t = setTimeout(() => void createDynamicQr(amount), 0);
    }
    return () => { if (t) clearTimeout(t); window.removeEventListener("keydown", onKey); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bank, profileId, author, onClose]);

  const tabs = [
    { id: "vietqr" as const, label: "VietQR", enabled: Boolean(bank) },
    { id: "bank" as const, label: "Chuyển khoản", enabled: Boolean(bank) },
  ];
  const activeTab = tabs.find((t) => t.id === tab && t.enabled) ?? tabs.find((t) => t.enabled);

  // Modal render qua portal ra document.body — cùng lỗi như modal QR: cây
  // PublicProfile có ancestor giữ transform sau animation vào trang, cắt modal fixed.
  return (
    <ModalPortal>
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="mm-card max-h-[90dvh] w-full max-w-sm overflow-y-auto p-5 text-[#211D33] sm:p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <div><h3 className="text-lg font-bold">Ủng hộ GumballZ Bio</h3><p className="text-sm font-medium text-[#6E6A7A]">Mọi khoản ủng hộ sẽ đến nhà phát triển GumballZ Bio. Cảm ơn bạn!</p></div>
          <button onClick={onClose} aria-label="Đóng" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#211D33] bg-white text-xl font-black leading-none shadow-[2px_2px_0_#211D33] transition hover:bg-[#FFE3EC]">×</button>
        </div>
        {!bank ? (
          <p className="py-6 text-center text-sm font-semibold text-[#D6336C]">Nhà phát triển chưa cấu hình ngân hàng nhận ủng hộ.</p>
        ) : (
        <>
        <div className="mt-4 flex gap-2">
          {tabs.map((t) => (
            <button key={t.id} disabled={!t.enabled} onClick={() => setTab(t.id)}
              className={`mm-btn flex-1 whitespace-nowrap px-2 py-2.5 text-[13px] sm:text-sm ${activeTab?.id === t.id ? "mm-btn-pink" : "mm-btn-white"}`}>
              {t.label}
            </button>
          ))}
        </div>
        <div className="mt-5 text-center">
          {activeTab?.id === "vietqr" && (
            <>
              <p className="mb-3 text-left text-sm font-semibold">Chọn số tiền</p>
              <div className="mb-3 flex flex-wrap gap-2">
                {DONATION_AMOUNTS.map((a) => (
                  <button key={a} onClick={() => { setAmount(a); setCustomAmount(""); void createDynamicQr(a); }}
                    className={`mm-btn px-3.5 py-2.5 text-sm ${finalAmount === a && !customAmount ? "mm-btn-pink" : "mm-btn-white"}`}>
                    {formatVnd(a)}
                  </button>
                ))}
              </div>
              <input type="number" min={1000} value={customAmount} onChange={(e) => setCustomAmount(e.target.value)} placeholder="Số tiền khác (VNĐ, ≥ 1.000đ)"
                className="mm-input mb-3" />
              <button onClick={() => void createDynamicQr(finalAmount)} className="mm-btn mm-btn-pink mb-4 w-full py-3">Tạo mã QR mới</button>
              {loadingQr && <p className="py-6 text-sm text-[#6E6A7A]">Đang tạo mã QR...</p>}
              {qrError && <p className="py-2 text-sm text-[#D6336C]">{qrError}</p>}
              {qr && (
                <>
                  <img src={qr.qrUrl} alt={`Mã VietQR ủng hộ ${formatVnd(finalAmount)}`} className="mx-auto w-64 max-w-full rounded-2xl border-2 border-[#211D33]" />
                  <p className="mt-3 text-sm">Nội dung chuyển khoản: <b>{qr.content}</b> <CopyButton text={qr.content} /></p>
                  <p className="mt-1 text-xs text-[#6E6A7A]">Quét mã là có sẵn số tiền + nội dung — không cần gõ tay. Giao dịch được xác nhận tự động.</p>
                </>
              )}
              {!qr && !loadingQr && staticQr && (
                <>
                  <img src={staticQr} alt="Mã VietQR ủng hộ" className="mx-auto w-64 max-w-full rounded-2xl border-2 border-[#211D33]" />
                  <p className="mt-2 text-xs text-[#6E6A7A]">QR tĩnh — quét bằng app ngân hàng.</p>
                </>
              )}
              {!qr && !loadingQr && !staticQr && !qrError && <p className="py-6 text-sm text-[#6E6A7A]">Nhà phát triển chưa cấu hình ngân hàng nhận ủng hộ.</p>}
            </>
          )}
          {activeTab?.id === "bank" && bank && (
            <div className="space-y-2 text-left">
              <p className="text-sm">Ngân hàng: <b>{bank.bankId}</b></p>
              <p className="text-sm">Số TK: <b>{bank.accountNo}</b> <CopyButton text={bank.accountNo} /></p>
              {bank.accountName && <p className="text-sm">Chủ TK: <b>{bank.accountName}</b></p>}
              <p className="text-xs text-[#6E6A7A]">Nội dung: {DONATION_CONTENT}</p>
            </div>)}
        </div>
        </>
        )}
      </div>
    </div>
    </ModalPortal>
  );
}

/** Nút ủng hộ nhỏ nhẹ (mặc định): link/text nhỏ theo theme, không nút to. variant="button" dùng cho block tip.
 *  bank = ngân hàng ADMIN (env BANK_*), null khi chưa cấu hình — nút vẫn hiện để báo rõ khi bấm vào. */
export default function SupportButton({ bank, profileId, author, label = "♥ Ủng hộ", variant = "small", className = "", style, hideIcon = false, iconSize }: {
  bank: BankConfig | null; profileId?: string; author?: boolean; label?: string; variant?: "small" | "button"; className?: string; style?: React.CSSProperties; hideIcon?: boolean; iconSize?: number;
}) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const { theme, soundOn } = useEffects();
  const onClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    spawnClickEffect(e, theme.effects.clickEffect);
    if (theme.sound.enabled && soundOn) playClickSound(theme.sound.clickSound, theme.sound.volume);
    setOpen(true);
  };
  return (
    <>
      {variant === "small" ? (
        <button type="button" onClick={onClick} className={`group inline-flex items-center gap-1.5 rounded-full border-2 border-transparent px-3 py-1.5 text-sm font-semibold opacity-70 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#211D33] hover:bg-[#FFE3EC] hover:text-[#D6336C] hover:opacity-100 hover:shadow-[2px_2px_0_#211D33] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none ${className}`}>
          <span aria-hidden className="inline-block transition-transform duration-200 group-hover:-rotate-12 group-hover:scale-125">♥</span>
          {label.replace(/^♥\s*/, "")}
        </button>
      ) : (
        <button type="button" onClick={onClick} className={`lb-link ${className}`} style={{ minHeight: 44, ...style }}>
          {hideIcon ? null : <span aria-hidden style={iconSize ? { fontSize: iconSize } : undefined}>♥</span>} {label}
        </button>
      )}
      {open && <SupportModal bank={bank} profileId={profileId} author={author} onClose={close} />}
    </>
  );
}
