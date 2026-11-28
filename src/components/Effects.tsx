// Hiệu ứng trang công khai: background động, touch ripple, nhạc nền, âm thanh click.
// Tất cả tôn trọng prefers-reduced-motion (CSS đã tắt hẳn) + chỉ dùng transform/opacity.
"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { ThemeToken, ClickEffectId, TouchEffectId } from "@/lib/theme";
import { playClickSound } from "@/lib/sound";

function reducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* ---------------- Background động ---------------- */
function ParticlesCanvas({ theme, kind }: { theme: ThemeToken; kind: "particles" | "stars" }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || reducedMotion()) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let w = (canvas.width = canvas.offsetWidth);
    let h = (canvas.height = canvas.offsetHeight);
    const colors = [theme.colors.accent, theme.colors.accent2 ?? theme.colors.accent, "#FFFFFF"];
    const parts = Array.from({ length: Math.min(60, Math.floor((w * h) / 9000)) }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: kind === "stars" ? Math.random() * 1.8 + 0.6 : Math.random() * 3 + 1,
      vx: (Math.random() - 0.5) * 0.25, vy: kind === "stars" ? 0 : (Math.random() - 0.5) * 0.25,
      c: colors[Math.floor(Math.random() * colors.length)],
      tw: Math.random() * Math.PI * 2, twSpeed: 0.01 + Math.random() * 0.02,
    }));
    const onResize = () => { w = canvas.width = canvas.offsetWidth; h = canvas.height = canvas.offsetHeight; };
    window.addEventListener("resize", onResize);
    const tick = () => {
      if (document.hidden) { raf = requestAnimationFrame(tick); return; }
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy; p.tw += p.twSpeed;
        if (p.x < 0) p.x = w; if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
        const alpha = kind === "stars" ? 0.35 + 0.65 * Math.abs(Math.sin(p.tw)) : 0.55;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", onResize); };
  }, [theme, kind]);
  return <canvas ref={ref} className="lb-bg-canvas" aria-hidden="true" />;
}

