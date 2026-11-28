"use client";
// Đăng nhập / Đăng ký: email + mật khẩu (Credentials) + Google (khi đã cấu hình key).
import { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { siteHost } from "@/lib/utils";

function Form() {
  const sp = useSearchParams();
  const [mode, setMode] = useState(sp.get("mode") === "register" ? "register" : "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(""); setBusy(true);
    if (mode === "register") {
      const r = await fetch("/api/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password, username, displayName }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setErr(d.error ?? "Đăng ký thất bại"); setBusy(false); return; }
    }
    const r = await signIn("credentials", { email, password, redirect: false });
    if (r?.error) setErr("Email hoặc mật khẩu chưa đúng");
    else window.location.href = "/dashboard/lien-ket";
    setBusy(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FFD500] px-4 py-10">
      <div className="w-full max-w-md border-2 border-black bg-white p-8 shadow-[8px_8px_0_#000]">
        <Link href="/" className="inline-block bg-black px-2 py-1 text-2xl font-black text-[#FFD500]">linkbio</Link>
        <h1 className="mt-5 text-2xl font-black">{mode === "login" ? "Chào mừng trở lại" : "Tạo trang của bạn"}</h1>
        <p className="mt-1 text-sm font-semibold text-neutral-600">{mode === "login" ? "Đăng nhập để quản lý trang link-in-bio." : "Miễn phí — chỉ mất 1 phút."}</p>
        <form onSubmit={submit} className="mt-6 space-y-3">
          {mode === "register" && (<>
            <input required value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Tên hiển thị (vd: Minh Anh)" className="w-full border-2 border-black px-4 py-3 font-semibold outline-none focus:shadow-[4px_4px_0_#000]" />
            <div className="flex items-center border-2 border-black px-4 focus-within:shadow-[4px_4px_0_#000]"><span className="font-bold text-neutral-500">{siteHost()}/</span><input required value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} placeholder="username" className="w-full py-3 font-semibold outline-none" /></div>
          </>)}
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full border-2 border-black px-4 py-3 font-semibold outline-none focus:shadow-[4px_4px_0_#000]" />
          <input required type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mật khẩu (≥ 6 ký tự)" className="w-full border-2 border-black px-4 py-3 font-semibold outline-none focus:shadow-[4px_4px_0_#000]" />
          {err && <p className="border-2 border-black bg-red-100 px-3 py-2 text-sm font-bold text-red-700">{err}</p>}
          <button disabled={busy} className="w-full border-2 border-black bg-[#FFD500] py-3 font-black text-black shadow-[4px_4px_0_#000] transition active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0_#000] disabled:opacity-50">{busy ? "Đang xử lý..." : mode === "login" ? "Đăng nhập" : "Tạo tài khoản"}</button>
        </form>
        <button onClick={() => signIn("google", { callbackUrl: "/dashboard/lien-ket" })} className="mt-3 w-full border-2 border-black bg-white py-3 font-bold shadow-[4px_4px_0_#000] transition active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0_#000]">Tiếp tục với Google</button>
        <p className="mt-4 text-center text-sm font-semibold text-neutral-600">
          {mode === "login" ? "Chưa có tài khoản? " : "Đã có tài khoản? "}
          <button onClick={() => setMode(mode === "login" ? "register" : "login")} className="font-black text-black underline">{mode === "login" ? "Đăng ký" : "Đăng nhập"}</button>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return <Suspense><Form /></Suspense>;
}
