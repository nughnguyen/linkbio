"use client";
// Sao chép link trang + chia sẻ native (Web Share API) + mở QR.
import { useState } from "react";
import QRCode from "./QRCode";
export default function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const copy = async () => { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1500); };
  const share = async () => {
    if (navigator.share) { try { await navigator.share({ title, url }); } catch { /* user hủy */ } }
    else copy();
  };
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <button onClick={copy} className="flex min-h-11 items-center rounded-full bg-black/10 px-4 py-2.5 text-sm font-semibold backdrop-blur hover:bg-black/20">{copied ? "Đã sao chép ✓" : "Sao chép link"}</button>
      <button onClick={share} className="flex min-h-11 items-center rounded-full bg-black/10 px-4 py-2.5 text-sm font-semibold backdrop-blur hover:bg-black/20">Chia sẻ</button>
      <button onClick={() => setShowQr((v) => !v)} className="flex min-h-11 items-center rounded-full bg-black/10 px-4 py-2.5 text-sm font-semibold backdrop-blur hover:bg-black/20">QR</button>
      {showQr && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setShowQr(false)}>
        <div className="rounded-3xl bg-white p-6" onClick={(e) => e.stopPropagation()}><QRCode url={url} label={`QR trang ${title}`} /></div>
      </div>}
    </div>
  );
}
