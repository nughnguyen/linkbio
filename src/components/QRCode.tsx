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
      <a href={src} download={`gumballzbio-qr.png`} className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-dashed border-[#211D33] bg-white px-5 py-2.5 text-sm font-black text-[#211D33] shadow-[3px_3px_0_#211D33] transition hover:bg-[#FFE3EC] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_#211D33]"><span aria-hidden>⬇</span> Tải QR (PNG)</a>
    </div>
  );
}
