"use client";
// Cài đặt: hồ sơ, username (kiểm tra trùng), tên miền riêng, pixel/UTM, Ủng hộ, xóa tài khoản.
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES } from "@/lib/validation";

type Profile = {
  username: string; displayName: string; bio: string | null; avatarUrl: string | null; coverUrl: string | null;
  address: string | null; openHours: string | null; gaId: string | null; metaPixelId: string | null;
  tiktokPixelId: string | null; customDomain: string | null;
  supportConfig: { enabled?: boolean; bank?: string | null; accountNumber?: string | null; accountName?: string | null; momo?: string | null; momoName?: string | null; vietQrUrl?: string | null; note?: string | null } | null;
  isPublic: boolean; showInCommunity: boolean; category: string | null; tags: string[];
};

const inputCls = "w-full rounded-xl border bg-white px-3 py-2.5";

export default function SettingsForm({ initial }: { initial: Profile }) {
  const router = useRouter();
  const [f, setF] = useState<Profile>(initial);
  const [sup, setSup] = useState(initial.supportConfig ?? { enabled: false });
  const [msg, setMsg] = useState(""); const [userCheck, setUserCheck] = useState("");
  const [tagsText, setTagsText] = useState((initial.tags ?? []).join(", "));
  // Trạng thái cấu hình webhook iPhone (không hiện key thật).
  const [hookStatus, setHookStatus] = useState<{ configured: boolean } | null>(null);
  const [hookTest, setHookTest] = useState("");
  useEffect(() => {
    fetch("/api/donations/config-status").then((r) => r.json()).then((d) => setHookStatus({ configured: Boolean(d.iphoneConfigured) })).catch(() => {});
  }, []);
  const testHook = async () => {
    setHookTest("Đang kiểm tra...");
    const r = await fetch("/api/webhook/iphone", { method: "GET" });
    setHookTest(r.ok ? "Webhook đang hoạt động ✓ (GET /api/webhook/iphone trả success)" : "Webhook chưa phản hồi — kiểm tra lại deploy/env.");
  };
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setF((x) => ({ ...x, [k]: v }));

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
      <section className="rounded-2xl bg-white p-5">
        <h2 className="font-bold">Hồ sơ</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-semibold">Tên người dùng
            <input value={f.username} onChange={(e) => { set("username", e.target.value.toLowerCase()); checkUsername(e.target.value.toLowerCase()); }} className={inputCls} />
            {userCheck && <span className="text-xs">{userCheck}</span>}
          </label>
          <label className="text-sm font-semibold">Tên hiển thị<input value={f.displayName} onChange={(e) => set("displayName", e.target.value)} className={inputCls} /></label>
          <label className="text-sm font-semibold sm:col-span-2">Tiểu sử<textarea value={f.bio ?? ""} onChange={(e) => set("bio", e.target.value)} rows={2} className={inputCls} /></label>
          <label className="text-sm font-semibold">Ảnh đại diện (URL)<input value={f.avatarUrl ?? ""} onChange={(e) => set("avatarUrl", e.target.value)} placeholder="https://..." className={inputCls} /></label>
          <label className="text-sm font-semibold">Ảnh bìa (URL)<input value={f.coverUrl ?? ""} onChange={(e) => set("coverUrl", e.target.value)} placeholder="https://..." className={inputCls} /></label>
          <label className="text-sm font-semibold">Địa chỉ<input value={f.address ?? ""} onChange={(e) => set("address", e.target.value)} className={inputCls} /></label>
          <label className="text-sm font-semibold">Giờ mở cửa<input value={f.openHours ?? ""} onChange={(e) => set("openHours", e.target.value)} placeholder="Mở 8:00–21:00" className={inputCls} /></label>
        </div>
      </section>

      <section className="rounded-2xl bg-white p-5">
        <h2 className="font-bold">🌍 Cộng đồng</h2>
        <p className="mt-1 text-sm text-neutral-500">Quyết định trang của bạn có xuất hiện trong trang Cộng đồng hay không. Tắt thì link /{f.username} vẫn mở được bình thường.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={f.isPublic} onChange={(e) => set("isPublic", e.target.checked)} className="h-5 w-5" /> Trang công khai (ai cũng xem được)
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={f.showInCommunity} onChange={(e) => set("showInCommunity", e.target.checked)} className="h-5 w-5" /> Hiển thị trang của tôi trên Cộng đồng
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

      <section className="rounded-2xl bg-white p-5">
        <h2 className="font-bold">Tên miền riêng & đo lường</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-semibold">Tên miền riêng<input value={f.customDomain ?? ""} onChange={(e) => set("customDomain", e.target.value)} placeholder="vd: links.minhanh.vn" className={inputCls} /><span className="text-xs font-normal text-neutral-500">Trỏ CNAME về domain Vercel của bạn, rồi nhập vào đây để lưu.</span></label>
          <label className="text-sm font-semibold">Google Analytics (G-...)<input value={f.gaId ?? ""} onChange={(e) => set("gaId", e.target.value)} className={inputCls} /></label>
          <label className="text-sm font-semibold">Meta Pixel ID<input value={f.metaPixelId ?? ""} onChange={(e) => set("metaPixelId", e.target.value)} className={inputCls} /></label>
          <label className="text-sm font-semibold">TikTok Pixel ID<input value={f.tiktokPixelId ?? ""} onChange={(e) => set("tiktokPixelId", e.target.value)} className={inputCls} /></label>
        </div>
      </section>

      <section className="rounded-2xl bg-white p-5">
        <h2 className="font-bold">♥ Ủng hộ — cấu hình nút “Ủng hộ” trên trang của bạn</h2>
        <p className="mt-1 text-sm text-neutral-500">Điền thông tin CỦA BẠN. Để trống là nút không hiện. Linkbio không tự điền số tài khoản nào.</p>
        <label className="mt-3 flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={Boolean(sup.enabled)} onChange={(e) => setSup((s) => ({ ...s, enabled: e.target.checked }))} className="h-5 w-5" /> Bật nút Ủng hộ trên trang công khai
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

      <section className="rounded-2xl bg-white p-5">
        <h2 className="font-bold">📱 Xác nhận giao dịch bằng iPhone (webhook)</h2>
        <p className="mt-1 text-sm text-neutral-500">
          Khi có người quét VietQR ủng hộ bạn, ngân hàng gửi thông báo về iPhone. Tạo Shortcut tự động (Automation) trên iPhone để gửi nội dung thông báo đó về Linkbio — hệ thống tự đối chiếu mã ủng hộ + số tiền rồi đánh dấu donation thành công và gửi Discord (nếu đã cấu hình).
        </p>
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-neutral-700">
          <li>Mở app Shortcuts → Automation → tạo Automation mới: khi nhận thông báo từ app ngân hàng (VD MB Bank).</li>
          <li>Thêm action “Get Text from Input” rồi “Get Contents of URL”: POST tới <code className="rounded bg-neutral-100 px-1">{typeof window !== "undefined" ? window.location.origin : ""}/api/webhook/iphone</code>, header <code className="rounded bg-neutral-100 px-1">x-hook-key: (IPHONE_HOOK_KEY trên server)</code>, body JSON <code className="rounded bg-neutral-100 px-1">{"{\"content\": \"<nội dung thông báo ngân hàng>\"}"}</code>.</li>
          <li>Bật Automation, tắt “Ask Before Running” để chạy tự động.</li>
        </ol>
        <p className="mt-3 text-sm">Trạng thái IPHONE_HOOK_KEY trên server: <strong>{hookStatus === null ? "đang kiểm tra..." : hookStatus.configured ? "✓ Đã cấu hình" : "✗ Chưa cấu hình — thêm IPHONE_HOOK_KEY vào biến môi trường rồi deploy lại"}</strong> (key không hiển thị ở đây).</p>
        <button type="button" onClick={testHook} className="mt-3 rounded-full bg-neutral-900 px-4 py-2 text-sm font-bold text-white">Kiểm tra webhook</button>
        {hookTest && <p className="mt-2 text-sm font-semibold">{hookTest}</p>}
        <p className="mt-2 text-xs text-neutral-400">Lưu ý: cách ngân hàng viết thông báo (VD MB Bank) có thể khác nhau — pattern nhận diện số tiền/mã đơn cần chỉnh theo 1 thông báo thật trước khi tin hoàn toàn.</p>
      </section>

      {msg && <p className="text-sm font-semibold text-green-600">{msg}</p>}
      <button className="w-full rounded-full bg-violet-600 py-3 font-bold text-white">Lưu cài đặt</button>

      <section className="rounded-2xl border border-red-200 bg-red-50 p-5">
        <h2 className="font-bold text-red-700">Vùng nguy hiểm</h2>
        <p className="mt-1 text-sm text-red-600">Xóa tài khoản sẽ xóa vĩnh viễn trang, toàn bộ link, thống kê và danh sách email.</p>
        <button type="button" onClick={deleteAccount} className="mt-3 rounded-full bg-red-600 px-5 py-2.5 font-bold text-white">Xóa tài khoản của tôi</button>
      </section>
    </form>
  );
}
