"use client";
// QR code của trang / từng link — render client-side bằng lib qrcode, có nút tải PNG.
// Avatar của chủ trang (hoặc chữ cái đầu nếu chưa có avatar) được vẽ VÀO GIỮA
// ảnh QR (ghép trên canvas, không phải overlay HTML) nên file PNG tải về cũng
// có avatar. Mức sửa lỗi "H" (~30%) để QR vẫn quét được dù che phần giữa.
// Dưới QR là dòng link tới trang bio (showUrl) + nút sao chép.
import { useEffect, useState } from "react";
import QRCodeLib from "qrcode";

const QR_PX = 512;
const BADGE = 120; // cạnh ô avatar giữa QR (~23% — an toàn với mức sửa lỗi H)
const PAD = 6; // viền trắng quanh avatar để tách khỏi các ô QR

function loadImage(src: string, crossOrigin: boolean): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (crossOrigin) img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("load image failed"));
    img.src = src;
  });
}
function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function drawInitial(ctx: CanvasRenderingContext2D, letter: string) {
  const s = BADGE, x = (QR_PX - s) / 2, y = (QR_PX - s) / 2;
  ctx.fillStyle = "#FF5FA2";
  ctx.beginPath();
  ctx.arc(QR_PX / 2, QR_PX / 2, s / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = `900 ${Math.round(s * 0.55)}px "Be Vietnam Pro", system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText((letter || "G").slice(0, 1).toUpperCase(), QR_PX / 2, QR_PX / 2 + 2);
}

export default function QRCode({ url, size = 180, label, showUrl = false, avatarUrl, avatarAlt }: { url: string; size?: number; label?: string; showUrl?: boolean; avatarUrl?: string | null; avatarAlt?: string }) {
  const [src, setSrc] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    let alive = true;
    (async () => {
      // Bước 1: QR trơn (mức H). Bước 2: thử ghép avatar; lỗi bất kỳ (CORS,
      // ảnh hỏng, canvas bị "taint" khi toDataURL) thì rơi về chữ cái đầu;
      // vẫn lỗi nữa thì giữ QR trơn — không bao giờ để mất QR.
      let qrData = "";
      try { qrData = await QRCodeLib.toDataURL(url, { width: QR_PX, margin: 1, errorCorrectionLevel: "H" }); } catch { return; }
      if (!alive) return;
      try {
        const canvas = document.createElement("canvas");
        canvas.width = QR_PX; canvas.height = QR_PX;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("no 2d context");
        ctx.drawImage(await loadImage(qrData, false), 0, 0, QR_PX, QR_PX);
        const s = BADGE, x = (QR_PX - s) / 2, y = (QR_PX - s) / 2;
        ctx.fillStyle = "#fff";
        roundRectPath(ctx, x - PAD, y - PAD, s + PAD * 2, s + PAD * 2, 20);
        ctx.fill();
        let drewAvatar = false;
        if (avatarUrl) {
          try {
            const av = await loadImage(avatarUrl, true);
            const scale = Math.max(s / av.naturalWidth, s / av.naturalHeight);
            const dw = av.naturalWidth * scale, dh = av.naturalHeight * scale;
            ctx.save();
            roundRectPath(ctx, x, y, s, s, 16);
            ctx.clip();
            ctx.drawImage(av, x + (s - dw) / 2, y + (s - dh) / 2, dw, dh);
            ctx.restore();
            drewAvatar = true;
          } catch { /* rơi xuống chữ cái đầu */ }
        }
        if (!drewAvatar) drawInitial(ctx, avatarAlt ?? "");
        if (alive) setSrc(canvas.toDataURL("image/png"));
      } catch {
        if (alive) setSrc(qrData);
      }
    })();
    return () => { alive = false; };
  }, [url, avatarUrl, avatarAlt]);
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
