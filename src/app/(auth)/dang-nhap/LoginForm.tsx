"use client";
// Đăng nhập / Đăng ký: email + mật khẩu (Credentials) + Google (chỉ hiện khi đã cấu hình key).
import { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { siteHost } from "@/lib/utils";

const inputCls = "mm-input";

function Form({ googleEnabled }: { googleEnabled: boolean }) {
  const sp = useSearchParams();
  const [mode, setMode] = useState(sp.get("mode") === "register" ? "register" : "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [remember, setRemember] = useState(true); // mặc định tick: lưu đăng nhập 30 ngày

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(""); setBusy(true);
    if (mode === "register") {
      const r = await fetch("/api/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password, username, displayName }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setErr(d.error ?? "Đăng ký thất bại"); setBusy(false); return; }
    }
    const r = await signIn("credentials", { email, password, remember: remember ? "true" : "false", redirect: false });
    if (r?.error) setErr("Email hoặc mật khẩu chưa đúng");
    else window.location.href = "/dashboard/lien-ket";
    setBusy(false);
  };

  return (
    <div className="mm-dot-bg flex min-h-screen items-center justify-center px-4 py-10 text-[#211D33]">
      <div className="mm-card w-full max-w-md p-6 sm:p-8">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="mm-logo h-10 w-10 text-xl">G</span>
          <span className="text-2xl font-black tracking-tight">GumballZ Bio</span>
        </Link>
        <h1 className="mt-5 text-2xl font-extrabold tracking-tight">{mode === "login" ? "Chào mừng trở lại" : "Tạo trang của bạn"}</h1>
        <p className="mt-1 text-sm font-semibold text-[#6E6A7A]">{mode === "login" ? "Đăng nhập để quản lý trang link-in-bio." : "Miễn phí — chỉ mất 1 phút."}</p>
        <form onSubmit={submit} className="mt-6 space-y-3">
          {mode === "register" && (<>
            <input required value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Tên hiển thị (vd: Minh Anh)" className={inputCls} />
            <div className="mm-input flex items-center px-4 py-0"><span className="font-bold text-[#6E6A7A]">{siteHost()}/</span><input required value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} placeholder="username" className="w-full bg-transparent py-3 font-semibold outline-none" /></div>
          </>)}
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className={inputCls} />
          <input required type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mật khẩu (≥ 6 ký tự)" className={inputCls} />
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-[#6E6A7A]">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-5 w-5 shrink-0 accent-[#FF5FA2]" />
            Ghi nhớ đăng nhập (30 ngày, lần sau không cần đăng nhập lại)
          </label>
          {err && <p className="rounded-xl border-2 border-[#211D33] bg-[#FFE3EC] px-3 py-2 text-sm font-bold text-[#D6336C]">{err}</p>}
          <button disabled={busy} className="mm-btn mm-btn-pink w-full py-3">{busy ? "Đang xử lý..." : mode === "login" ? "Đăng nhập" : "Tạo tài khoản"}</button>
        </form>
        {googleEnabled && (
          <button onClick={() => signIn("google", { callbackUrl: "/dashboard/lien-ket" })} className="mm-btn mm-btn-white mt-3 w-full py-3">Tiếp tục với Google</button>
        )}
        <p className="mt-4 text-center text-sm font-semibold text-[#6E6A7A]">
          {mode === "login" ? "Chưa có tài khoản? " : "Đã có tài khoản? "}
          <button onClick={() => setMode(mode === "login" ? "register" : "login")} className="font-bold text-[#D6336C] underline underline-offset-2">{mode === "login" ? "Đăng ký" : "Đăng nhập"}</button>
        </p>
      </div>
    </div>
  );
}

export default function LoginForm({ googleEnabled }: { googleEnabled: boolean }) {
  return <Suspense><Form googleEnabled={googleEnabled} /></Suspense>;
}
