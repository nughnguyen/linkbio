// Âm thanh khi click: Web Audio API tự sinh (oscillator) — không tải file ngoài.
// Mặc định TẮT (sound.enabled=false); chỉ phát khi chủ trang bật trong Giao diện.
import type { ClickSoundId } from "./theme";

let ctx: AudioContext | null = null;
function audioCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch { return null; }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType, vol: number, slideTo?: number) {
  const ac = audioCtx();
  if (!ac) return;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, ac.currentTime + start);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + start + dur);
  g.gain.setValueAtTime(0, ac.currentTime + start);
  g.gain.linearRampToValueAtTime(vol, ac.currentTime + start + 0.01);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + start + dur);
  o.connect(g).connect(ac.destination);
  o.start(ac.currentTime + start);
  o.stop(ac.currentTime + start + dur + 0.05);
}

export function playClickSound(kind: ClickSoundId, volume = 0.5): void {
  if (kind === "none" || volume <= 0) return;
  const v = Math.min(1, volume) * 0.25;
  switch (kind) {
    case "pop": tone(520, 0, 0.09, "sine", v, 900); break;
    case "click": tone(1200, 0, 0.05, "square", v * 0.5); break;
    case "bubble": tone(300, 0, 0.18, "sine", v, 900); tone(600, 0.05, 0.12, "sine", v * 0.7, 1200); break;
    case "chime": tone(880, 0, 0.3, "sine", v); tone(1318, 0.08, 0.35, "sine", v * 0.8); break;
    case "whoosh": tone(200, 0, 0.25, "sawtooth", v * 0.4, 1200); break;
    default: break;
  }
}

/** true khi trình duyệt có Web Audio (để ẩn/hiện nút thử trong dashboard). */
export function soundSupported(): boolean {
  return typeof window !== "undefined" && Boolean(window.AudioContext || (window as unknown as { webkitAudioContext?: unknown }).webkitAudioContext);
}
