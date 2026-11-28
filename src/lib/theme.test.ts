import { describe, it, expect } from "vitest";
import { PRESETS, FONT_FAMILIES, LINK_STYLES, ANIMATIONS, CLICK_EFFECTS, HOVER_EFFECTS, BG_ANIMATIONS, getPreset, resolveTheme, themeToCssVars, coverCss, linkStyleClass, randomTheme, normalizeTouchEffect, entranceClass, hoverClass } from "./theme";

describe("theme engine", () => {
  it("có đủ 22 preset, id duy nhất, đều free", () => {
    expect(PRESETS).toHaveLength(22);
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(22);
    expect(PRESETS.every((p) => p.isVip !== true)).toBe(true);
  });
  it("10 font, 12 kiểu nút, 11 animation, 12 click effect, 6 hover effect, 14 background động", () => {
    expect(Object.keys(FONT_FAMILIES)).toHaveLength(10);
    expect(LINK_STYLES).toHaveLength(12);
    expect(ANIMATIONS).toHaveLength(11);
    expect(CLICK_EFFECTS).toHaveLength(12);
    expect(HOVER_EFFECTS).toHaveLength(6);
    expect(BG_ANIMATIONS).toHaveLength(14);
  });
  it("mặc định an toàn: nhạc không tự phát, âm thanh click tắt, touch effect mặc định vòng lan", () => {
    const t = resolveTheme("sang-toi-gian", null);
    expect(t.music.autoplay).toBe(false);
    expect(t.music.loop).toBe(true);
    expect(t.sound.enabled).toBe(false);
    expect(t.effects.touchEffect).toBe("ripple");
  });
  it("touchEffect cũ dạng boolean được migrate: true → ripple, false → none", () => {
    expect(normalizeTouchEffect(true)).toBe("ripple");
    expect(normalizeTouchEffect(false)).toBe("none");
    expect(normalizeTouchEffect("beam")).toBe("beam");
    expect(normalizeTouchEffect("kieu-la")).toBe("ripple");
    expect(resolveTheme("sang-toi-gian", { effects: { touchEffect: true } }).effects.touchEffect).toBe("ripple");
    expect(resolveTheme("brutalist-vang", { effects: { touchEffect: false } }).effects.touchEffect).toBe("none");
    expect(resolveTheme("sang-toi-gian", { effects: { touchEffect: "stars" } }).effects.touchEffect).toBe("stars");
  });
  it("randomTheme trả 1 trong 22 preset", () => {
    const t = randomTheme();
    expect(PRESETS.some((p) => p.id === t.id)).toBe(true);
  });
  it("5 preset gốc phải có mặt", () => {
    for (const id of ["sang-toi-gian", "neon-toi", "keo-pastel", "brutalist-vang", "brutalist"]) {
      expect(PRESETS.some((p) => p.id === id)).toBe(true);
    }
  });
  it("getPreset trả preset mặc định khi id lạ", () => {
    expect(getPreset("khong-co").id).toBe(PRESETS[0].id);
  });
  it("resolveTheme: custom thắng preset, phần còn lại giữ nguyên", () => {
    const t = resolveTheme("neon-toi", { colors: { background: "#000000" } });
    expect(t.colors.background).toBe("#000000");
    expect(t.colors.accent).toBe("#22D3EE");
    expect(t.link.style).toBe("neon");
  });
  it("resolveTheme: customTheme sai thì trả preset", () => {
    expect(resolveTheme("keo-pastel", { colors: { background: "red" } }).id).toBe("keo-pastel");
  });
  it("themeToCssVars sinh đủ biến, không hard-code theo preset", () => {
    const vars = themeToCssVars(PRESETS[1]);
    expect(vars["--lb-bg"]).toBe("#0B0B1A");
    expect(vars["--lb-accent"]).toBe("#22D3EE");
    expect(vars["--lb-link-radius"]).toBe("16px");
    expect(vars["--lb-avatar-radius"]).toBe("50%");
    const vars2 = themeToCssVars(PRESETS[3]);
    expect(vars2["--lb-link-radius"]).toBe("0px");
    expect(vars2["--lb-avatar-radius"]).toBe("8px");
  });
  it("coverCss: gradient / pattern sọc / image", () => {
    expect(coverCss(PRESETS[1])).toContain("linear-gradient");
    expect(coverCss(PRESETS[3])).toContain("repeating-linear-gradient");
    expect(coverCss({ ...PRESETS[0], cover: { ...PRESETS[0].cover, type: "image", imageUrl: "https://x/y.jpg" } })).toContain("url(https://x/y.jpg)");
  });
  it("linkStyleClass map đúng 9 kiểu nút", () => {
    const byId = (id: string) => PRESETS.find((p) => p.id === id) ?? PRESETS[0];
    expect(linkStyleClass(byId("sang-toi-gian"))).toContain("lb-link-fill");
    expect(linkStyleClass(byId("brutalist-vang"))).toContain("lb-link-brutalist");
    expect(linkStyleClass(byId("brutalist"))).toContain("lb-link-brutalist");
    expect(linkStyleClass(byId("hoang-hon"))).toContain("lb-link-glass");
  });
  it("entranceClass / hoverClass map đủ kiểu animation + hover mới", () => {
    const t = (anim: string, hov: string) => ({ ...PRESETS[0], effects: { ...PRESETS[0].effects, animation: anim as never, hoverEffect: hov as never } });
    expect(entranceClass(t("slideLeft", "none"))).toBe("lb-enter-slide-left");
    expect(entranceClass(t("slideRight", "none"))).toBe("lb-enter-slide-right");
    expect(entranceClass(t("fadeZoom", "none"))).toBe("lb-enter-fade-zoom");
    expect(entranceClass(t("none", "none"))).toBe("");
    expect(hoverClass(t("fade", "zoom"))).toBe("lb-hover-zoom");
    expect(hoverClass(t("fade", "tilt"))).toBe("lb-hover-tilt");
    expect(hoverClass(t("fade", "none"))).toBe("");
  });
});