export function BackgroundFX({ theme }: { theme: ThemeToken }) {
  const anim = theme.background.animation;
  const hostRef = useRef<HTMLDivElement>(null);
  const [layer, setLayer] = useState<HTMLDivElement | null>(null);
  const bubbles = useMemo(() => Array.from({ length: 12 }, (_, i) => ({
    left: `${(i * 83) % 100}%`, size: 8 + ((i * 37) % 22), delay: `${-(i * 1.7)}s`, dur: `${9 + ((i * 13) % 8)}s`,
  })), []);
  const fireflies = useMemo(() => Array.from({ length: 10 }, (_, i) => ({
    left: `${(i * 37 + 5) % 100}%`, top: `${(i * 53 + 10) % 75}%`,
    delay: `${-(i * 1.3)}s`, dur: `${6 + ((i * 7) % 6)}s`,
  })), []);
  const snowfall = useMemo(() => Array.from({ length: 14 }, (_, i) => ({
    left: `${(i * 71) % 100}%`, size: 4 + ((i * 13) % 5),
    delay: `${-(i * 1.9)}s`, dur: `${11 + ((i * 11) % 9)}s`,
  })), []);
  const petals = useMemo(() => Array.from({ length: 8 }, (_, i) => ({
    left: `${(i * 61 + 4) % 100}%`, w: 9 + ((i * 7) % 5), h: 7 + ((i * 5) % 4),
    delay: `${-(i * 2.3)}s`, dur: `${13 + ((i * 9) % 7)}s`,
  })), []);
  const rain = useMemo(() => Array.from({ length: 18 }, (_, i) => ({
    left: `${(i * 47 + 3) % 100}%`, delay: `${-(i * 0.35)}s`,
  })), []);
  /* Lớp nền render TRƯỚC wrapper trang công khai (opaque, var(--lb-bg)) nên bị che
     hoàn toàn — kiểm chứng: cả nền "stars" cũ của preset neon-toi cũng không thấy
     trên /minhanh. Sửa trong Effects.tsx (không động PublicProfile.tsx):
     portal lớp nền vào làm con ĐẦU của wrapper thật (div anh em ngay sau .lb-bg,
     nhận diện bằng data-bg-host trên wrapper + có <main>), để nó phủ toàn chiều
     cao trang, nằm dưới main. Wrapper preview compact trong ThemeEditor cũng có
     data-bg-host (không có min-h-screen) nên portal kích hoạt ở đó luôn — main
     trong suốt nhờ rule CSS div[data-bg-host] main (globals.css). */
  useEffect(() => {
    if (anim === "none") return;
    let sib = hostRef.current?.nextElementSibling as HTMLElement | null;
    while (sib && !sib.hasAttribute("data-bg-host")) sib = sib.nextElementSibling as HTMLElement | null;
    if (!sib || !sib.querySelector("main")) return;
    const el = document.createElement("div");
    el.className = "lb-bg";
    el.setAttribute("data-bg", anim);
    el.setAttribute("aria-hidden", "true");
    sib.insertBefore(el, sib.firstChild);
    setLayer(el);
    return () => { el.remove(); setLayer(null); };
  }, [anim]);
  if (anim === "none") return null;
  const content = (
    <>
      {anim === "gradient" && <div className="absolute inset-0 lb-bg-gradient" />}
      {anim === "blobs" && <div className="absolute inset-0 lb-bg-blobs"><i /><i /><i /></div>}
      {anim === "waves" && <div className="lb-bg-waves" />}
      {anim === "grid" && <div className="absolute inset-0 lb-bg-grid" />}
      {anim === "bubbles" && <div className="absolute inset-0 lb-bg-bubbles">{bubbles.map((b, i) => <i key={i} style={{ left: b.left, width: b.size, height: b.size, animationDelay: b.delay, animationDuration: b.dur }} />)}</div>}
      {anim === "aurora" && <div className="absolute inset-x-0 top-0 h-2/3 lb-bg-aurora" />}
      {(anim === "particles" || anim === "stars") && <ParticlesCanvas theme={theme} kind={anim} />}
      {anim === "meteor" && (
        <div className="absolute inset-0 lb-bg-meteor">
          <div className="lb-bg-meteor-sky" />
          <div className="lb-bg-meteor-stars" />
          <i data-meteor style={{ top: "10%", left: "15%", animationDelay: "0.4s" }} />
          <i data-meteor style={{ top: "26%", left: "52%", animationDelay: "2.8s" }} />
          <i data-meteor style={{ top: "6%", left: "68%", animationDelay: "5.2s" }} />
        </div>
      )}
      {anim === "fireflies" && <div className="absolute inset-0 lb-bg-fireflies">{fireflies.map((f, i) => <i key={i} style={{ left: f.left, top: f.top, animationDelay: f.delay, animationDuration: f.dur }} />)}</div>}
      {anim === "snowfall" && <div className="absolute inset-0 lb-bg-snowfall">{snowfall.map((s, i) => <i key={i} style={{ left: s.left, width: s.size, height: s.size, animationDelay: s.delay, animationDuration: s.dur }} />)}</div>}
      {anim === "petals" && <div className="absolute inset-0 lb-bg-petals">{petals.map((p, i) => <i key={i} style={{ left: p.left, width: p.w, height: p.h, animationDelay: p.delay, animationDuration: p.dur }} />)}</div>}
      {anim === "rain" && <div className="absolute inset-0 lb-bg-rain">{rain.map((r, i) => <i key={i} style={{ left: r.left, animationDelay: r.delay }} />)}</div>}
    </>
  );
  return (
    <>
      <div ref={hostRef} className="lb-bg" data-bg={anim} aria-hidden="true">
        {layer ? null : content}
      </div>
      {layer && createPortal(content, layer)}
    </>
  );
}

/* ---------------- Hiệu ứng chạm màn hình (theo từng trang: theme.effects.touchEffect) ---------------- */
function spawnTouchSpan(x: number, y: number, className: string, text = "", delayMs = 0, lifeMs = 650): void {
  setTimeout(() => {
    const el = document.createElement("span");
    el.className = className;
    if (text) el.textContent = text;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), lifeMs);
  }, delayMs);
}

