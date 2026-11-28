// Hiệu ứng trang công khai: background động, touch ripple, nhạc nền, âm thanh click.
// Tất cả tôn trọng prefers-reduced-motion (CSS đã tắt hẳn) + chỉ dùng transform/opacity.
"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { ThemeToken, ClickEffectId } from "@/lib/theme";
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
  const bubbles = useMemo(() => Array.from({ length: 12 }, (_, i) => ({
    left: `${(i * 83) % 100}%`, size: 8 + ((i * 37) % 22), delay: `${-(i * 1.7)}s`, dur: `${9 + ((i * 13) % 8)}s`,
  })), []);
  if (anim === "none") return null;
  return (
    <div className="lb-bg" aria-hidden="true">
      {anim === "gradient" && <div className="absolute inset-0 lb-bg-gradient" />}
      {anim === "blobs" && <div className="absolute inset-0 lb-bg-blobs"><i /><i /><i /></div>}
      {anim === "waves" && <div className="lb-bg-waves" />}
      {anim === "grid" && <div className="absolute inset-0 lb-bg-grid" />}
      {anim === "bubbles" && <div className="absolute inset-0 lb-bg-bubbles">{bubbles.map((b, i) => <i key={i} style={{ left: b.left, width: b.size, height: b.size, animationDelay: b.delay, animationDuration: b.dur }} />)}</div>}
      {anim === "aurora" && <div className="absolute inset-x-0 top-0 h-2/3 lb-bg-aurora" />}
      {(anim === "particles" || anim === "stars") && <ParticlesCanvas theme={theme} kind={anim} />}
    </div>
  );
}

/* ---------------- Touch ripple ---------------- */
function TouchRipple({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    if (!enabled || reducedMotion()) return;
    const onDown = (e: PointerEvent) => {
      const ring = document.createElement("span");
      ring.className = "lb-touch-ring";
      ring.style.left = `${e.clientX}px`;
      ring.style.top = `${e.clientY}px`;
      document.body.appendChild(ring);
      setTimeout(() => ring.remove(), 650);
    };
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, [enabled]);
  return null;
}

/* ---------------- Click effect + âm thanh ---------------- */
const FX_CHARS: Record<Exclude<ClickEffectId, "none" | "ripple" | "scale">, string[]> = {
  sparkle: ["✦", "✧", "✶"],
  heart: ["♥", "💗"],
  confetti: ["🎉", "✦", "●", "■"],
  firework: ["✦", "✺", "✹", "●"],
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
    el.style.transform = "scale(0.96)";
    setTimeout(() => { el.style.transform = ""; }, 180);
    return;
  }
  const chars = FX_CHARS[effect] ?? ["✦"];
  for (let i = 0; i < 8; i++) {
    const s = document.createElement("span");
    s.className = "lb-fx-particle";
    s.textContent = chars[i % chars.length];
    s.style.left = `${e.clientX + (Math.random() - 0.5) * 60}px`;
    s.style.top = `${e.clientY + (Math.random() - 0.5) * 20}px`;
    s.style.animationDelay = `${Math.random() * 0.15}s`;
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 1000);
  }
}

type EffectsCtx = { theme: ThemeToken; soundOn: boolean; setSoundOn: (v: boolean) => void };
const Ctx = createContext<EffectsCtx | null>(null);

export function useEffects(): EffectsCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useEffects phải dùng trong EffectsProvider");
  return ctx;
}

/** Bấm link: phát hiệu ứng + âm thanh rồi mới đi qua /r/{blockId} (delay ~240ms, bỏ qua khi bấm chuột giữa/phím tắt). */
export function handleEffectClick(e: React.MouseEvent<HTMLAnchorElement>, theme: ThemeToken, soundOn: boolean, href: string): void {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  if (theme.effects.clickEffect === "none" && !(theme.sound.enabled && soundOn)) return;
  e.preventDefault();
  spawnClickEffect(e, theme.effects.clickEffect);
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
      <TouchRipple enabled={theme.effects.touchEffect} />
      {children}
      <MusicButton theme={theme} />
      <SoundToggle theme={theme} soundOn={soundOn} setSoundOn={setSoundOn} />
    </Ctx.Provider>
  );
}
