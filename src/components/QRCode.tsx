"use client";
// QR code của trang / từng link — render client-side bằng lib qrcode, có nút tải PNG.
import { useEffect, useState } from "react";
import QRCodeLib from "qrcode";
export default function QRCode({ url, size = 180, label, showUrl = false }: { url: string; size?: number; label?: string; showUrl?: boolean }) {
  const [src, setSrc] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => { QRCodeLib.toDataURL(url, { width: 512, margin: 1 }).then(setSrc).catch(() => {}); }, [url]);
  // showUrl: hiện URL + nút sao chép dưới ảnh QR (thẻ QR sidebar desktop /
  // thẻ QR dưới block trên mobile). Modal QR không dùng (chỉ ảnh + tải PNG).
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); } catch { /* clipboard không sẵn */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  if (!src) return <div style={{ width: size, height: size }} className="animate-pulse rounded-xl bg-neutral-200" />;
  return (
    <div className="text-center">
      <img src={src} alt={label ?? `QR code ${url}`} width={size} height={size} className="mx-auto rounded-2xl border-2 border-[#211D33] bg-white p-2" />
      {showUrl && <p className="mt-3 break-all text-sm font-semibold opacity-70">{url}</p>}
      <div className="mt-3 flex flex-col items-center gap-2">
        {showUrl && <button type="button" onClick={copy} className="mm-btn mm-btn-xs mm-btn-white">{copied ? "Đã sao chép ✓" : "Sao chép link"}</button>}
        <a href={src} download={`gumballzbio-qr.png`} className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-dashed border-[#211D33] bg-white px-5 py-2.5 text-sm font-black text-[#211D33] shadow-[3px_3px_0_#211D33] transition hover:bg-[#FFE3EC] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_#211D33]"><span aria-hidden>⬇</span> Tải QR (PNG)</a>
      </div>
    </div>
  );
}
