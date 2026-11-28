// Nút "Ủng hộ" dùng chung — NHỎ NHẸ: 1 link/text nhỏ ở cuối trang công khai (không nút to màu mè),
// bấm mở bảng VietQR ĐỘNG (img.vietqr.io, mã LB mới + số tiền chọn) + MoMo / chuyển khoản.
// Không PayOS ở phase này. Xác nhận giao dịch qua webhook iPhone + Discord (xem README).
"use client";
import { useCallback, useEffect, useState } from "react";
import type { SupportConfig } from "@/lib/validation";
import { vietQrImageUrl } from "@/lib/validation";
import { DONATION_AMOUNTS, formatVnd } from "@/lib/donation";
import { spawnClickEffect, useEffects } from "./Effects";
import { playClickSound } from "@/lib/sound";

function CopyButton({ text, label = "Sao chép" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" onClick={async () => { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); }}
      className="inline-flex min-h-10 items-center rounded-full bg-neutral-100 px-3 py-2 text-xs font-semibold hover:bg-neutral-200">
      {done ? "Đã sao chép ✓" : label}
    </button>
  );
}

export function SupportModal({ config, username, profileId, author, onClose }: { config: SupportConfig; username: string; profileId?: string; author?: boolean; onClose: () => void }) {
  const [tab, setTab] = useState<"vietqr" | "momo" | "bank">("vietqr");
  const [amount, setAmount] = useState(20_000);
  const [customAmount, setCustomAmount] = useState("");
  const [qr, setQr] = useState<{ qrUrl: string; code: string; content: string; accountNo: string; bankName: string } | null>(null);
  const [qrError, setQrError] = useState("");
  const [loadingQr, setLoadingQr] = useState(false);
  const staticQr = vietQrImageUrl(config, username);

  const createDynamicQr = useCallback(async (amt: number) => {
    if (!profileId && !author) return;
    setLoadingQr(true); setQrError(""); setQr(null);
    try {
      // Ủng hộ admin: không gửi profileId — server dùng ngân hàng env BANK_*.
      const body = profileId ? { profileId, amount: amt } : { amount: amt };
      const r = await fetch("/api/donations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "Không tạo được mã ủng hộ");
      setQr({ qrUrl: d.qrUrl, code: d.code, content: d.content ?? "Ung Ho GumballZ Bio", accountNo: d.accountNo, bankName: d.bankName });
    } catch (e) {
      setQrError(e instanceof Error ? e.message : "Không tạo được mã ủng hộ");
    } finally { setLoadingQr(false); }
  }, [profileId, author]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    let t: ReturnType<typeof setTimeout> | undefined;
    if (profileId) {
      fetch("/api/support-click", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ profileId }) }).catch(() => {});
    }
    if (profileId || author) {
      // Tạo QR sau 1 tick để không setState đồng bộ trong effect (react-hooks/set-state-in-effect).
      t = setTimeout(() => void createDynamicQr(amount), 0);
    }
    return () => { if (t) clearTimeout(t); window.removeEventListener("keydown", onKey); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileId, author, onClose]);

  const tabs = [
    { id: "vietqr" as const, label: "VietQR", enabled: Boolean(qr || staticQr || profileId || author) },
    { id: "momo" as const, label: "MoMo", enabled: Boolean(config.momo) },
    { id: "bank" as const, label: "Chuyển khoản", enabled: Boolean(config.accountNumber) },
  ];
  const activeTab = tabs.find((t) => t.id === tab && t.enabled) ?? tabs.find((t) => t.enabled);
  const finalAmount = customAmount ? Number(customAmount) || amount : amount;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-sm overflow-y-auto rounded-3xl bg-white p-5 text-neutral-900 shadow-2xl sm:p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <div><h3 className="text-lg font-bold">Ủng hộ {username}</h3><p className="text-sm text-neutral-500">{config.note ?? "Cảm ơn bạn đã ủng hộ!"}</p></div>
          <button onClick={onClose} aria-label="Đóng" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-xl leading-none transition hover:bg-neutral-200">×</button>
        </div>
        <div className="mt-4 flex gap-2">
          {tabs.map((t) => (
            <button key={t.id} disabled={!t.enabled} onClick={() => setTab(t.id)}
              className={`min-h-11 flex-1 whitespace-nowrap rounded-full px-2 py-2.5 text-[13px] font-semibold sm:text-sm ${activeTab?.id === t.id ? "bg-[#4E8A9B] text-white" : "bg-neutral-100 text-neutral-600"} disabled:opacity-40`}>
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
                    className={`flex min-h-11 items-center rounded-full px-3.5 py-2.5 text-sm font-semibold ${finalAmount === a && !customAmount ? "bg-[#4E8A9B] text-white" : "bg-neutral-100"}`}>
                    {formatVnd(a)}
                  </button>
                ))}
              </div>
              <input type="number" min={1000} value={customAmount} onChange={(e) => setCustomAmount(e.target.value)} placeholder="Số tiền khác (VNĐ, ≥ 1.000đ)"
                className="mb-3 w-full rounded-xl border px-3 py-3" />
              <button onClick={() => void createDynamicQr(finalAmount)} className="mb-4 w-full rounded-full bg-[#4E8A9B] py-3 font-bold text-white shadow-sm transition hover:bg-[#3E7282]">Tạo mã QR mới</button>
              {loadingQr && <p className="py-6 text-sm text-neutral-500">Đang tạo mã QR...</p>}
              {qrError && <p className="py-2 text-sm text-red-600">{qrError}</p>}
              {qr && (
                <>
                  <img src={qr.qrUrl} alt={`Mã VietQR ủng hộ ${formatVnd(finalAmount)}`} className="mx-auto w-64 max-w-full rounded-2xl border" />
                  <p className="mt-3 text-sm">Nội dung chuyển khoản: <b>{qr.content}</b> <CopyButton text={qr.content} /></p>
                  <p className="mt-1 text-xs text-neutral-500">Quét mã là có sẵn số tiền + nội dung — không cần gõ tay. Giao dịch được xác nhận tự động.</p>
                </>
              )}
              {!qr && !loadingQr && staticQr && (
                <>
                  <img src={staticQr} alt="Mã VietQR ủng hộ" className="mx-auto w-64 max-w-full rounded-2xl border" />
                  <p className="mt-2 text-xs text-neutral-500">QR tĩnh — quét bằng app ngân hàng.</p>
                </>
              )}
              {!qr && !loadingQr && !staticQr && !qrError && <p className="py-6 text-sm text-neutral-500">Chủ trang chưa cấu hình ngân hàng nhận ủng hộ.</p>}
            </>
          )}
          {activeTab?.id === "momo" && config.momo && (
            <div className="space-y-2 text-left"><p className="text-sm">Số MoMo: <b>{config.momo}</b></p>{config.momoName && <p className="text-sm">Tên: <b>{config.momoName}</b></p>}<CopyButton text={config.momo} /></div>)}
          {activeTab?.id === "bank" && config.accountNumber && (
            <div className="space-y-2 text-left">
              <p className="text-sm">Ngân hàng: <b>{config.bank ?? "—"}</b></p>
              <p className="text-sm">Số TK: <b>{config.accountNumber}</b> <CopyButton text={config.accountNumber} /></p>
              {config.accountName && <p className="text-sm">Chủ TK: <b>{config.accountName}</b></p>}
              <p className="text-xs text-neutral-500">Nội dung: Ung ho {username}</p>
            </div>)}
          {!activeTab && <p className="py-6 text-sm text-neutral-500">Chủ trang chưa cấu hình hình thức ủng hộ.</p>}
        </div>
      </div>
    </div>
  );
}

