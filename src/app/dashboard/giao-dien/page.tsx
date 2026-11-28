"use client";
// Tab Giao diện: ThemeEditor (preset + chỉnh token + preview live). Lưu = PATCH /api/profiles (autosave khi bấm Lưu).
import { useEffect, useState } from "react";
import ThemeEditor from "@/components/ThemeEditor";
import { getPreset, PRESETS } from "@/lib/theme";

export default function AppearancePage() {
  const [data, setData] = useState<{ profile: Record<string, unknown>; blocks: Array<Record<string, unknown>> } | null>(null);
  useEffect(() => { fetch("/api/profiles").then((r) => r.json()).then(setData).catch(() => {}); }, []);
  if (!data) return <p className="p-6 font-semibold text-[#6E6A7A]">Đang tải giao diện...</p>;
  const p = data.profile as { themeId: string; customTheme: unknown; username: string; displayName: string; bio: string | null; avatarUrl: string | null; coverUrl: string | null; address: string | null; verified: boolean; supportConfig: never; id: string };
  const theme = getPreset(p.themeId);
  const resolved = { ...theme, ...(typeof p.customTheme === "object" && p.customTheme ? (p.customTheme as object) : {}) };
  return (
    <div>
      <h1 className="mb-1 text-2xl font-black"><span className="mm-hl mm-hl-yellow">Giao diện</span></h1>
      <p className="mb-5 text-sm font-semibold text-[#6E6A7A]">Chọn 1 trong {PRESETS.length} phong cách rồi chỉnh từng chi tiết — xem trước đổi ngay, không cần lưu.</p>
      <ThemeEditor
        initial={resolved}
        profile={{ id: p.id, username: p.username, displayName: p.displayName, bio: p.bio, avatarUrl: p.avatarUrl, coverUrl: p.coverUrl, address: p.address, verified: p.verified, supportConfig: p.supportConfig ?? null }}
        blocks={(data.blocks as Array<{ id: string; type: string; config: Record<string, unknown> }>).map((b) => ({ id: b.id, type: b.type, config: b.config }))}
        onSave={async (t) => {
          await fetch("/api/profiles", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ themeId: t.id, customTheme: t }) });
        }}
      />
    </div>
  );
}
