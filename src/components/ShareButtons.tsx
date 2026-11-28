"use client";
// Sao chép link trang + chia sẻ native (Web Share API) + mở QR.
// Modal QR render qua ModalPortal ra document.body (không nằm trong cây
// PublicProfile nữa) — trước đây fixed inset-0 bị animation vào trang cắt
// vì ancestor giữ transform: matrix(...) sau khi chạy xong.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import QRCode from "./QRCode";
import ModalPortal from "./ModalPortal";
// favorite: slot tùy chọn (vd nút tim Yêu thích) — render ĐẦU hàng, chung flex row
// với 3 nút chia sẻ. Dùng mm-btn-xs cho cả hàng để 4 nút vừa một dòng ở mobile 375px
// (mm-btn thường thắng utility px/py của Tailwind, xem globals.css).
export default function ShareButtons({ url, title, favorite, avatarUrl, avatarAlt }: { url: string; title: string; favorite?: ReactNode; avatarUrl?: string | null; avatarAlt?: string }) {
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const copy = async () => { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1500); };
  const share = async () => {
    if (navigator.share) { try { await navigator.share({ title, url }); } catch { /* user hủy */ } }
    else copy();
  };
  useEffect(() => {
    if (!showQr) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setShowQr(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showQr]);
  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
      {favorite}
      <button onClick={copy} className="mm-btn mm-btn-xs mm-btn-white">{copied ? "Đã sao chép ✓" : "Sao chép link"}</button>
      <button onClick={share} className="mm-btn mm-btn-xs mm-btn-white">Chia sẻ</button>
      <button onClick={() => setShowQr((v) => !v)} className="mm-btn mm-btn-xs mm-btn-white">QR</button>
      {showQr && (
        <ModalPortal>
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-label={`QR trang ${title}`} onClick={() => setShowQr(false)}>
            <div className="mm-card relative max-h-[90dvh] w-full max-w-sm overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
              <button type="button" onClick={() => setShowQr(false)} aria-label="Đóng" className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#211D33] bg-white text-xl font-black leading-none shadow-[2px_2px_0_#211D33] transition hover:bg-[#FFE3EC]">×</button>
              <QRCode url={url} label={`QR trang ${title}`} showUrl avatarUrl={avatarUrl} avatarAlt={avatarAlt} />
            </div>
          </div>
        </ModalPortal>
      )}
    </div>
  );
}