function TouchFX({ effect }: { effect: TouchEffectId }) {
  useEffect(() => {
    if (effect === "none" || reducedMotion()) return;
    const onDown = (e: PointerEvent) => {
      const { clientX: x, clientY: y } = e;
      if (effect === "ripple") spawnTouchSpan(x, y, "lb-touch-ring");
      else if (effect === "beam") spawnTouchSpan(x, y, "lb-touch-beam");
      else if (effect === "rings") { // 3 vòng đồng tâm lan nối tiếp
        spawnTouchSpan(x, y, "lb-touch-ring", "", 0, 650);
        spawnTouchSpan(x, y, "lb-touch-ring", "", 130, 650);
        spawnTouchSpan(x, y, "lb-touch-ring", "", 260, 650);
      } else if (effect === "sparkle") {
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          spawnTouchSpan(x + Math.cos(a) * 26, y + Math.sin(a) * 26, "lb-fx-particle", "✦", i * 30, 700);
        }
      } else if (effect === "stars") {
        const chars = ["★", "☆", "✦"];
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2 + 0.4;
          spawnTouchSpan(x + Math.cos(a) * 30, y + Math.sin(a) * 30, "lb-fx-particle", chars[i % chars.length], i * 40, 800);
        }
      }
    };
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, [effect]);
  return null;
}

/* ---------------- Click effect + âm thanh ---------------- */
const FX_CHARS: Record<Exclude<ClickEffectId, "none" | "ripple" | "scale">, string[]> = {
  sparkle: ["✦", "✧", "✶"],
  heart: ["♥", "💗"],
  confetti: ["🎉", "✦", "●", "■"],
  firework: ["✦", "✺", "✹", "●"],
  bubble: ["○", "◌", "●"],
  star: ["★", "☆", "✦"],
  snow: ["❄", "✻", "❆"],
  lightning: ["⚡", "ϟ", "⚡"],
  magic: ["✦", "✧", "✶", "✷"],
};
/** Class animation riêng cho vài kiểu hạt (mặc định dùng lb-float-up). */
const FX_ANIM_CLASS: Partial<Record<ClickEffectId, string>> = {
  bubble: "lb-fx-bubble",
  snow: "lb-fx-snow",
};

export function spawnClickEffect(e: React.MouseEvent, effect: ClickEffectId): void {
  if (effect === "none" || reducedMotion()) return;
  if (effect === "ripple") {
    const el = e.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    const dot = document.createElement("span");
    dot.className = "lb-fx-ripple";
    const size = Math.max(rect.width, rect.height);
    dot.style.width = dot.style.height = `${size}px`;
    dot.style.left = `${e.clientX - rect.left - size / 2}px`;
    dot.style.top = `${e.clientY - rect.top - size / 2}px`;
    el.style.position = "relative";
    el.style.overflow = "hidden";
    el.appendChild(dot);
    setTimeout(() => dot.remove(), 600);
    return;
  }
  if (effect === "scale") {
    const el = e.currentTarget as HTMLElement;
    // Nút có thể đang chạy animation chờ (lb-anim-*): animation CSS thắng cả
    // inline style nên scale(0.96) sẽ không thấy gì. Tắt tạm animation của nút
    // trong lúc nhấn rồi trả lại (khôi phục đúng 180ms, trước khi chuyển trang 240ms).
    const prevAnimation = el.style.animation;
    el.style.animation = "none";
    el.style.transform = "scale(0.96)";
    setTimeout(() => { el.style.transform = ""; el.style.animation = prevAnimation; }, 180);
    return;
  }
  const chars = FX_CHARS[effect] ?? ["✦"];
  const animCls = FX_ANIM_CLASS[effect] ?? "";
  for (let i = 0; i < 8; i++) {
    const s = document.createElement("span");
    s.className = `lb-fx-particle${animCls ? ` ${animCls}` : ""}`;
    s.textContent = chars[i % chars.length];
    s.style.left = `${e.clientX + (Math.random() - 0.5) * 60}px`;
    s.style.top = `${e.clientY + (Math.random() - 0.5) * 20}px`;
    s.style.animationDelay = `${Math.random() * 0.15}s`;
    document.body.appendChild(s);
    setTimeout(() => s.remove(), effect === "snow" ? 1400 : 1000);
  }
}

