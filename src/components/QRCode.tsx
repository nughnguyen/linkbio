"use client";
// QR code của trang / từng link — render client-side bằng lib qrcode, có nút tải PNG.
import { useEffect, useState } from "react";
import QRCodeLib from "qrcode";
export default function QRCode({ url, size = 180, label }: { url: string; size?: number; label?: string }) {
  const [src, setSrc] = useState("");
  useEffect(() => { QRCodeLib.toDataURL(url, { width: 512, margin: 1 }).then(setSrc).catch(() => {}); }, [url]);
  if (!src) return <div style={{ width: size, height: size }} className="animate-pulse rounded-xl bg-neutral-200" />;
  return (
    <div className="text-center">
      <img src={src} alt={label ?? `QR code ${url}`} width={size} height={size} className="mx-auto rounded-2xl border-2 border-[#211D33] bg-white p-2" />
      <a href={src} download={`gumballzbio-qr.png`} className="mt-2 inline-flex min-h-11 items-center px-2 py-2 text-xs font-bold text-[#D6336C] underline">Tải QR (PNG)</a>
    </div>
  );
}
