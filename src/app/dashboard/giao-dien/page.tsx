"use client";
// Tab Giao diện: ThemeEditor (preset + chỉnh token + preview live). Lưu = PATCH /api/profiles (autosave khi bấm Lưu).
import { useEffect, useState } from "react";
import ThemeEditor from "@/components/ThemeEditor";
import { getPreset } from "@/lib/theme";

export default function AppearancePage() {
  const [data, setData] = useState<{ profile: Record<string, unknown>; blocks: Array<Record<string, unknown>> } | null>(null);
  useEffect(() => { fetch("/api/profiles").then((r) => r.json()).then(setData).catch(() => {}); }, []);
  if (!data) return <p className="p-6 font-semibold text-[#6E6A7A]">Đang tải giao diện...</p>;
  const p = data.profile as { themeId: string; customTheme: unknown; username: string; displayName: string; bio: string | null; avatarUrl: string | null; coverUrl: string | null; address: string | null; verified: boolean; id: string };
  const theme = getPreset(p.themeId);
  const resolved = { ...theme, ...(typeof p.customTheme === "object" && p.customTheme ? (p.customTheme as object) : {}) };
  return (
    <div>
      <h1 className="mb-1 text-2xl font-black"><span className="mm-hl mm-hl-yellow">Giao diện</span></h1>
      <p className="mb-5 text-sm font-semibold text-[#6E6A7A]">Bước 1 chọn phong cách, bước 2 tinh chỉnh theo ý bạn — xem trước đổi ngay, bấm Lưu mới ghi lại.</p>
      {/* Trang này cần rộng hơn các trang dashboard khác: khung xem trước 400px +
          cột điều khiển ngồi cạnh nhau trong main max-w-5xl sẽ bóp cột điều khiển
          còn ~330px (ô tìm kiếm bị cắt chữ, nhãn màu xuống 2 dòng). Nới sang phải
          (bên trái là sidebar cố định, không nới được) để cột điều khiển ~450px. */}
      <div className="xl:-mr-32">
        <ThemeEditor
          initial={resolved}
          profile={{ id: p.id, username: p.username, displayName: p.displayName, bio: p.bio, avatarUrl: p.avatarUrl, coverUrl: p.coverUrl, address: p.address, verified: p.verified }}
          blocks={(data.blocks as Array<{ id: string; type: string; config: Record<string, unknown> }>).map((b) => ({ id: b.id, type: b.type, config: b.config }))}
          onSave={async (t) => {
            await fetch("/api/profiles", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ themeId: t.id, customTheme: t }) });
          }}
        />
      </div>
    </div>
  );
}