type EffectsCtx = { theme: ThemeToken; soundOn: boolean; setSoundOn: (v: boolean) => void };
const Ctx = createContext<EffectsCtx | null>(null);

export function useEffects(): EffectsCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useEffects phải dùng trong EffectsProvider");
  return ctx;
}

/** Bấm link: phát hiệu ứng + âm thanh rồi mới đi qua /r/{blockId} (delay ~240ms, bỏ qua khi bấm chuột giữa/phím tắt).
    effectOverride: hiệu ứng riêng của block (vd link có field effect) thắng hiệu ứng của theme. */
export function handleEffectClick(e: React.MouseEvent<HTMLAnchorElement>, theme: ThemeToken, soundOn: boolean, href: string, effectOverride?: ClickEffectId): void {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  const effect = effectOverride ?? theme.effects.clickEffect;
  if (effect === "none" && !(theme.sound.enabled && soundOn)) return;
  e.preventDefault();
  spawnClickEffect(e, effect);
  if (theme.sound.enabled && soundOn) playClickSound(theme.sound.clickSound, theme.sound.volume);
  setTimeout(() => { window.location.href = href; }, 240);
}

/* ---------------- Nhạc nền + nút âm thanh ---------------- */
function spotifyEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    const m = u.pathname.match(/\/(track|album|playlist|episode)\/([A-Za-z0-9]+)/);
    return m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}` : null;
  } catch { return null; }
}

function MusicButton({ theme }: { theme: ThemeToken }) {
  const [playing, setPlaying] = useState(false);
  const [showSpotify, setShowSpotify] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const url = theme.music.url ?? "";
  const spotify = url.includes("spotify.com") ? spotifyEmbedUrl(url) : null;
  if (!url) return null;
  const toggle = () => {
    if (spotify) { setShowSpotify((v) => !v); return; }
    const a = audioRef.current;
    if (!a) return;
    if (playing) { a.pause(); setPlaying(false); }
    else { a.volume = theme.music.volume; void a.play(); setPlaying(true); }
  };
  return (
    <>
      <button type="button" onClick={toggle} aria-label={playing ? "Tạm dừng nhạc nền" : "Phát nhạc nền"}
        className="fixed bottom-5 right-5 z-40 flex h-12 w-12 items-center justify-center rounded-full shadow-lg"
        style={{ background: "var(--lb-accent)", color: "var(--lb-accent-text)" }}>
        <span style={playing ? { display: "inline-block", animation: "lb-spin 2.5s linear infinite" } : undefined}>♪</span>
      </button>
      {spotify && showSpotify && (
        <div className="fixed bottom-20 right-5 z-40 w-[300px] overflow-hidden rounded-2xl shadow-2xl">
          <iframe src={spotify} width="100%" height="152" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" title="Nhạc nền Spotify" />
        </div>
      )}
      {!spotify && <audio ref={audioRef} src={url} loop={theme.music.loop} preload="none" onEnded={() => setPlaying(false)} />}
      <style>{`@keyframes lb-spin { to { transform: rotate(360deg); } }`}</style>
    </>
  );
}

function SoundToggle({ theme, soundOn, setSoundOn }: { theme: ThemeToken; soundOn: boolean; setSoundOn: (v: boolean) => void }) {
  if (!theme.sound.enabled) return null;
  return (
    <button type="button" onClick={() => setSoundOn(!soundOn)} aria-label={soundOn ? "Tắt âm thanh click" : "Bật âm thanh click"}
      className="fixed bottom-5 right-[76px] z-40 flex h-12 w-12 items-center justify-center rounded-full bg-white/80 text-lg shadow-lg backdrop-blur">
      {soundOn ? "🔊" : "🔇"}
    </button>
  );
}

export function EffectsProvider({ theme, children }: { theme: ThemeToken; children: ReactNode }) {
  const [soundOn, setSoundOn] = useState(true);
  return (
    <Ctx.Provider value={{ theme, soundOn, setSoundOn }}>
      <BackgroundFX theme={theme} />
      <TouchFX effect={theme.effects.touchEffect} />
      {children}
      <MusicButton theme={theme} />
      <SoundToggle theme={theme} soundOn={soundOn} setSoundOn={setSoundOn} />
    </Ctx.Provider>
  );
}