export function hasSupportMethod(cfg: SupportConfig | null | undefined): cfg is SupportConfig {
  if (!cfg || !cfg.enabled) return false;
  return Boolean(cfg.vietQrUrl || (cfg.bank && cfg.accountNumber) || cfg.momo || cfg.accountNumber);
}

/** Nút ủng hộ nhỏ nhẹ (mặc định): link/text nhỏ theo theme, không nút to. variant="button" dùng cho block tip. */
export default function SupportButton({ config, username, profileId, label = "♥ Ủng hộ", variant = "small", className = "" }: {
  config: SupportConfig | null | undefined; username: string; profileId?: string; label?: string; variant?: "small" | "button"; className?: string;
}) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const { theme, soundOn } = useEffects();
  if (!hasSupportMethod(config)) return null;
  const onClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    spawnClickEffect(e, theme.effects.clickEffect);
    if (theme.sound.enabled && soundOn) playClickSound(theme.sound.clickSound, theme.sound.volume);
    setOpen(true);
  };
  return (
    <>
      {variant === "small" ? (
        <button type="button" onClick={onClick} className={`text-sm font-semibold opacity-70 underline-offset-2 hover:opacity-100 hover:underline ${className}`}>
          {label}
        </button>
      ) : (
        <button type="button" onClick={onClick} className={`lb-link ${className}`} style={{ minHeight: 44 }}>
          <span aria-hidden>♥</span> {label}
        </button>
      )}
      {open && <SupportModal config={config} username={username} profileId={profileId} onClose={close} />}
    </>
  );
}
