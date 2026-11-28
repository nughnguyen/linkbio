// Hiệu ứng hình ảnh cho block dạng ảnh/card (image/gallery/card).
// Tầng tách riêng để không xung đột transform: reveal ở wrapper ngoài,
// parallax dịch <img> (scale 1.15 để không lộ viền khi dịch), Ken Burns là
// animation trên <img>, hover zoom/tilt và filter hover áp vào khung (cộng dồn
// với filter của ảnh). Parallax chỉ chạy trên desktop, tắt khi reduced-motion.
"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

export const IMAGE_FILTERS: Record<string, string> = {
  bw: "grayscale(1)",
  sepia: "sepia(1)",
  blur: "blur(2px)",
  contrast: "contrast(1.35)",
  saturate: "saturate(1.6)",
};
const RATIOS: Record<string, string> = { "1:1": "1 / 1", "4:3": "4 / 3", "16:9": "16 / 9", "3:2": "3 / 2" };

/** Hiện khi cuộn tới: ẩn sẵn (opacity 0 + trượt/phóng theo kiểu), khi vào
 *  viewport thì hiện. Đã thấy sẵn lúc mở trang thì hiện ngay không chạy
 *  animation (đo bằng useLayoutEffect trước lần paint đầu). */
export function ImgReveal({ variant, children }: { variant: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useLayoutEffect(() => {
    if (!variant || variant === "none") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { queueMicrotask(() => setVisible(true)); return; }
    const el = ref.current;
    if (!el) return;
    // Đã thấy sẵn lúc mở trang thì hiện ngay không chạy animation: đo vị trí
    // qua microtask (chạy trước lần paint đầu, không setState đồng bộ trong effect).
    queueMicrotask(() => {
      if (el.getBoundingClientRect().top < window.innerHeight) setVisible(true);
    });
  }, [variant]);
  useEffect(() => {
    if (!variant || variant === "none" || visible) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((es) => {
      if (es[0].isIntersecting) { setVisible(true); io.disconnect(); }
    }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, [variant, visible]);
  if (!variant || variant === "none") return <>{children}</>;
  return <div ref={ref} className={`lb-reveal lb-reveal-${variant}${visible ? " is-visible" : ""}`}>{children}</div>;
}

/** Khung ảnh có hiệu ứng: tỉ lệ, bo góc, bóng, filter, Ken Burns, parallax,
 *  hover, lớp phủ gradient (card). Không có field img* nào thì render đúng
 *  như <img> cũ (class ảnh truyền qua imgClassName). */
export function EffectImage({ src, alt = "", config, className = "", imgClassName = "", overlay }: {
  src: string; alt?: string; config: Record<string, unknown>; className?: string; imgClassName?: string; overlay?: string;
}) {
  const s = (k: string): string => (typeof config[k] === "string" ? (config[k] as string) : "");
  const kb = s("imgKenBurns");
  const parallax = config.imgParallax === true;
  const hover = s("imgHover");
  const filter = s("imgFilter");
  const ratio = s("imgRatio");
  const radius = typeof config.imgRadius === "number" ? config.imgRadius : undefined;
  const shadow = s("imgShadow");

  const frameRef = useRef<HTMLDivElement>(null);
  const [parY, setParY] = useState(0);
  useEffect(() => {
    if (!parallax) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.innerWidth < 1024) return; // chỉ desktop
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = frameRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const center = r.top + r.height / 2;
      setParY(Math.max(-15, Math.min(15, (window.innerHeight / 2 - center) * 0.06)));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [parallax]);

  const frameStyle: React.CSSProperties = {};
  if (ratio && RATIOS[ratio]) frameStyle.aspectRatio = RATIOS[ratio];
  if (radius !== undefined) frameStyle.borderRadius = radius;
  if (shadow === "soft") frameStyle.boxShadow = "0 8px 24px rgba(0,0,0,.12)";
  if (shadow === "hard") frameStyle.boxShadow = "5px 5px 0 #211D33";

  const imgStyle: React.CSSProperties = {};
  if (filter && IMAGE_FILTERS[filter]) imgStyle.filter = IMAGE_FILTERS[filter];
  // Parallax dịch ảnh chậm hơn trang; scale 1.15 để ảnh luôn phủ kín khung khi dịch.
  // Ken Burns (animation) thắng inline transform khi cả hai cùng bật — lúc đó
  // parallax không còn tác dụng, đó là giới hạn đã biết.
  if (parallax) imgStyle.transform = `translateY(${parY.toFixed(1)}px) scale(1.15)`;

  const kbCls = kb && kb !== "none" ? `lb-kb-${kb} lb-kb-${s("imgKenBurnsSpeed") || "normal"}` : "";
  const hovCls = hover && hover !== "none" ? `lb-imghov-${hover}` : "";
  const imgCls = ratio && RATIOS[ratio] ? "h-full w-full object-cover" : imgClassName;
  return (
    <div ref={frameRef} className={`lb-imgframe relative overflow-hidden ${hovCls} ${className}`} style={frameStyle}>
      <img src={src} alt={alt} loading="lazy" className={`block ${kbCls} ${imgCls}`} style={imgStyle} />
      {overlay && overlay !== "none" ? <div aria-hidden className={`lb-overlay lb-overlay-${overlay}`} /> : null}
    </div>
  );
}
