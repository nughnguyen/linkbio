"use client";
// Cài đặt: hồ sơ, username (kiểm tra trùng), tên miền riêng, pixel/UTM, Ủng hộ, xóa tài khoản.
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES } from "@/lib/validation";
import { uploadImage, validateImageFile } from "@/lib/upload-client";

type Profile = {
  username: string; displayName: string; bio: string | null; avatarUrl: string | null; coverUrl: string | null;
  address: string | null; openHours: string | null; gaId: string | null; metaPixelId: string | null;
  tiktokPixelId: string | null; customDomain: string | null;
  supportConfig: { enabled?: boolean; bank?: string | null; accountNumber?: string | null; accountName?: string | null; momo?: string | null; momoName?: string | null; vietQrUrl?: string | null; note?: string | null } | null;
  isPublic: boolean; showInCommunity: boolean; category: string | null; tags: string[];
};

const inputCls = "w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 outline-none transition focus:border-[#4E8A9B] focus:ring-2 focus:ring-[#4E8A9B]/20";

/** Ảnh đại diện / ảnh bìa: dán URL thủ công hoặc tải file lên kho R2 (≤5MB). Upload chỉ đổi URL trong form — bấm "Lưu cài đặt" mới áp dụng. */
function ImageField({ label, value, onChange, onUpload, busy, status }: {
  label: string; value: string | null; onChange: (v: string) => void;
  onUpload: (file: File) => void; busy: boolean; status: string;
}) {
  const shape = label.includes("bìa") ? "h-12 w-24 rounded-xl object-cover" : "h-12 w-12 rounded-full object-cover";
  return (
    <div className="text-sm font-semibold">
      <span>{label}</span>
      <div className="mt-1 flex items-center gap-3">
        {value
          ? <img src={value} alt="" className={`${shape} shrink-0 border border-neutral-200`} />
          : <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-lg text-neutral-400">🖼️</span>}
        <input value={value ?? ""} onChange={(e) => onChange(e.target.value)} placeholder="https://... hoặc tải ảnh lên" className={inputCls} />
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <label className="flex min-h-11 cursor-pointer items-center rounded-full border border-neutral-200 bg-white px-3.5 py-2.5 text-xs font-bold shadow-sm transition hover:shadow">
          {busy ? "Đang tải lên..." : "📤 Tải ảnh lên"}
          <input type="file" accept="image/*" className="hidden" disabled={busy} onChange={(e) => { const file = e.target.files?.[0]; if (file) void onUpload(file); e.target.value = ""; }} />
        </label>
        <span className="text-xs font-normal text-neutral-400">Ảnh ≤ 5MB (JPEG/PNG/WebP/GIF/AVIF)</span>
      </div>
      {status && <p className={`mt-1 text-xs font-semibold ${status.startsWith("✓") ? "text-green-600" : "text-red-600"}`}>{status}</p>}
    </div>
  );
}

export default function SettingsForm({ initial }: { initial: Profile }) {
  const router = useRouter();
  const [f, setF] = useState<Profile>(initial);
  const [sup, setSup] = useState(initial.supportConfig ?? { enabled: false });
  const [msg, setMsg] = useState(""); const [userCheck, setUserCheck] = useState("");
  const [tagsText, setTagsText] = useState((initial.tags ?? []).join(", "));
  // Trạng thái cấu hình webhook iPhone (không hiện key thật).
  const [hookStatus, setHookStatus] = useState<{ configured: boolean } | null>(null);
  const [hookTest, setHookTest] = useState("");
  // Origin lấy sau khi mount — render trực tiếp window.location.origin sẽ lệch
  // với HTML server (hydration mismatch) nên phải để state (set sau 1 tick).
  const [origin, setOrigin] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setOrigin(window.location.origin), 0);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    fetch("/api/donations/config-status").then((r) => r.json()).then((d) => setHookStatus({ configured: Boolean(d.iphoneConfigured) })).catch(() => {});
  }, []);
  const testHook = async () => {
    setHookTest("Đang kiểm tra...");
    const r = await fetch("/api/webhook/iphone", { method: "GET" });
    setHookTest(r.ok ? "Webhook đang hoạt động ✓ (GET /api/webhook/iphone trả success)" : "Webhook chưa phản hồi — kiểm tra lại deploy/env.");
  };
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setF((x) => ({ ...x, [k]: v }));
  // Upload ảnh đại diện / bìa (mỗi field có trạng thái riêng).
  const [up, setUp] = useState<{ field: "avatar" | "cover" | null; busy: boolean; msg: string }>({ field: null, busy: false, msg: "" });
  const doUpload = async (kind: "avatar" | "cover", file: File) => {
    const bad = validateImageFile(file);
    if (bad) { setUp({ field: kind, busy: false, msg: bad }); return; }
    setUp({ field: kind, busy: true, msg: "" });
    try {
      const url = await uploadImage(file, kind);
      set(kind === "avatar" ? "avatarUrl" : "coverUrl", url);
      setUp({ field: kind, busy: false, msg: "✓ Đã tải lên — bấm Lưu cài đặt để áp dụng." });
    } catch (e) {
      setUp({ field: kind, busy: false, msg: e instanceof Error ? e.message : "Tải lên thất bại." });
    }
  };

  const checkUsername = async (u: string) => {
    if (u.length < 3) return;
    const r = await fetch(`/api/username-check?username=${encodeURIComponent(u)}`);
    const d = await r.json();
    setUserCheck(d.available ? "✓ Username khả dụng" : "✗ Username đã có người dùng / bị cấm");
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await fetch("/api/profiles", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, tags: tagsText.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 10), supportConfig: sup }) });
    const d = await r.json().catch(() => ({}));
    setMsg(r.ok ? "Đã lưu cài đặt ✓" : (d.error ?? "Lưu thất bại"));
    if (r.ok) router.refresh();
  };

  const deleteAccount = async () => {
    if (!confirm("Xóa vĩnh viễn tài khoản và toàn bộ trang, link, thống kê? Không thể hoàn tác.")) return;
    if (prompt("Gõ XOA để xác nhận:") !== "XOA") return;
    const r = await fetch("/api/profiles", { method: "DELETE" });
    if (r.ok) window.location.href = "/";
    else setMsg("Xóa thất bại, thử lại sau.");
  };

  return (
    <form onSubmit={save} className="space-y-6">
      <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
        <h2 className="font-bold">Hồ sơ</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-semibold">Tên người dùng
            <input value={f.username} onChange={(e) => { set("username", e.target.value.toLowerCase()); checkUsername(e.target.value.toLowerCase()); }} className={inputCls} />
            {userCheck && <span className="text-xs">{userCheck}</span>}
          </label>
          <label className="text-sm font-semibold">Tên hiển thị<input value={f.displayName} onChange={(e) => set("displayName", e.target.value)} className={inputCls} /></label>
          <label className="text-sm font-semibold sm:col-span-2">Tiểu sử<textarea value={f.bio ?? ""} onChange={(e) => set("bio", e.target.value)} rows={2} className={inputCls} /></label>
          <ImageField label="Ảnh đại diện" value={f.avatarUrl} onChange={(v) => set("avatarUrl", v)} onUpload={(file) => doUpload("avatar", file)} busy={up.field === "avatar" && up.busy} status={up.field === "avatar" ? up.msg : ""} />
          <ImageField label="Ảnh bìa" value={f.coverUrl} onChange={(v) => set("coverUrl", v)} onUpload={(file) => doUpload("cover", file)} busy={up.field === "cover" && up.busy} status={up.field === "cover" ? up.msg : ""} />
          <label className="text-sm font-semibold">Địa chỉ<input value={f.address ?? ""} onChange={(e) => set("address", e.target.value)} className={inputCls} /></label>
          <label className="text-sm font-semibold">Giờ mở cửa<input value={f.openHours ?? ""} onChange={(e) => set("openHours", e.target.value)} placeholder="Mở 8:00–21:00" className={inputCls} /></label>
        </div>
      </section>

      <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
        <h2 className="font-bold">🌍 Cộng đồng</h2>
        <p className="mt-1 text-sm text-neutral-500">Quyết định trang của bạn có xuất hiện trong trang Cộng đồng hay không. Tắt thì link /{f.username} vẫn mở được bình thường.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="flex min-h-11 items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={f.isPublic} onChange={(e) => set("isPublic", e.target.checked)} className="h-5 w-5 shrink-0 accent-[#4E8A9B]" /> Trang công khai (ai cũng xem được)
          </label>
          <label className="flex min-h-11 items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={f.showInCommunity} onChange={(e) => set("showInCommunity", e.target.checked)} className="h-5 w-5 shrink-0 accent-[#4E8A9B]" /> Hiển thị trang của tôi trên Cộng đồng
          </label>
          <label className="text-sm font-semibold">Danh mục
            <select value={f.category ?? ""} onChange={(e) => set("category", e.target.value || null)} className={inputCls}>
              <option value="">— Chưa chọn —</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold">Tag (cách nhau bằng dấu phẩy, tối đa 10)<input value={tagsText} onChange={(e) => setTagsText(e.target.value)} placeholder="vd: nhạc, cover, acoustic" className={inputCls} /></label>
        </div>
      </section>

      <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
        <h2 className="font-bold">Tên miền riêng & đo lường</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-semibold">Tên miền riêng<input value={f.customDomain ?? ""} onChange={(e) => set("customDomain", e.target.value)} placeholder="vd: links.minhanh.vn" className={inputCls} /><span className="text-xs font-normal text-neutral-500">Trỏ CNAME về domain Vercel của bạn, rồi nhập vào đây để lưu.</span></label>
          <label className="text-sm font-semibold">Google Analytics (G-...)<input value={f.gaId ?? ""} onChange={(e) => set("gaId", e.target.value)} className={inputCls} /></label>
          <label className="text-sm font-semibold">Meta Pixel ID<input value={f.metaPixelId ?? ""} onChange={(e) => set("metaPixelId", e.target.value)} className={inputCls} /></label>
          <label className="text-sm font-semibold">TikTok Pixel ID<input value={f.tiktokPixelId ?? ""} onChange={(e) => set("tiktokPixelId", e.target.value)} className={inputCls} /></label>
        </div>
      </section>

      <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
        <h2 className="font-bold">♥ Ủng hộ — cấu hình nút “Ủng hộ” trên trang của bạn</h2>
        <p className="mt-1 text-sm text-neutral-500">Điền thông tin CỦA BẠN. Để trống là nút không hiện. GumballZ Bio không tự điền số tài khoản nào.</p>
        <label className="mt-3 flex min-h-11 items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={Boolean(sup.enabled)} onChange={(e) => setSup((s) => ({ ...s, enabled: e.target.checked }))} className="h-5 w-5 shrink-0 accent-[#4E8A9B]" /> Bật nút Ủng hộ trên trang công khai
        </label>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-semibold">Ngân hàng (mã VietQR, vd: OCB, VCB, TCB)<input value={sup.bank ?? ""} onChange={(e) => setSup((s) => ({ ...s, bank: e.target.value.toUpperCase() }))} className={inputCls} /></label>
          <label className="text-sm font-semibold">Số tài khoản<input value={sup.accountNumber ?? ""} onChange={(e) => setSup((s) => ({ ...s, accountNumber: e.target.value }))} className={inputCls} /></label>
          <label className="text-sm font-semibold">Tên chủ TK<input value={sup.accountName ?? ""} onChange={(e) => setSup((s) => ({ ...s, accountName: e.target.value }))} className={inputCls} /></label>
          <label className="text-sm font-semibold">Số MoMo<input value={sup.momo ?? ""} onChange={(e) => setSup((s) => ({ ...s, momo: e.target.value }))} className={inputCls} /></label>
          <label className="text-sm font-semibold">Tên MoMo<input value={sup.momoName ?? ""} onChange={(e) => setSup((s) => ({ ...s, momoName: e.target.value }))} className={inputCls} /></label>
          <label className="text-sm font-semibold">Ảnh QR VietQR (URL, tùy chọn)<input value={sup.vietQrUrl ?? ""} onChange={(e) => setSup((s) => ({ ...s, vietQrUrl: e.target.value }))} placeholder="https://... (để trống sẽ tự sinh từ ngân hàng + số TK)" className={inputCls} /></label>
          <label className="text-sm font-semibold sm:col-span-2">Lời cảm ơn<input value={sup.note ?? ""} onChange={(e) => setSup((s) => ({ ...s, note: e.target.value }))} placeholder="Cảm ơn bạn đã ủng hộ!" className={inputCls} /></label>
        </div>
      </section>

      <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
        <h2 className="font-bold">📱 Xác nhận giao dịch bằng iPhone (webhook)</h2>
        <p className="mt-1 text-sm text-neutral-500">
          Khi có người quét VietQR ủng hộ bạn, ngân hàng gửi thông báo về iPhone. Tạo Shortcut tự động (Automation) trên iPhone để gửi nội dung thông báo đó về GumballZ Bio — hệ thống tự đối chiếu mã ủng hộ + số tiền rồi đánh dấu donation thành công và gửi Discord (nếu đã cấu hình).
        </p>
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-neutral-700">
          <li>Mở app Shortcuts → Automation → tạo Automation mới: khi nhận thông báo từ app ngân hàng (VD MB Bank).</li>
          <li>Thêm action “Get Text from Input” rồi “Get Contents of URL”: POST tới <code className="break-all rounded bg-neutral-100 px-1">{origin}/api/webhook/iphone</code>, header <code className="break-all rounded bg-neutral-100 px-1">x-hook-key: (IPHONE_HOOK_KEY trên server)</code>, body JSON <code className="break-all rounded bg-neutral-100 px-1">{"{\"content\": \"<nội dung thông báo ngân hàng>\"}"}</code>.</li>
          <li>Bật Automation, tắt “Ask Before Running” để chạy tự động.</li>
        </ol>
        <p className="mt-3 text-sm">Trạng thái IPHONE_HOOK_KEY trên server: <strong>{hookStatus === null ? "đang kiểm tra..." : hookStatus.configured ? "✓ Đã cấu hình" : "✗ Chưa cấu hình — thêm IPHONE_HOOK_KEY vào biến môi trường rồi deploy lại"}</strong> (key không hiển thị ở đây).</p>
        <button type="button" onClick={testHook} className="mt-3 flex min-h-11 items-center rounded-full bg-[#4E8A9B] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#3E7282]">Kiểm tra webhook</button>
        {hookTest && <p className="mt-2 text-sm font-semibold">{hookTest}</p>}
        <p className="mt-2 text-xs text-neutral-400">Lưu ý: cách ngân hàng viết thông báo (VD MB Bank) có thể khác nhau — pattern nhận diện số tiền/mã đơn cần chỉnh theo 1 thông báo thật trước khi tin hoàn toàn.</p>
      </section>

      {msg && <p className="text-sm font-semibold text-green-600">{msg}</p>}
      <button className="w-full rounded-full bg-[#4E8A9B] py-3 font-bold text-white shadow-sm transition hover:bg-[#3E7282]">Lưu cài đặt</button>

      <section className="rounded-2xl border border-red-200 bg-red-50 p-5">
        <h2 className="font-bold text-red-700">Vùng nguy hiểm</h2>
        <p className="mt-1 text-sm text-red-600">Xóa tài khoản sẽ xóa vĩnh viễn trang, toàn bộ link, thống kê và danh sách email.</p>
        <button type="button" onClick={deleteAccount} className="mt-3 rounded-full bg-red-600 px-5 py-2.5 font-bold text-white">Xóa tài khoản của tôi</button>
      </section>
    </form>
  );
}
