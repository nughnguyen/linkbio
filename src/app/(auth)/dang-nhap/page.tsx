"use client";
// Đăng nhập / Đăng ký: email + mật khẩu (Credentials) + Google (khi đã cấu hình key).
import { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { siteHost } from "@/lib/utils";

const inputCls = "w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 font-semibold outline-none transition focus:border-[#4E8A9B] focus:ring-2 focus:ring-[#4E8A9B]/20";

function Form() {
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
    <div className="flex min-h-screen items-center justify-center bg-[#FAFAF9] px-4 py-10 text-neutral-900">
      <div className="w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.05),0_8px_24px_rgba(0,0,0,0.05)] sm:p-8">
        <Link href="/" className="text-2xl font-black tracking-tight">GumballZ <span className="text-[#4E8A9B]">Bio</span></Link>
        <h1 className="mt-5 text-2xl font-extrabold tracking-tight">{mode === "login" ? "Chào mừng trở lại" : "Tạo trang của bạn"}</h1>
        <p className="mt-1 text-sm font-semibold text-neutral-500">{mode === "login" ? "Đăng nhập để quản lý trang link-in-bio." : "Miễn phí — chỉ mất 1 phút."}</p>
        <form onSubmit={submit} className="mt-6 space-y-3">
          {mode === "register" && (<>
            <input required value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Tên hiển thị (vd: Minh Anh)" className={inputCls} />
            <div className="flex items-center rounded-xl border border-neutral-200 bg-white px-4 transition focus-within:border-[#4E8A9B] focus-within:ring-2 focus-within:ring-[#4E8A9B]/20"><span className="font-bold text-neutral-400">{siteHost()}/</span><input required value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} placeholder="username" className="w-full py-3 font-semibold outline-none" /></div>
          </>)}
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className={inputCls} />
          <input required type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mật khẩu (≥ 6 ký tự)" className={inputCls} />
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-neutral-600">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-5 w-5 shrink-0 accent-[#4E8A9B]" />
            Ghi nhớ đăng nhập (30 ngày, lần sau không cần đăng nhập lại)
          </label>
          {err && <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-bold text-red-700">{err}</p>}
          <button disabled={busy} className="w-full rounded-full bg-[#4E8A9B] py-3 font-bold text-white shadow-sm transition hover:bg-[#3E7282] disabled:opacity-50">{busy ? "Đang xử lý..." : mode === "login" ? "Đăng nhập" : "Tạo tài khoản"}</button>
        </form>
        <button onClick={() => signIn("google", { callbackUrl: "/dashboard/lien-ket" })} className="mt-3 w-full rounded-full border border-neutral-200 bg-white py-3 font-bold shadow-sm transition hover:border-[#4E8A9B]/50 hover:text-[#3E7282]">Tiếp tục với Google</button>
        <p className="mt-4 text-center text-sm font-semibold text-neutral-500">
          {mode === "login" ? "Chưa có tài khoản? " : "Đã có tài khoản? "}
          <button onClick={() => setMode(mode === "login" ? "register" : "login")} className="font-bold text-[#3E7282] underline underline-offset-2">{mode === "login" ? "Đăng ký" : "Đăng nhập"}</button>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return <Suspense><Form /></Suspense>;
}
